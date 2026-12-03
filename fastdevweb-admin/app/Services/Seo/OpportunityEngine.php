<?php

namespace App\Services\Seo;

use App\Models\PostTranslation;
use App\Models\SeoKeyword;
use App\Models\SeoPageAudit;
use App\Models\SeoTask;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Weekly analysis (Monday): turns Search Console data and the technical audit into
 * concrete tasks, sorted by potential gain in clicks per month.
 */
class OpportunityEngine
{
    // Thresholds over 28 days, tuned for a young site (a few hundred impressions per page)
    public const STRIKING_MIN_IMPRESSIONS = 20;

    public const LOW_CTR_MIN_IMPRESSIONS = 80;

    public const DECAY_MIN_PREVIOUS_CLICKS = 10;

    public const DECAY_DROP = 0.30;

    public const CANNIBAL_MIN_IMPRESSIONS = 30;

    public const GAP_MIN_IMPRESSIONS = 30;

    /** Average CTR by position (organic results, desktop + mobile), used to estimate gains */
    public static function expectedCtr(float $position): float
    {
        $curve = [1 => 0.28, 2 => 0.15, 3 => 0.10, 4 => 0.07, 5 => 0.05, 6 => 0.04, 7 => 0.03, 8 => 0.025, 9 => 0.02, 10 => 0.018];
        $p = (int) round($position);
        if ($p <= 1) {
            return $curve[1];
        }

        return $curve[$p] ?? ($p <= 20 ? 0.01 : 0.004);
    }

    private Carbon $from;

    private Carbon $to;

    private Carbon $runAt;

    /** @var array<string, true> fingerprints seen in this run */
    private array $seen = [];

    public function __construct(private GscStats $stats) {}

    /** @return array<string, int> number of tasks per type created or refreshed */
    public function run(): array
    {
        [$this->from, $this->to] = GscStats::window(28);
        $this->runAt = now();
        $this->seen = [];
        $counts = array_fill_keys(array_keys(SeoTask::TYPES), 0);

        foreach (config('fastdevweb.seo.markets') as $market => $info) {
            $country = $info['country'];
            $counts['striking_distance'] += $this->strikingDistance($market, $country);
            $counts['low_ctr'] += $this->lowCtr($market, $country);
            $counts['decay'] += $this->decay($market, $country);
            $counts['cannibalization'] += $this->cannibalization($market, $country);
            $counts['content_gap'] += $this->contentGap($market, $country);
        }
        $counts['not_indexed'] += $this->notIndexed();
        $counts['technical'] += $this->technical();
        $counts['internal_links'] += $this->internalLinks();

        return $counts;
    }

    // ------------------------------------------------------------------ Search Console based

    private function strikingDistance(string $market, string $country): int
    {
        $rows = DB::table('gsc_query_daily')
            ->whereBetween('stat_date', [$this->from->toDateString(), $this->to->toDateString()])
            ->where('country', $country)
            ->groupBy('page_hash', 'query_hash')
            ->selectRaw('MAX(page_path) page_path, MAX(query) query, SUM(clicks) clicks, SUM(impressions) impressions, SUM(position*impressions)/SUM(impressions) position')
            ->havingRaw('SUM(impressions) >= ?', [self::STRIKING_MIN_IMPRESSIONS])
            ->havingRaw('SUM(position*impressions)/SUM(impressions) BETWEEN 8 AND 20')
            ->get();

        $count = 0;
        foreach ($rows as $r) {
            $position = round((float) $r->position, 1);
            $ctr = $r->impressions ? $r->clicks / $r->impressions : 0;
            $gain = (int) max(1, round($r->impressions * (self::expectedCtr(3) - $ctr)));
            $this->upsert('striking_distance', $r->page_path, $r->query, $market,
                "Renforcer « {$r->query} » (position {$position})",
                [
                    'clicks' => (int) $r->clicks, 'impressions' => (int) $r->impressions,
                    'ctr' => round($ctr, 4), 'position' => $position, 'period' => $this->period(),
                ],
                "La page {$r->page_path} apparaît en position {$position} sur « {$r->query} » ({$r->impressions} impressions en 28 jours, marché {$market}). "
                ."Passer dans le top 3 rapporterait environ {$gain} clics par mois. À faire : ajouter une section H2 qui répond précisément à « {$r->query} », "
                .'placer la requête dans le titre SEO ou un sous-titre si c\'est naturel, enrichir avec un exemple concret ou une question de FAQ, '
                .'et ajouter 2 liens internes depuis des articles proches avec une ancre proche de la requête.',
                $gain, 10, $count);
        }

        return $count;
    }

    private function lowCtr(string $market, string $country): int
    {
        $rows = DB::table('gsc_page_daily')
            ->whereBetween('stat_date', [$this->from->toDateString(), $this->to->toDateString()])
            ->where('country', $country)
            ->groupBy('page_hash')
            ->selectRaw('MAX(page_path) page_path, SUM(clicks) clicks, SUM(impressions) impressions, SUM(position*impressions)/SUM(impressions) position')
            ->havingRaw('SUM(impressions) >= ?', [self::LOW_CTR_MIN_IMPRESSIONS])
            ->havingRaw('SUM(position*impressions)/SUM(impressions) <= 10')
            ->get();

        $count = 0;
        foreach ($rows as $r) {
            $position = round((float) $r->position, 1);
            $ctr = $r->impressions ? $r->clicks / $r->impressions : 0;
            $expected = self::expectedCtr($position);
            if ($ctr >= 0.6 * $expected) {
                continue;
            }
            $gain = (int) max(1, round($r->impressions * ($expected - $ctr)));
            $topQueries = $this->stats->topQueries($this->from, $this->to, $country, 3, [$r->page_path])->pluck('query')->all();
            $this->upsert('low_ctr', $r->page_path, null, $market,
                "Titre peu cliqué : {$r->page_path} (CTR ".round($ctr * 100, 1).' %)',
                [
                    'clicks' => (int) $r->clicks, 'impressions' => (int) $r->impressions, 'ctr' => round($ctr, 4),
                    'expected_ctr' => $expected, 'position' => $position, 'top_queries' => $topQueries, 'period' => $this->period(),
                ],
                "La page est bien placée (position {$position}) mais n'est cliquée que par ".round($ctr * 100, 1).' % des internautes, '
                .'contre environ '.round($expected * 100, 1).' % en moyenne à cette position. Réécrire le titre SEO (60 caractères max) et la meta description (155 max) '
                .'pour reprendre les mots des requêtes principales'.($topQueries ? ' (« '.implode(' », « ', $topQueries).' »)' : '')
                .', avec un bénéfice concret : prix, délai, ville, année 2026.',
                $gain, 8, $count);
        }

        return $count;
    }

    private function decay(string $market, string $country): int
    {
        $prevFrom = $this->from->copy()->subDays(28);
        $prevTo = $this->from->copy()->subDay();
        $rows = DB::table('gsc_page_daily')
            ->whereBetween('stat_date', [$prevFrom->toDateString(), $this->to->toDateString()])
            ->where('country', $country)
            ->groupBy('page_hash')
            ->selectRaw('MAX(page_path) page_path,
                SUM(CASE WHEN stat_date >= ? THEN clicks ELSE 0 END) current_clicks,
                SUM(CASE WHEN stat_date <= ? THEN clicks ELSE 0 END) previous_clicks', [$this->from->toDateString(), $prevTo->toDateString()])
            ->havingRaw('SUM(CASE WHEN stat_date <= ? THEN clicks ELSE 0 END) >= ?', [$prevTo->toDateString(), self::DECAY_MIN_PREVIOUS_CLICKS])
            ->get();

        $count = 0;
        foreach ($rows as $r) {
            $prev = (int) $r->previous_clicks;
            $cur = (int) $r->current_clicks;
            $drop = $prev > 0 ? ($prev - $cur) / $prev : 0;
            if ($drop < self::DECAY_DROP) {
                continue;
            }
            $this->upsert('decay', $r->page_path, null, $market,
                "Trafic en baisse : {$r->page_path} (-".round($drop * 100).' %)',
                ['previous_clicks' => $prev, 'current_clicks' => $cur, 'drop' => round($drop, 2), 'period' => $this->period()],
                "Cette page est passée de {$prev} à {$cur} clics sur 28 jours. Mettez-la à jour : chiffres et exemples de 2026, "
                .'nouvelles questions des internautes (voir les requêtes dans l\'éditeur), date « Mis à jour le », et vérifiez qu\'une autre page du site ne lui prend pas ses requêtes.',
                $prev - $cur, 6, $count);
        }

        return $count;
    }

    private function cannibalization(string $market, string $country): int
    {
        $rows = DB::table('gsc_query_daily')
            ->whereBetween('stat_date', [$this->from->toDateString(), $this->to->toDateString()])
            ->where('country', $country)
            ->groupBy('query_hash', 'page_hash')
            ->selectRaw('MAX(query) query, MAX(page_path) page_path, SUM(clicks) clicks, SUM(impressions) impressions, SUM(position*impressions)/SUM(impressions) position')
            ->get()->groupBy(fn ($r) => mb_strtolower($r->query));

        $count = 0;
        foreach ($rows as $query => $pages) {
            $total = $pages->sum('impressions');
            if ($total < self::CANNIBAL_MIN_IMPRESSIONS) {
                continue;
            }
            $competing = $pages->filter(fn ($p) => $p->impressions / $total >= 0.15)->sortByDesc('impressions')->values();
            if ($competing->count() < 2) {
                continue;
            }
            $pagesInfo = $competing->map(fn ($p) => [
                'page_path' => $p->page_path, 'impressions' => (int) $p->impressions, 'clicks' => (int) $p->clicks,
                'position' => round((float) $p->position, 1),
            ])->all();
            $best = $competing->sortBy('position')->first();
            $gain = (int) max(1, round($total * 0.02));
            $this->upsert('cannibalization', null, $competing->first()->query, $market,
                "Cannibalisation sur « {$competing->first()->query} » ({$competing->count()} pages)",
                ['total_impressions' => (int) $total, 'pages' => $pagesInfo, 'period' => $this->period()],
                "{$competing->count()} pages se partagent cette requête, Google hésite entre elles. Choisissez la page cible (probablement {$best->page_path}, la mieux placée), "
                .'enregistrez-la dans le plan de mots-clés, recentrez les autres pages sur un sujet voisin (titre, H1, ancres des liens) '
                .'et faites pointer leurs liens vers la page cible. Si deux articles disent la même chose : fusionnez-les et redirigez l\'ancien en 301.',
                $gain, 5, $count);
        }

        return $count;
    }

    private function contentGap(string $market, string $country): int
    {
        $planned = SeoKeyword::where('market', $market)->pluck('keyword')->map(fn ($k) => mb_strtolower($k))->flip();
        $rows = DB::table('gsc_query_daily')
            ->whereBetween('stat_date', [$this->from->toDateString(), $this->to->toDateString()])
            ->where('country', $country)
            ->groupBy('query_hash')
            ->selectRaw('MAX(query) query, SUM(clicks) clicks, SUM(impressions) impressions, MIN(position) best_position')
            ->havingRaw('SUM(impressions) >= ?', [self::GAP_MIN_IMPRESSIONS])
            ->havingRaw('MIN(position) > 15')
            ->orderByDesc('impressions')->limit(30)
            ->get();

        $count = 0;
        foreach ($rows as $r) {
            if ($planned->has(mb_strtolower($r->query))) {
                continue;
            }
            $gain = (int) max(1, round($r->impressions * self::expectedCtr(5)));
            $this->upsert('content_gap', null, $r->query, $market,
                "Sujet sans page dédiée : « {$r->query} »",
                ['impressions' => (int) $r->impressions, 'clicks' => (int) $r->clicks, 'best_position' => round((float) $r->best_position, 1), 'period' => $this->period()],
                "Google montre déjà le site sur « {$r->query} » ({$r->impressions} impressions, meilleure position ".round((float) $r->best_position, 1).') '
                .'mais aucune page ne répond vraiment à cette recherche. Ajoutez ce mot-clé au plan, puis créez un article (ou une section d\'une page existante) '
                .'qui y répond directement, avec la requête dans le titre et le H1.',
                $gain, 4, $count);
        }

        return $count;
    }

    // ------------------------------------------------------------------ audit based

    /** Latest audit row per page */
    private function latestAudits()
    {
        $last = SeoPageAudit::max('checked_at');

        return $last ? SeoPageAudit::where('checked_at', $last)->get() : collect();
    }

    private function notIndexed(): int
    {
        $count = 0;
        foreach ($this->latestAudits() as $audit) {
            if (! $audit->index_status || $audit->index_status === 'PASS' || $audit->http_status !== 200) {
                continue;
            }
            $this->upsert('not_indexed', $audit->page_path, null, null,
                "Page non indexée : {$audit->page_path}",
                ['index_status' => $audit->index_status, 'checked_at' => $audit->checked_at->toDateString()],
                "Google indique « {$audit->index_status} » pour cette page. Vérifiez qu'elle n'a pas de noindex ni de canonical vers une autre page, "
                .'qu\'elle reçoit des liens internes, et que son contenu apporte plus que les pages similaires du site. '
                .'Ensuite, demandez l\'indexation dans Search Console (Inspection de l\'URL).',
                null, 50, $count);
        }

        return $count;
    }

    private const ISSUE_LABELS = [
        'http_error' => 'la page ne répond pas en 200',
        'missing_title' => 'pas de balise title',
        'title_too_long' => 'titre de plus de 65 caractères (coupé par Google)',
        'duplicate_title' => 'même titre qu\'une autre page',
        'missing_meta' => 'pas de meta description',
        'meta_too_long' => 'meta description de plus de 160 caractères',
        'meta_too_short' => 'meta description de moins de 70 caractères',
        'h1_missing' => 'pas de H1',
        'h1_multiple' => 'plusieurs H1',
        'canonical_mismatch' => 'canonical vers une autre URL',
        'noindex_in_sitemap' => 'page en noindex présente dans le sitemap',
        'thin_content' => 'contenu de moins de 300 mots',
        'broken_links' => 'liens internes cassés',
        'slow_lcp' => 'affichage lent (LCP > 2,5 s sur mobile)',
        'layout_shift' => 'mise en page instable (CLS > 0,1)',
        'missing_hreflang' => 'balises hreflang FR/EN absentes',
    ];

    private function technical(): int
    {
        $audits = $this->latestAudits();
        $duplicates = $audits->whereNotNull('title')->groupBy('title')->filter(fn ($g) => $g->count() > 1)->keys()->flip();
        $count = 0;
        foreach ($audits as $audit) {
            $issues = $audit->issues ?? [];
            if ($audit->title && $duplicates->has($audit->title)) {
                $issues[] = 'duplicate_title';
            }
            $issues = array_values(array_unique($issues));
            if (! $issues) {
                continue;
            }
            $labels = array_map(fn ($i) => self::ISSUE_LABELS[$i] ?? $i, $issues);
            $this->upsert('technical', $audit->page_path, null, null,
                "Corriger {$audit->page_path} : ".count($issues).' problème'.(count($issues) > 1 ? 's' : ''),
                ['issues' => $issues, 'title' => $audit->title, 'lcp_ms' => $audit->lcp_ms, 'cls' => $audit->cls, 'broken_links' => $audit->broken_links],
                'À corriger : '.implode(' ; ', $labels).'.',
                null, 15 + 5 * count($issues), $count);
        }

        return $count;
    }

    private function internalLinks(): int
    {
        $count = 0;
        foreach ($this->latestAudits() as $audit) {
            if ($audit->internal_links_in !== 0 || ! ($t = Paths::translationFor($audit->page_path))) {
                continue;
            }
            $sources = $this->relatedTranslations($t, 3);
            $this->upsert('internal_links', $audit->page_path, null, null,
                "Aucun lien interne vers « {$t->title} »",
                ['internal_links_in' => 0, 'suggested_sources' => $sources],
                'Aucune page du site ne fait de lien vers cet article : Google le découvre mal et le juge peu important. '
                .'Ajoutez un lien depuis 2 ou 3 articles proches'.($sources ? ' (« '.implode(' », « ', array_column($sources, 'title')).' »)' : '')
                .', avec une ancre descriptive qui contient son mot-clé.',
                null, 12, $count);
        }

        return $count;
    }

    /** Articles of the same language about the same subject (MySQL FULLTEXT) */
    public function relatedTranslations(PostTranslation $t, int $limit = 5): array
    {
        $terms = $t->focus_keyword ?: $t->title;

        return PostTranslation::query()
            ->where('locale', $t->locale)->whereKeyNot($t->id)
            ->whereHas('post', fn ($q) => $q->live())
            ->whereFullText(['title', 'body'], $terms)
            ->limit($limit)->get(['id', 'post_id', 'title', 'slug', 'locale'])
            ->map(fn ($r) => ['post_id' => $r->post_id, 'title' => $r->title, 'path' => $r->publicPath()])->all();
    }

    // ------------------------------------------------------------------ storage

    private function period(): string
    {
        return $this->from->toDateString().' → '.$this->to->toDateString();
    }

    private function upsert(string $type, ?string $page, ?string $query, ?string $market, string $title, array $evidence,
        string $recommendation, ?int $gain, int $typeWeight, ?int &$counter = null): void
    {
        $fingerprint = SeoTask::fingerprintFor($type, $page, $query, $market);
        $this->seen[$fingerprint] = true;
        $postId = $page ? Paths::translationFor($page)?->post_id : null;
        $values = [
            'type' => $type, 'title' => mb_substr($title, 0, 255), 'post_id' => $postId,
            'page_path' => $page, 'query' => $query ? mb_substr($query, 0, 500) : null, 'market' => $market,
            'evidence' => $evidence, 'recommendation' => $recommendation,
            'priority_score' => max(0, ($gain ?? 0) + $typeWeight), 'estimated_gain_clicks' => $gain,
            'last_seen_at' => $this->runAt,
        ];

        $task = SeoTask::where('fingerprint', $fingerprint)->first();
        if (! $task) {
            SeoTask::create(['fingerprint' => $fingerprint, 'status' => 'open'] + $values);
        } elseif (in_array($task->status, ['open', 'in_progress'], true)) {
            $task->update($values);
        } elseif ($task->status === 'done' && $task->measured_at && $task->done_at->lt(now()->subDays(60))) {
            // Fixed two months ago and back again: reopen
            $task->update($values + ['status' => 'open', 'done_at' => null, 'baseline_clicks_28d' => null,
                'result_clicks_28d' => null, 'measured_at' => null]);
        } else {
            return;   // dismissed, or done recently (its effect is being measured)
        }
        if ($counter !== null) {
            $counter++;
        }
    }
}

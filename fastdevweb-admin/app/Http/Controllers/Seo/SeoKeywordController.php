<?php

namespace App\Http\Controllers\Seo;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Models\SeoKeyword;
use App\Services\Seo\GscStats;
use App\Services\Seo\Paths;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SeoKeywordController extends Controller
{
    public function index(): Response
    {
        [$from, $to] = GscStats::window(28);
        $keywords = SeoKeyword::with('targetPost.translations:id,post_id,locale,title,slug')
            ->orderBy('priority')->orderBy('keyword')->get();

        // Position and clicks of each keyword in its market (exact query in Search Console)
        $hashes = $keywords->map(fn ($k) => Paths::queryHash($k->keyword))->unique()->values()->all();
        $stats = $hashes ? DB::table('gsc_query_daily')
            ->whereBetween('stat_date', [$from->toDateString(), $to->toDateString()])
            ->whereIn('query_hash', $hashes)
            ->groupBy('query_hash', 'country')
            ->selectRaw('query_hash, country, SUM(clicks) c, SUM(impressions) i, SUM(position*impressions)/NULLIF(SUM(impressions),0) p')
            ->get()->keyBy(fn ($r) => bin2hex($r->query_hash).'|'.$r->country) : collect();

        // Pages that really rank for the keyword (to spot a wrong target)
        $rankingPages = $hashes ? DB::table('gsc_query_daily')
            ->whereBetween('stat_date', [$from->toDateString(), $to->toDateString()])
            ->whereIn('query_hash', $hashes)
            ->groupBy('query_hash', 'country', 'page_hash')
            ->selectRaw('query_hash, country, MAX(page_path) page_path, SUM(impressions) i')
            ->get()->groupBy(fn ($r) => bin2hex($r->query_hash).'|'.$r->country)
            ->map(fn ($g) => $g->sortByDesc('i')->pluck('page_path')->take(3)->values()) : collect();

        $targets = $keywords->filter(fn ($k) => $k->targetPathResolved())->groupBy(fn ($k) => $k->locale.'|'.$k->targetPathResolved());

        return Inertia::render('seo/keywords', [
            'keywords' => $keywords->map(function (SeoKeyword $k) use ($stats, $rankingPages, $targets) {
                $key = bin2hex(Paths::queryHash($k->keyword)).'|'.GscStats::countryOf($k->market);
                $s = $stats->get($key);
                $target = $k->targetPathResolved();

                return [
                    'id' => $k->id, 'keyword' => $k->keyword, 'locale' => $k->locale, 'market' => $k->market,
                    'intent' => $k->intent, 'priority' => $k->priority, 'status' => $k->status, 'notes' => $k->notes,
                    'target_post_id' => $k->target_post_id, 'target_path' => $k->target_path, 'target' => $target,
                    'target_title' => $k->targetPost?->translation($k->locale)?->title,
                    'clicks' => $s ? (int) $s->c : null, 'impressions' => $s ? (int) $s->i : null,
                    'position' => $s && $s->p ? round((float) $s->p, 1) : null,
                    'ranking_pages' => $rankingPages->get($key, collect())->all(),
                    'shared_target' => $target ? $targets->get($k->locale.'|'.$target)?->count() > 1 : false,
                ];
            }),
            'posts' => Post::with('translations:id,post_id,locale,title')->orderByDesc('id')->get()
                ->map(fn ($p) => ['id' => $p->id, 'title' => $p->adminTitle()]),
            'markets' => collect(config('fastdevweb.seo.markets'))->map(fn ($m, $c) => ['code' => $c, 'label' => $m['label']])->values(),
            'intents' => SeoKeyword::INTENTS,
            'statuses' => SeoKeyword::STATUSES,
            'period' => $from->format('d/m').' – '.$to->format('d/m/Y'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        SeoKeyword::create($data);

        return back()->with('success', 'Mot-clé ajouté au plan.');
    }

    public function update(Request $request, SeoKeyword $keyword): RedirectResponse
    {
        $keyword->update($this->validated($request, $keyword));

        return back()->with('success', 'Mot-clé enregistré.');
    }

    public function destroy(SeoKeyword $keyword): RedirectResponse
    {
        $keyword->delete();

        return back()->with('success', 'Mot-clé supprimé.');
    }

    private function validated(Request $request, ?SeoKeyword $keyword = null): array
    {
        $request->merge(['keyword' => mb_strtolower(trim((string) $request->input('keyword')))]);
        $data = $request->validate([
            'keyword' => ['required', 'string', 'max:190',
                Rule::unique('seo_keywords')->where('locale', $request->input('locale'))->where('market', $request->input('market'))
                    ->ignore($keyword?->id)],
            'locale' => ['required', Rule::in(config('fastdevweb.locales'))],
            'market' => ['required', Rule::in(array_keys(config('fastdevweb.seo.markets')))],
            'intent' => ['required', Rule::in(SeoKeyword::INTENTS)],
            'target_post_id' => ['nullable', 'integer', 'exists:posts,id'],
            'target_path' => ['nullable', 'string', 'max:255', 'starts_with:/'],
            'priority' => ['required', 'integer', 'min:1', 'max:5'],
            'status' => ['required', Rule::in(SeoKeyword::STATUSES)],
            'notes' => ['nullable', 'string', 'max:2000'],
        ], ['keyword.unique' => 'Ce mot-clé est déjà dans le plan pour ce marché : un mot-clé = une page.']);
        if (! empty($data['target_post_id'])) {
            $data['target_path'] = null;
        }

        return $data;
    }
}

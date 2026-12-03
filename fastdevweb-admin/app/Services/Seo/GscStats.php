<?php

namespace App\Services\Seo;

use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/** Read side of the Search Console data (dashboards, editor, tasks) */
class GscStats
{
    /** Last 28 full days of data (Search Console is ~2 days late) */
    public static function window(int $days = 28, int $offsetDays = 0): array
    {
        $end = self::latestDate()->subDays($offsetDays);

        return [$end->copy()->subDays($days - 1), $end];
    }

    public static function latestDate(): Carbon
    {
        $max = DB::table('gsc_page_daily')->max('stat_date');

        return $max ? Carbon::parse($max)->startOfDay() : today()->subDays(3);
    }

    public static function countryOf(?string $market): ?string
    {
        return $market ? config("fastdevweb.seo.markets.$market.country") : null;
    }

    /** @return array{clicks: int, impressions: int, ctr: float, position: float|null} */
    public function totals(Carbon $from, Carbon $to, ?string $country = null): array
    {
        $row = DB::table('gsc_page_daily')
            ->whereBetween('stat_date', [$from->toDateString(), $to->toDateString()])
            ->when($country, fn ($q) => $q->where('country', $country))
            ->selectRaw('COALESCE(SUM(clicks),0) c, COALESCE(SUM(impressions),0) i, SUM(position*impressions) pw')
            ->first();

        return [
            'clicks' => (int) $row->c,
            'impressions' => (int) $row->i,
            'ctr' => $row->i > 0 ? round($row->c / $row->i, 4) : 0.0,
            'position' => $row->i > 0 ? round($row->pw / $row->i, 1) : null,
        ];
    }

    public function daily(Carbon $from, Carbon $to, ?string $country = null): Collection
    {
        $rows = DB::table('gsc_page_daily')
            ->whereBetween('stat_date', [$from->toDateString(), $to->toDateString()])
            ->when($country, fn ($q) => $q->where('country', $country))
            ->groupBy('stat_date')->orderBy('stat_date')
            ->selectRaw('stat_date, SUM(clicks) c, SUM(impressions) i')
            ->get()->keyBy(fn ($r) => (string) $r->stat_date);

        $series = collect();
        for ($d = $from->copy(); $d->lte($to); $d->addDay()) {
            $r = $rows->get($d->toDateString());
            $series->push(['date' => $d->toDateString(), 'clicks' => (int) ($r->c ?? 0), 'impressions' => (int) ($r->i ?? 0)]);
        }

        return $series;
    }

    public function topQueries(Carbon $from, Carbon $to, ?string $country = null, int $limit = 15, ?array $paths = null): Collection
    {
        return DB::table('gsc_query_daily')
            ->whereBetween('stat_date', [$from->toDateString(), $to->toDateString()])
            ->when($country, fn ($q) => $q->where('country', $country))
            ->when($paths !== null, fn ($q) => $q->whereIn('page_hash', array_map([Paths::class, 'hash'], $paths ?: ['-'])))
            ->groupBy('query_hash')
            ->selectRaw('MAX(query) query, SUM(clicks) clicks, SUM(impressions) impressions, SUM(position*impressions)/NULLIF(SUM(impressions),0) position')
            ->orderByDesc('clicks')->orderByDesc('impressions')
            ->limit($limit)->get()
            ->map(fn ($r) => $this->format($r));
    }

    public function topPages(Carbon $from, Carbon $to, ?string $country = null, int $limit = 15): Collection
    {
        return DB::table('gsc_page_daily')
            ->whereBetween('stat_date', [$from->toDateString(), $to->toDateString()])
            ->when($country, fn ($q) => $q->where('country', $country))
            ->groupBy('page_hash')
            ->selectRaw('MAX(page_path) page_path, SUM(clicks) clicks, SUM(impressions) impressions, SUM(position*impressions)/NULLIF(SUM(impressions),0) position')
            ->orderByDesc('clicks')->orderByDesc('impressions')
            ->limit($limit)->get()
            ->map(fn ($r) => $this->format($r));
    }

    /** Queries seen in the last 28 days and never in the 90 days before */
    public function newQueries(?string $country = null, int $limit = 10): Collection
    {
        [$from, $to] = self::window(28);
        $before = $from->copy()->subDays(90);

        return DB::table('gsc_query_daily as q')
            ->whereBetween('q.stat_date', [$from->toDateString(), $to->toDateString()])
            ->when($country, fn ($q) => $q->where('q.country', $country))
            ->whereNotExists(fn ($sub) => $sub->select(DB::raw(1))->from('gsc_query_daily as o')
                ->whereColumn('o.query_hash', 'q.query_hash')
                ->whereBetween('o.stat_date', [$before->toDateString(), $from->copy()->subDay()->toDateString()]))
            ->groupBy('q.query_hash')
            ->selectRaw('MAX(q.query) query, SUM(q.clicks) clicks, SUM(q.impressions) impressions, SUM(q.position*q.impressions)/NULLIF(SUM(q.impressions),0) position')
            ->orderByDesc('impressions')->limit($limit)->get()
            ->map(fn ($r) => $this->format($r));
    }

    /** Clicks per path, e.g. for the list of articles */
    public function clicksByPath(array $paths, Carbon $from, Carbon $to): array
    {
        if (! $paths) {
            return [];
        }

        return DB::table('gsc_page_daily')
            ->whereBetween('stat_date', [$from->toDateString(), $to->toDateString()])
            ->whereIn('page_hash', array_map([Paths::class, 'hash'], $paths))
            ->groupBy('page_hash')
            ->selectRaw('MAX(page_path) p, SUM(clicks) c, SUM(impressions) i')
            ->get()->mapWithKeys(fn ($r) => [$r->p => ['clicks' => (int) $r->c, 'impressions' => (int) $r->i]])->all();
    }

    /** Clicks of a page (optionally one query / one country) between two dates — impact of the tasks */
    public function clicksFor(?string $path, ?string $query, ?string $country, Carbon $from, Carbon $to): int
    {
        $table = $query ? 'gsc_query_daily' : 'gsc_page_daily';

        return (int) DB::table($table)
            ->whereBetween('stat_date', [$from->toDateString(), $to->toDateString()])
            ->when($path, fn ($q) => $q->where('page_hash', Paths::hash($path)))
            ->when($query, fn ($q) => $q->where('query_hash', Paths::queryHash($query)))
            ->when($country, fn ($q) => $q->where('country', $country))
            ->sum('clicks');
    }

    private function format(object $r): array
    {
        $clicks = (int) $r->clicks;
        $impressions = (int) $r->impressions;

        return array_filter([
            'query' => $r->query ?? null,
            'page_path' => $r->page_path ?? null,
            'clicks' => $clicks,
            'impressions' => $impressions,
            'ctr' => $impressions ? round($clicks / $impressions, 4) : 0,
            'position' => $r->position !== null ? round((float) $r->position, 1) : null,
        ], fn ($v) => $v !== null);
    }
}

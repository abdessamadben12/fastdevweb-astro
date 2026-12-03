<?php

namespace App\Services\Seo;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Daily import of Search Console data into MySQL (gsc_page_daily, gsc_query_daily).
 * The last days are imported again each time: Google finalises its figures with a few days of delay.
 * Note: the API returns the main rows only (rare queries are anonymised by Google).
 */
class GscImporter
{
    private const ROW_LIMIT = 25000;

    public function __construct(private GoogleApi $google) {}

    /** @return array{pages: int, queries: int} */
    public function import(Carbon $from, Carbon $to): array
    {
        $counts = ['pages' => 0, 'queries' => 0];
        // 30-day chunks keep each request and transaction small
        for ($start = $from->copy(); $start->lte($to); $start->addDays(30)) {
            $end = $start->copy()->addDays(29)->min($to);
            $counts['pages'] += $this->importPages($start, $end);
            $counts['queries'] += $this->importQueries($start, $end);
        }

        return $counts;
    }

    private function importPages(Carbon $from, Carbon $to): int
    {
        $rows = [];
        foreach ($this->fetch($from, $to, ['date', 'page', 'country', 'device']) as $row) {
            [$date, $url, $country, $device] = $row['keys'];
            $path = Paths::fromUrl($url);
            $key = $date.'|'.$path.'|'.$country.'|'.$device;
            // Fragments (#faq) of the same page are added together
            if (isset($rows[$key])) {
                $rows[$key] = $this->merge($rows[$key], $row);

                continue;
            }
            $rows[$key] = [
                'stat_date' => $date,
                'page_hash' => Paths::hash($path),
                'page_path' => $path,
                'country' => mb_substr($country, 0, 3),
                'device' => in_array($device, ['DESKTOP', 'MOBILE', 'TABLET'], true) ? $device : 'DESKTOP',
                'clicks' => (int) $row['clicks'],
                'impressions' => (int) $row['impressions'],
                'position' => round($row['position'], 2),
            ];
        }

        DB::transaction(function () use ($from, $to, $rows) {
            DB::table('gsc_page_daily')->whereBetween('stat_date', [$from->toDateString(), $to->toDateString()])->delete();
            foreach (array_chunk(array_values($rows), 1000) as $chunk) {
                DB::table('gsc_page_daily')->insert($chunk);
            }
        });

        return count($rows);
    }

    private function importQueries(Carbon $from, Carbon $to): int
    {
        $rows = [];
        foreach ($this->fetch($from, $to, ['date', 'page', 'query', 'country']) as $row) {
            [$date, $url, $query, $country] = $row['keys'];
            $path = Paths::fromUrl($url);
            $query = mb_substr(trim($query), 0, 500);
            $key = $date.'|'.$path.'|'.mb_strtolower($query).'|'.$country;
            if (isset($rows[$key])) {
                $rows[$key] = $this->merge($rows[$key], $row);

                continue;
            }
            $rows[$key] = [
                'stat_date' => $date,
                'page_hash' => Paths::hash($path),
                'query_hash' => Paths::queryHash($query),
                'page_path' => $path,
                'query' => $query,
                'country' => mb_substr($country, 0, 3),
                'clicks' => (int) $row['clicks'],
                'impressions' => (int) $row['impressions'],
                'position' => round($row['position'], 2),
            ];
        }

        DB::transaction(function () use ($from, $to, $rows) {
            DB::table('gsc_query_daily')->whereBetween('stat_date', [$from->toDateString(), $to->toDateString()])->delete();
            foreach (array_chunk(array_values($rows), 1000) as $chunk) {
                DB::table('gsc_query_daily')->insert($chunk);
            }
        });

        return count($rows);
    }

    private function merge(array $existing, array $row): array
    {
        $impressions = $existing['impressions'] + (int) $row['impressions'];
        $existing['position'] = $impressions > 0
            ? round(($existing['position'] * $existing['impressions'] + $row['position'] * $row['impressions']) / $impressions, 2)
            : $existing['position'];
        $existing['clicks'] += (int) $row['clicks'];
        $existing['impressions'] = $impressions;

        return $existing;
    }

    private function fetch(Carbon $from, Carbon $to, array $dimensions): \Generator
    {
        $startRow = 0;
        do {
            $rows = $this->google->searchAnalytics([
                'startDate' => $from->toDateString(),
                'endDate' => $to->toDateString(),
                'dimensions' => $dimensions,
                'type' => 'web',
                'dataState' => 'all',
                'rowLimit' => self::ROW_LIMIT,
                'startRow' => $startRow,
            ]);
            yield from $rows;
            $startRow += self::ROW_LIMIT;
        } while (count($rows) === self::ROW_LIMIT);
    }

    public function lastImportedDate(): ?string
    {
        return DB::table('gsc_page_daily')->max('stat_date');
    }
}

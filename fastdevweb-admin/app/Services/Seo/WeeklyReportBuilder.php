<?php

namespace App\Services\Seo;

use App\Models\SeoPageAudit;
use App\Models\SeoTask;
use Illuminate\Support\Facades\DB;

class WeeklyReportBuilder
{
    public function __construct(private GscStats $stats) {}

    public function build(): array
    {
        [$from, $to] = GscStats::window(7);
        [$prevFrom, $prevTo] = GscStats::window(7, 7);

        $markets = [];
        foreach (config('fastdevweb.seo.markets') + ['ALL' => ['country' => null, 'label' => 'Tous pays']] as $info) {
            $cur = $this->stats->totals($from, $to, $info['country']);
            $prev = $this->stats->totals($prevFrom, $prevTo, $info['country']);
            $markets[] = [
                'label' => $info['label'],
                'clicks' => $cur['clicks'],
                'impressions' => $cur['impressions'],
                'position' => $cur['position'],
                'delta' => $prev['clicks'] > 0 ? sprintf('%+d %%', round(($cur['clicks'] - $prev['clicks']) / $prev['clicks'] * 100)) : '—',
            ];
        }

        $pages = DB::table('gsc_page_daily')
            ->whereBetween('stat_date', [$prevFrom->toDateString(), $to->toDateString()])
            ->groupBy('page_hash')
            ->selectRaw('MAX(page_path) page_path,
                SUM(CASE WHEN stat_date >= ? THEN clicks ELSE 0 END) current,
                SUM(CASE WHEN stat_date < ? THEN clicks ELSE 0 END) previous', [$from->toDateString(), $from->toDateString()])
            ->get()->map(fn ($r) => ['page_path' => $r->page_path, 'current' => (int) $r->current, 'previous' => (int) $r->previous, 'diff' => $r->current - $r->previous]);

        $lastAudit = SeoPageAudit::max('checked_at');

        return [
            'date' => now()->format('d/m/Y'),
            'period' => $from->format('d/m').' au '.$to->format('d/m/Y'),
            'markets' => $markets,
            'tasks' => SeoTask::whereIn('status', ['open', 'in_progress'])->orderByDesc('priority_score')->limit(5)->get()
                ->map(fn ($t) => ['title' => $t->title, 'gain' => $t->estimated_gain_clicks])->all(),
            'risers' => $pages->where('diff', '>', 0)->sortByDesc('diff')->take(5)->values()->all(),
            'fallers' => $pages->where('diff', '<', 0)->sortBy('diff')->take(5)->values()->all(),
            'technical' => $lastAudit ? SeoPageAudit::where('checked_at', $lastAudit)->whereRaw('JSON_LENGTH(issues) > 0')->count() : 0,
            'url' => route('seo.tasks'),
        ];
    }
}

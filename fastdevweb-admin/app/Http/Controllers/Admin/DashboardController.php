<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Deploy;
use App\Models\Post;
use App\Models\SeoTask;
use App\Services\Seo\GoogleApi;
use App\Services\Seo\GscStats;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(GscStats $stats, GoogleApi $google): Response
    {
        $hasData = DB::table('gsc_page_daily')->exists();
        $traffic = null;
        if ($hasData) {
            [$from, $to] = GscStats::window(7);
            [$prevFrom, $prevTo] = GscStats::window(7, 7);
            $traffic = [
                'period' => $from->format('d/m').' – '.$to->format('d/m'),
                'markets' => collect(config('fastdevweb.seo.markets'))->map(fn ($m, $code) => [
                    'code' => $code, 'label' => $m['label'],
                    'current' => $stats->totals($from, $to, $m['country']),
                    'previous' => $stats->totals($prevFrom, $prevTo, $m['country']),
                ])->values()->push([
                    'code' => 'ALL', 'label' => 'Tous pays',
                    'current' => $stats->totals($from, $to),
                    'previous' => $stats->totals($prevFrom, $prevTo),
                ]),
                'daily' => $stats->daily(...GscStats::window(28)),
            ];
        }

        $mapPost = fn (Post $p) => [
            'id' => $p->id, 'title' => $p->adminTitle(), 'status' => $p->status,
            'published_at' => $p->published_at?->toIso8601String(), 'updated_at' => $p->updated_at?->toIso8601String(),
        ];

        return Inertia::render('dashboard', [
            'traffic' => $traffic,
            'gscConfigured' => $google->isConfigured(),
            'tasks' => SeoTask::whereIn('status', ['open', 'in_progress'])->orderByDesc('priority_score')->limit(5)
                ->get(['id', 'type', 'title', 'estimated_gain_clicks', 'market', 'status']),
            'openTasks' => SeoTask::whereIn('status', ['open', 'in_progress'])->count(),
            'recent' => Post::with('translations:id,post_id,locale,title')->where('status', 'published')->latest('published_at')->limit(5)->get()->map($mapPost),
            'drafts' => Post::with('translations:id,post_id,locale,title')->where('status', 'draft')->latest('updated_at')->limit(5)->get()->map($mapPost),
            'scheduled' => Post::with('translations:id,post_id,locale,title')->where('status', 'scheduled')->orderBy('published_at')->limit(5)->get()->map($mapPost),
            'lastDeploy' => Deploy::latest('id')->first(['id', 'status', 'reason', 'created_at', 'finished_at', 'github_run_url', 'error']),
            'activity' => ActivityLog::with('user:id,name')->latest('id')->limit(8)->get()
                ->map(fn ($a) => ['id' => $a->id, 'action' => $a->action, 'description' => $a->description, 'user' => $a->user?->name, 'created_at' => $a->created_at?->toIso8601String()]),
            'counts' => [
                'published' => Post::where('status', 'published')->count(),
                'drafts' => Post::where('status', 'draft')->count(),
                'scheduled' => Post::where('status', 'scheduled')->count(),
            ],
        ]);
    }
}

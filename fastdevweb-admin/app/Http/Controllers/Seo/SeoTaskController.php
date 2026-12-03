<?php

namespace App\Http\Controllers\Seo;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\SeoTask;
use App\Services\Seo\ImpactMeter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SeoTaskController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->input('status', 'todo');
        $tasks = SeoTask::with(['post.translations:id,post_id,locale,title', 'assignee:id,name'])
            ->when($status === 'todo', fn ($q) => $q->whereIn('status', ['open', 'in_progress']))
            ->when(in_array($status, ['done', 'dismissed'], true), fn ($q) => $q->where('status', $status))
            ->when($request->filled('type'), fn ($q) => $q->where('type', $request->input('type')))
            ->when($request->filled('market'), fn ($q) => $q->where('market', $request->input('market')))
            ->orderByRaw("FIELD(status, 'in_progress', 'open', 'done', 'dismissed')")
            ->orderByDesc('priority_score')
            ->paginate(25)->withQueryString();

        $lastRun = SeoTask::max('last_seen_at');
        $tasks->through(fn (SeoTask $t) => [
            'id' => $t->id, 'type' => $t->type, 'type_label' => SeoTask::TYPES[$t->type], 'title' => $t->title,
            'post' => $t->post ? ['id' => $t->post->id, 'title' => $t->post->adminTitle()] : null,
            'page_path' => $t->page_path, 'query' => $t->query, 'market' => $t->market,
            'evidence' => $t->evidence, 'recommendation' => $t->recommendation,
            'estimated_gain_clicks' => $t->estimated_gain_clicks, 'priority_score' => $t->priority_score,
            'status' => $t->status, 'assignee' => $t->assignee?->name,
            'done_at' => $t->done_at?->toIso8601String(), 'created_at' => $t->created_at?->toIso8601String(),
            'baseline' => $t->baseline_clicks_28d, 'result' => $t->result_clicks_28d, 'measured_at' => $t->measured_at?->toIso8601String(),
            'stale' => $lastRun && $t->last_seen_at && $t->last_seen_at->lt(Carbon::parse($lastRun)->subDay())
                && in_array($t->status, ['open', 'in_progress'], true),
        ]);

        $done = SeoTask::where('status', 'done')->whereNotNull('measured_at')->get(['baseline_clicks_28d', 'result_clicks_28d']);

        return Inertia::render('seo/tasks', [
            'tasks' => $tasks,
            'filters' => ['status' => $status, 'type' => $request->input('type'), 'market' => $request->input('market')],
            'types' => SeoTask::TYPES,
            'markets' => array_keys(config('fastdevweb.seo.markets')),
            'counts' => [
                'todo' => SeoTask::whereIn('status', ['open', 'in_progress'])->count(),
                'done' => SeoTask::where('status', 'done')->count(),
                'dismissed' => SeoTask::where('status', 'dismissed')->count(),
            ],
            'impact' => [
                'measured' => $done->count(),
                'gain' => (int) $done->sum(fn ($t) => $t->result_clicks_28d - $t->baseline_clicks_28d),
            ],
            'siteUrl' => config('fastdevweb.site_url'),
        ]);
    }

    public function update(Request $request, SeoTask $task, ImpactMeter $meter): RedirectResponse
    {
        $data = $request->validate(['status' => ['required', Rule::in(SeoTask::STATUSES)]]);
        $values = ['status' => $data['status']];
        if ($data['status'] === 'done' && $task->status !== 'done') {
            $task->done_at = now();
            $values += ['done_at' => now(), 'baseline_clicks_28d' => $meter->baseline($task), 'result_clicks_28d' => null, 'measured_at' => null];
        }
        if ($data['status'] === 'in_progress' && ! $task->assigned_to) {
            $values['assigned_to'] = $request->user()->id;
        }
        if (in_array($data['status'], ['open', 'in_progress'], true)) {
            $values += ['done_at' => null, 'baseline_clicks_28d' => null, 'result_clicks_28d' => null, 'measured_at' => null];
        }
        $task->update($values);
        ActivityLog::record('seo_task.'.$data['status'], $task, $task->title);

        $message = match ($data['status']) {
            'done' => 'Tâche terminée. Son impact sera mesuré automatiquement dans 28 jours.',
            'dismissed' => 'Tâche ignorée.',
            'in_progress' => 'Tâche en cours.',
            default => 'Tâche rouverte.',
        };

        return back()->with('success', $message);
    }
}

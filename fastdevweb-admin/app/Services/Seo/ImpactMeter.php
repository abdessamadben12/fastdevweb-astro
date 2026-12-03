<?php

namespace App\Services\Seo;

use App\Models\SeoTask;

/**
 * Measures what each finished task brought: clicks of the 28 days before the task was
 * marked "done" (baseline) against the 28 days after.
 */
class ImpactMeter
{
    public function __construct(private GscStats $stats) {}

    public function baseline(SeoTask $task): int
    {
        $doneAt = ($task->done_at ?? now())->copy()->startOfDay();

        return $this->stats->clicksFor($task->page_path, $task->page_path ? null : $task->query,
            GscStats::countryOf($task->market), $doneAt->copy()->subDays(28), $doneAt->copy()->subDay());
    }

    public function measureDue(): int
    {
        $latest = GscStats::latestDate();
        $tasks = SeoTask::where('status', 'done')->whereNull('measured_at')->whereNotNull('done_at')->get()
            ->filter(fn (SeoTask $t) => $t->done_at->copy()->startOfDay()->addDays(28)->lte($latest));

        foreach ($tasks as $task) {
            $start = $task->done_at->copy()->startOfDay();
            $task->update([
                'baseline_clicks_28d' => $task->baseline_clicks_28d ?? $this->baseline($task),
                'result_clicks_28d' => $this->stats->clicksFor($task->page_path, $task->page_path ? null : $task->query,
                    GscStats::countryOf($task->market), $start, $start->copy()->addDays(27)),
                'measured_at' => now(),
            ]);
        }

        return $tasks->count();
    }
}

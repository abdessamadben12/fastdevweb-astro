<?php

namespace App\Jobs;

use App\Models\Deploy;
use App\Services\Blog\SiteBuilder;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class TriggerSiteBuild implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(public int $deployId) {}

    public function handle(SiteBuilder $builder): void
    {
        $deploy = Deploy::find($this->deployId);
        if (! $deploy || $deploy->status !== 'queued' || $deploy->dispatched_at) {
            return;   // already sent (several jobs can point to the same deploy)
        }
        $builder->dispatch($deploy);
    }
}

<?php

namespace App\Jobs;

use App\Models\ActivityLog;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Throwable;

/** Runs a step of the SEO module from the dashboard buttons (import, audit, analysis) */
class RunSeoPipeline implements ShouldQueue
{
    use Queueable;

    public int $timeout = 3600;

    public int $tries = 1;

    public const STEPS = [
        'import' => 'seo:import-gsc',
        'audit' => 'seo:audit',
        'opportunities' => 'seo:opportunities',
    ];

    public function __construct(public string $step, public array $options = []) {}

    public function handle(): void
    {
        Cache::put("seo.running.{$this->step}", now()->toIso8601String(), 3600);
        try {
            Artisan::call(self::STEPS[$this->step], $this->options);
            Cache::put("seo.last.{$this->step}", ['at' => now()->toIso8601String(), 'ok' => true, 'output' => mb_substr(trim(Artisan::output()), -500)], 86400 * 30);
            ActivityLog::record("seo.{$this->step}", null, trim(Artisan::output()));
        } catch (Throwable $e) {
            Cache::put("seo.last.{$this->step}", ['at' => now()->toIso8601String(), 'ok' => false, 'output' => $e->getMessage()], 86400 * 30);
            throw $e;
        } finally {
            Cache::forget("seo.running.{$this->step}");
        }
    }
}

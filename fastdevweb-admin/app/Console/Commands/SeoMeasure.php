<?php

namespace App\Console\Commands;

use App\Services\Seo\ImpactMeter;
use Illuminate\Console\Command;

class SeoMeasure extends Command
{
    protected $signature = 'seo:measure';

    protected $description = 'Measures the clicks gained by the SEO tasks finished 28 days ago';

    public function handle(ImpactMeter $meter): int
    {
        $this->info($meter->measureDue().' tâche(s) mesurée(s).');

        return self::SUCCESS;
    }
}

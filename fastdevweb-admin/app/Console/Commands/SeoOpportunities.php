<?php

namespace App\Console\Commands;

use App\Models\SeoTask;
use App\Services\Seo\OpportunityEngine;
use Illuminate\Console\Command;

class SeoOpportunities extends Command
{
    protected $signature = 'seo:opportunities';

    protected $description = 'Creates or refreshes the SEO tasks from Search Console data and the audit';

    public function handle(OpportunityEngine $engine): int
    {
        $counts = $engine->run();
        foreach ($counts as $type => $n) {
            if ($n) {
                $this->line(SeoTask::TYPES[$type]." : $n");
            }
        }
        $this->info('Analyse terminée : '.array_sum($counts).' tâches créées ou mises à jour.');

        return self::SUCCESS;
    }
}

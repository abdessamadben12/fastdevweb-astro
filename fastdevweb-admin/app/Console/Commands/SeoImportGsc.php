<?php

namespace App\Console\Commands;

use App\Services\Seo\GoogleApi;
use App\Services\Seo\GscImporter;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

class SeoImportGsc extends Command
{
    protected $signature = 'seo:import-gsc {--days=5 : Last days to import again} {--initial : Import the 16 months available}
        {--from= : Start date YYYY-MM-DD} {--to= : End date YYYY-MM-DD}';

    protected $description = 'Imports Search Console data (pages, queries, countries) into MySQL';

    public function handle(GscImporter $importer, GoogleApi $google): int
    {
        if (! $google->isConfigured()) {
            $this->warn('Search Console non configuré (page Paramètres) : import ignoré.');

            return self::SUCCESS;
        }
        $to = $this->option('to') ? Carbon::parse($this->option('to')) : today()->subDay();
        $from = match (true) {
            (bool) $this->option('from') => Carbon::parse($this->option('from')),
            (bool) $this->option('initial') => today()->subMonths(16),
            default => today()->subDays((int) $this->option('days')),
        };
        $counts = $importer->import($from, $to);
        $this->info("Import Search Console {$from->toDateString()} → {$to->toDateString()} : {$counts['pages']} lignes pages, {$counts['queries']} lignes requêtes.");

        return self::SUCCESS;
    }
}

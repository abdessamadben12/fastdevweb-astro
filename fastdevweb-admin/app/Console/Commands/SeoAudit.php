<?php

namespace App\Console\Commands;

use App\Services\Seo\SiteAuditor;
use Illuminate\Console\Command;

class SeoAudit extends Command
{
    protected $signature = 'seo:audit';

    protected $description = 'Technical audit of the public site (sitemap, tags, links, PageSpeed, indexing)';

    public function handle(SiteAuditor $auditor): int
    {
        $result = $auditor->run(fn ($msg) => $this->output->isVerbose() ? $this->line($msg) : null);
        $this->info("Audit terminé : {$result['pages']} pages, {$result['issues']} problèmes.");

        return self::SUCCESS;
    }
}

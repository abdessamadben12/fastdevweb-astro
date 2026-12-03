<?php

namespace App\Console\Commands;

use App\Services\Blog\SiteBuilder;
use Illuminate\Console\Command;

class SyncDeploys extends Command
{
    protected $signature = 'deploys:sync';

    protected $description = 'Copies the result of the GitHub Actions runs onto the deploys';

    public function handle(SiteBuilder $builder): int
    {
        $builder->syncStatuses();

        return self::SUCCESS;
    }
}

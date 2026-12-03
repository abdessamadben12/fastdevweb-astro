<?php

namespace App\Console\Commands;

use App\Services\Blog\PostService;
use Illuminate\Console\Command;

class PublishScheduledPosts extends Command
{
    protected $signature = 'posts:publish-scheduled';

    protected $description = 'Publishes the scheduled articles whose date is reached';

    public function handle(PostService $posts): int
    {
        $n = $posts->publishDue();
        if ($n) {
            $this->info("$n article(s) publié(s).");
        }

        return self::SUCCESS;
    }
}

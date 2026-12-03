<?php

use Illuminate\Support\Facades\Schedule;

/*
| Cron on the server (one line):
| * * * * * cd /var/www/fastdevweb-admin && php artisan schedule:run >> /dev/null 2>&1
*/

// Blog
Schedule::command('posts:publish-scheduled')->everyMinute()->withoutOverlapping();
Schedule::command('deploys:sync')->everyMinute()->withoutOverlapping();

// SEO module (times in APP_TIMEZONE, Africa/Casablanca)
Schedule::command('seo:import-gsc --days=5')->dailyAt('06:00')->withoutOverlapping();
Schedule::command('seo:measure')->dailyAt('06:30');
Schedule::command('seo:audit')->weeklyOn(1, '07:00')->withoutOverlapping(120);
Schedule::command('seo:opportunities')->weeklyOn(1, '07:30')->withoutOverlapping();
Schedule::command('seo:weekly-report')->weeklyOn(1, '08:00');

// Housekeeping
Schedule::command('queue:prune-failed --hours=720')->weekly();
Schedule::command('sanctum:prune-expired --hours=24')->daily();

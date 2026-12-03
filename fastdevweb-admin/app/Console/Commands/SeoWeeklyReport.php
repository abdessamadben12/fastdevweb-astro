<?php

namespace App\Console\Commands;

use App\Mail\SeoWeeklyReport as ReportMail;
use App\Models\Setting;
use App\Models\User;
use App\Services\Seo\WeeklyReportBuilder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class SeoWeeklyReport extends Command
{
    protected $signature = 'seo:weekly-report';

    protected $description = 'Emails the Monday SEO report';

    public function handle(WeeklyReportBuilder $builder): int
    {
        $recipients = array_filter(array_map('trim', explode(',', (string) Setting::get('seo_report_recipients'))));
        if (! $recipients) {
            $recipients = User::where('role', 'admin')->pluck('email')->all();
        }
        if (! $recipients) {
            $this->warn('Aucun destinataire.');

            return self::SUCCESS;
        }
        Mail::to($recipients)->send(new ReportMail($builder->build()));
        $this->info('Rapport envoyé à '.implode(', ', $recipients).'.');

        return self::SUCCESS;
    }
}

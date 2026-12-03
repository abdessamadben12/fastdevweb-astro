<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SeoWeeklyReport extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public array $report) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Rapport SEO du '.$this->report['date'].' — fastdevweb.com');
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.seo-weekly', with: ['r' => $this->report]);
    }
}

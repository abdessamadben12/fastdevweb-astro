<?php

namespace App\Http\Controllers\Seo;

use App\Http\Controllers\Controller;
use App\Models\SeoPageAudit;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class SeoAuditController extends Controller
{
    public function index(): Response
    {
        $last = SeoPageAudit::max('checked_at');
        $audits = $last ? SeoPageAudit::where('checked_at', $last)->orderByRaw('JSON_LENGTH(issues) DESC')->orderBy('page_path')->get() : collect();
        $titles = $audits->whereNotNull('title')->groupBy('title')->filter(fn ($g) => $g->count() > 1)->keys()->flip();

        return Inertia::render('seo/audit', [
            'checkedAt' => $last,
            'pages' => $audits->map(fn (SeoPageAudit $a) => $a->toArray() + [
                'duplicate_title' => $a->title && $titles->has($a->title),
            ]),
            'summary' => [
                'pages' => $audits->count(),
                'with_issues' => $audits->filter(fn ($a) => count($a->issues ?? []) > 0)->count(),
                'not_indexed' => $audits->filter(fn ($a) => $a->index_status && $a->index_status !== 'PASS')->count(),
                'slow' => $audits->filter(fn ($a) => $a->lcp_ms && $a->lcp_ms > 2500)->count(),
                'orphans' => $audits->where('internal_links_in', 0)->count(),
            ],
            'running' => Cache::has('seo.running.audit'),
        ]);
    }
}

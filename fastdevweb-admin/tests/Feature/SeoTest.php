<?php

namespace Tests\Feature;

use App\Mail\SeoWeeklyReport;
use App\Models\SeoKeyword;
use App\Models\SeoPageAudit;
use App\Models\SeoTask;
use App\Models\Setting;
use App\Services\Seo\GscImporter;
use App\Services\Seo\OpportunityEngine;
use App\Services\Seo\Paths;
use App\Services\Seo\SiteAuditor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class SeoTest extends TestCase
{
    use RefreshDatabase;

    private function fakeCredentials(): void
    {
        $key = openssl_pkey_new(['private_key_bits' => 2048]);
        openssl_pkey_export($key, $pem);
        Setting::put('gsc_credentials_json', json_encode(['type' => 'service_account', 'client_email' => 'seo@test.iam.gserviceaccount.com', 'private_key' => $pem, 'token_uri' => 'https://oauth2.googleapis.com/token']));
        Setting::put('gsc_property', 'sc-domain:fastdevweb.com');
    }

    /** Seeds Search Console rows: one per day for the last $days days */
    private function seedGsc(string $path, string $query, string $country, int $days, int $clicks, int $impressions, float $position, int $offset = 0): void
    {
        $end = today()->subDays(3 + $offset);
        for ($i = 0; $i < $days; $i++) {
            $date = $end->copy()->subDays($i)->toDateString();
            DB::table('gsc_page_daily')->upsert([[
                'stat_date' => $date, 'page_hash' => Paths::hash($path), 'page_path' => $path, 'country' => $country,
                'device' => 'MOBILE', 'clicks' => $clicks, 'impressions' => $impressions, 'position' => $position,
            ]], ['stat_date', 'page_hash', 'country', 'device'], ['clicks', 'impressions', 'position']);
            DB::table('gsc_query_daily')->insert([
                'stat_date' => $date, 'page_hash' => Paths::hash($path), 'query_hash' => Paths::queryHash($query),
                'page_path' => $path, 'query' => $query, 'country' => $country, 'clicks' => $clicks, 'impressions' => $impressions, 'position' => $position,
            ]);
        }
    }

    public function test_search_console_import_with_a_service_account(): void
    {
        $this->fakeCredentials();
        Http::fake([
            'oauth2.googleapis.com/*' => Http::response(['access_token' => 'tok', 'expires_in' => 3600]),
            'searchconsole.googleapis.com/*' => function ($request) {
                $dims = $request['dimensions'];
                $rows = $dims[2] === 'country'
                    ? [['keys' => ['2026-11-20', 'https://fastdevweb.com/blog/x/', 'mar', 'MOBILE'], 'clicks' => 3, 'impressions' => 40, 'ctr' => 0.075, 'position' => 9.5],
                        ['keys' => ['2026-11-20', 'https://fastdevweb.com/blog/x/#faq', 'mar', 'MOBILE'], 'clicks' => 1, 'impressions' => 10, 'ctr' => 0.1, 'position' => 7.5]]
                    : [['keys' => ['2026-11-20', 'https://fastdevweb.com/blog/x/', 'site web maroc', 'mar'], 'clicks' => 3, 'impressions' => 40, 'ctr' => 0.075, 'position' => 9.5]];

                return Http::response(['rows' => $rows]);
            },
        ]);

        $counts = app(GscImporter::class)->import(Carbon::parse('2026-11-20'), Carbon::parse('2026-11-20'));

        $this->assertSame(['pages' => 1, 'queries' => 1], $counts);
        $row = DB::table('gsc_page_daily')->first();
        $this->assertSame('/blog/x/', $row->page_path);
        $this->assertSame(4, (int) $row->clicks);           // the #faq fragment is added to the page
        $this->assertSame(50, (int) $row->impressions);
        $this->assertEquals(9.1, (float) $row->position);    // weighted by impressions
        Http::assertSent(fn ($r) => str_contains($r->url(), 'sites/sc-domain%3Afastdevweb.com/searchAnalytics/query'));
    }

    public function test_opportunity_engine_creates_tasks_and_does_not_duplicate_them(): void
    {
        Queue::fake();
        $post = $this->createPost('publish', 'site-web-restaurant-maroc');
        // Striking distance: position 11, 10 impressions a day
        $this->seedGsc('/blog/site-web-restaurant-maroc/', 'site web restaurant maroc', 'mar', 28, 0, 10, 11);
        // Low CTR: position 3, 100 impressions/day, 0 clicks
        $this->seedGsc('/tarifs/', 'prix site web maroc', 'mar', 28, 0, 100, 3);
        // Decay: 5 clicks/day the month before, then 1 per day
        $this->seedGsc('/blog/devis/', 'devis site web', 'fra', 28, 5, 20, 4, 28);
        $this->seedGsc('/blog/devis/', 'devis site web', 'fra', 28, 1, 20, 4);
        // Cannibalization: two pages share "agence web casablanca"
        $this->seedGsc('/services/web-development/', 'agence web casablanca', 'mar', 28, 0, 3, 14);
        $this->seedGsc('/about/', 'agence web casablanca', 'mar', 28, 0, 2, 18);

        $counts = app(OpportunityEngine::class)->run();

        $this->assertGreaterThanOrEqual(1, $counts['striking_distance']);
        $this->assertSame(1, $counts['low_ctr']);
        $this->assertSame(1, $counts['decay']);
        $this->assertSame(1, $counts['cannibalization']);

        $task = SeoTask::where('type', 'striking_distance')->where('query', 'site web restaurant maroc')->first();
        $this->assertSame($post->id, $task->post_id);
        $this->assertSame('MA', $task->market);
        $this->assertGreaterThan(0, $task->estimated_gain_clicks);

        // Second run: same tasks are refreshed, not duplicated
        $before = SeoTask::count();
        app(OpportunityEngine::class)->run();
        $this->assertSame($before, SeoTask::count());

        // A keyword in the plan is not reported as a content gap
        SeoKeyword::create(['keyword' => 'agence web casablanca', 'locale' => 'fr', 'market' => 'MA', 'intent' => 'local', 'priority' => 1, 'status' => 'planned']);
        $this->actingAs($this->admin())->get('/seo/tasks')->assertOk()->assertInertia(fn ($p) => $p->component('seo/tasks'));
        $this->get('/seo')->assertOk()->assertInertia(fn ($p) => $p->component('seo/index')->has('data.topQueries'));
        $this->get('/seo/keywords')->assertOk()->assertInertia(fn ($p) => $p->component('seo/keywords')->where('keywords.0.keyword', 'agence web casablanca'));
    }

    public function test_finished_task_is_measured_after_28_days(): void
    {
        $this->seedGsc('/blog/x/', 'q', 'mar', 60, 2, 20, 9);
        $task = SeoTask::create([
            'fingerprint' => sha1('t'), 'type' => 'low_ctr', 'title' => 'T', 'page_path' => '/blog/x/', 'market' => 'MA',
            'evidence' => [], 'recommendation' => 'R', 'priority_score' => 10, 'status' => 'open',
        ]);
        $this->actingAs($this->admin())->patch(route('seo.tasks.update', $task), ['status' => 'done'])->assertSessionHasNoErrors();
        $task->refresh();
        $this->assertSame('done', $task->status);
        $this->assertNotNull($task->baseline_clicks_28d);

        // 28 days later, with data for the period after the task
        $task->update(['done_at' => today()->subDays(40), 'baseline_clicks_28d' => 10]);
        $this->artisan('seo:measure')->assertSuccessful();
        $this->assertSame(56, $task->fresh()->result_clicks_28d);  // 28 days x 2 clicks
    }

    public function test_site_audit_detects_problems_and_orphans(): void
    {
        config(['fastdevweb.site_url' => 'https://fastdevweb.com']);
        $page = fn ($title, $links, $extra = '') => "<html><head><title>$title</title><meta name=\"description\" content=\"".str_repeat('a', 120)."\"><link rel=\"alternate\" hreflang=\"fr\" href=\"/\"></head><body><main><h1>H</h1>$extra $links ".str_repeat('mot ', 400).'</main></body></html>';
        Http::fake([
            'fastdevweb.com/sitemap.xml' => Http::response('<urlset><url><loc>https://fastdevweb.com/</loc></url><url><loc>https://fastdevweb.com/blog/seul/</loc></url><url><loc>https://fastdevweb.com/blog/b/</loc></url></urlset>'),
            'fastdevweb.com/blog/seul/' => Http::response($page('Seul', '<a href="/">Accueil</a>')),
            'fastdevweb.com/blog/b/' => Http::response($page('Accueil', '<a href="/">x</a><a href="/blog/disparu/">cassé</a>', '<h1>Deux</h1>')),
            'fastdevweb.com/blog/disparu/' => Http::response('', 404),
            'www.googleapis.com/pagespeedonline/*' => Http::response(['lighthouseResult' => ['categories' => ['performance' => ['score' => 0.62]], 'audits' => ['largest-contentful-paint' => ['numericValue' => 3900]]]]),
            'fastdevweb.com/' => Http::response($page('Accueil', '<a href="/blog/b/">b</a>')),
        ]);

        $result = app(SiteAuditor::class)->run();
        $this->assertSame(3, $result['pages']);

        $orphan = SeoPageAudit::where('page_path', '/blog/seul/')->first();
        $this->assertSame(0, $orphan->internal_links_in);
        $b = SeoPageAudit::where('page_path', '/blog/b/')->first();
        $this->assertContains('h1_multiple', $b->issues);
        $this->assertContains('broken_links', $b->issues);
        $this->assertSame(1, $b->broken_links);
        $home = SeoPageAudit::where('page_path', '/')->first();
        $this->assertSame(3900, $home->lcp_ms);
        $this->assertContains('slow_lcp', $home->issues);

        app(OpportunityEngine::class)->run();
        $technical = SeoTask::where('type', 'technical')->where('page_path', '/blog/b/')->first();
        $this->assertNotNull($technical);
        $this->assertContains('duplicate_title', $technical->evidence['issues']);   // same <title> as the home page
        $this->actingAs($this->admin())->get('/seo/audit')->assertOk()->assertInertia(fn ($p) => $p->where('summary.pages', 3));
    }

    public function test_ai_suggestions_through_the_claude_api(): void
    {
        Setting::put('anthropic_api_key', 'sk-ant-test');
        Http::fake(['api.anthropic.com/*' => Http::response(['content' => [['type' => 'text', 'text' => '{"titles": ["Création site web Maroc : guide 2026"]}']]])]);

        $this->actingAs($this->admin())->postJson(route('posts.suggest'), ['task' => 'titles', 'locale' => 'fr', 'keyword' => 'création site web maroc'])
            ->assertOk()->assertJson(['titles' => ['Création site web Maroc : guide 2026']]);
        Http::assertSent(fn ($r) => $r->hasHeader('x-api-key', 'sk-ant-test') && $r['model'] === 'claude-sonnet-5-5');
    }

    public function test_weekly_report_is_sent_to_admins(): void
    {
        Mail::fake();
        $admin = $this->admin();
        $this->seedGsc('/blog/x/', 'q', 'mar', 14, 2, 20, 9);
        $this->artisan('seo:weekly-report')->assertSuccessful();
        Mail::assertSent(SeoWeeklyReport::class, fn ($m) => $m->hasTo($admin->email));
    }
}

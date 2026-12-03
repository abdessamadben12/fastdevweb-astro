<?php

namespace Tests\Feature;

use App\Jobs\TriggerSiteBuild;
use App\Models\Deploy;
use App\Models\Media;
use App\Models\Setting;
use App\Services\Blog\SiteBuilder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_every_admin_page_renders(): void
    {
        $this->actingAs($this->admin());
        foreach (['/dashboard' => 'dashboard', '/media' => 'media/index', '/categories' => 'categories/index', '/redirects' => 'redirects/index',
            '/deploys' => 'deploys/index', '/users' => 'users/index', '/parametres' => 'parametres/index', '/seo' => 'seo/index',
            '/seo/tasks' => 'seo/tasks', '/seo/keywords' => 'seo/keywords', '/seo/audit' => 'seo/audit',
            '/settings/two-factor' => 'settings/two-factor', '/settings/profile' => 'settings/profile'] as $url => $component) {
            $this->get($url)->assertOk()->assertInertia(fn ($p) => $p->component($component));
        }
    }

    public function test_registration_is_disabled(): void
    {
        $this->get('/register')->assertNotFound();
    }

    public function test_media_upload_is_converted_to_webp(): void
    {
        Storage::fake('public');
        $this->actingAs($this->admin())->post(route('media.store'), ['files' => [UploadedFile::fake()->image('Photo Stand.jpg', 2400, 1200)]])
            ->assertSessionHasNoErrors();
        $media = Media::first();
        $this->assertStringEndsWith('.webp', $media->path);
        $this->assertSame(1600, $media->width);
        $this->assertSame(800, $media->height);
        Storage::disk('public')->assertExists($media->path);
    }

    public function test_settings_secrets_are_encrypted_and_never_sent_back(): void
    {
        $this->actingAs($this->admin())->put(route('site-settings.update'), ['github_repo' => 'me/site', 'github_token' => 'ghp_secret'])
            ->assertSessionHasNoErrors();
        $this->assertSame('ghp_secret', Setting::get('github_token'));
        $this->assertStringNotContainsString('ghp_secret', \DB::table('settings')->where('key', 'github_token')->value('value'));
        $this->get('/parametres')->assertInertia(fn ($p) => $p->where('values.github_token', null)->where('values.github_token_set', true));

        // Empty secret field keeps the stored value
        $this->put(route('site-settings.update'), ['github_repo' => 'me/site', 'github_token' => '']);
        $this->assertSame('ghp_secret', Setting::get('github_token'));
    }

    public function test_site_rebuild_dispatches_to_github_and_follows_the_run(): void
    {
        Setting::put('github_repo', 'me/site');
        Setting::put('github_token', 'ghp_x');
        Http::fake([
            'api.github.com/repos/me/site/dispatches' => Http::response(null, 204),
            'api.github.com/repos/me/site/actions/runs*' => Http::response(['workflow_runs' => [
                ['id' => 99, 'html_url' => 'https://github.com/me/site/actions/runs/99', 'status' => 'completed', 'conclusion' => 'success',
                    'created_at' => now()->addSecond()->toIso8601String(), 'updated_at' => now()->addMinutes(2)->toIso8601String()],
            ]]),
        ]);

        $deploy = SiteBuilder::request('Test');
        (new TriggerSiteBuild($deploy->id))->handle(app(SiteBuilder::class));
        $this->assertSame('running', $deploy->fresh()->status);
        Http::assertSent(fn ($r) => $r->url() === 'https://api.github.com/repos/me/site/dispatches' && $r['event_type'] === 'cms-publish');

        $this->artisan('deploys:sync')->assertSuccessful();
        $this->assertSame('success', $deploy->fresh()->status);
        $this->assertSame(99, $deploy->fresh()->github_run_id);
    }

    public function test_missing_github_token_marks_the_deploy_failed(): void
    {
        $deploy = Deploy::create(['reason' => 'x', 'status' => 'queued']);
        (new TriggerSiteBuild($deploy->id))->handle(app(SiteBuilder::class));
        $this->assertSame('failed', $deploy->fresh()->status);
    }
}

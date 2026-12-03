<?php

namespace Tests\Feature;

use App\Jobs\TriggerSiteBuild;
use App\Models\Deploy;
use App\Models\Post;
use App\Models\PostRevision;
use App\Models\Redirect;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class PostTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Queue::fake();
    }

    public function test_pages_of_the_blog_render(): void
    {
        $admin = $this->admin();
        $post = $this->createPost('publish', 'site-web-test', $admin);
        $this->actingAs($admin)->get('/posts')->assertOk()->assertInertia(fn ($p) => $p->component('posts/index')->has('posts.data', 1));
        $this->get('/posts/create')->assertOk()->assertInertia(fn ($p) => $p->component('posts/edit'));
        $this->get("/posts/{$post->id}/edit")->assertOk()->assertInertia(fn ($p) => $p->component('posts/edit')
            ->where('form.translations.fr.slug', 'site-web-test')
            ->where('form.faqs.fr.0.question', 'Combien ça coûte ?'));
        $this->get("/posts/{$post->id}/revisions")->assertOk();
    }

    public function test_draft_is_saved_without_rebuilding_the_site(): void
    {
        $post = $this->createPost('draft');

        $this->assertSame('draft', $post->status);
        $this->assertCount(2, $post->translations);
        $this->assertSame(['seo'], $post->serviceSlugs());
        $this->assertSame(0, Deploy::count());
        Queue::assertNothingPushed();
    }

    public function test_publishing_requires_both_languages(): void
    {
        $payload = $this->postPayload(['translations' => ['en' => ['title' => '', 'body' => '', 'excerpt' => '']]], 'publish');
        $this->actingAs($this->admin())->post(route('posts.store'), $payload)
            ->assertSessionHasErrors(['translations.en.title', 'translations.en.body', 'translations.en.excerpt']);
    }

    public function test_publishing_queues_one_debounced_rebuild(): void
    {
        $post = $this->createPost('publish');

        $this->assertTrue($post->isLive());
        $this->assertSame(1, Deploy::where('status', 'queued')->count());
        Queue::assertPushed(TriggerSiteBuild::class, 1);

        // A second save in the debounce window reuses the queued build
        $this->put(route('posts.update', $post), $this->postPayload(['translations' => ['fr' => ['title' => 'Nouveau titre']]], 'save'))
            ->assertSessionHasNoErrors();
        $this->assertSame(1, Deploy::count());
        $this->assertSame(1, PostRevision::count());
    }

    public function test_changing_the_slug_of_a_live_post_creates_301_redirects(): void
    {
        $post = $this->createPost('publish', 'ancien-slug');
        $payload = $this->postPayload([], 'save', 'nouveau-slug');

        $this->put(route('posts.update', $post), $payload)->assertSessionHasNoErrors();

        $this->assertDatabaseHas('redirects', ['from_path' => '/blog/ancien-slug/', 'to_path' => '/blog/nouveau-slug/']);
        $this->assertDatabaseHas('redirects', ['from_path' => '/en/blog/ancien-slug/', 'to_path' => '/en/blog/nouveau-slug/']);

        // Second change: the first redirect points straight to the newest URL (no chain)
        $this->put(route('posts.update', $post), $this->postPayload([], 'save', 'troisieme-slug'))->assertSessionHasNoErrors();
        $this->assertSame('/blog/troisieme-slug/', Redirect::where('from_path', '/blog/ancien-slug/')->value('to_path'));
    }

    public function test_slugs_are_unique_per_language(): void
    {
        $this->createPost('draft', 'meme-slug');
        $this->post(route('posts.store'), $this->postPayload([], 'draft', 'meme-slug'))
            ->assertSessionHasErrors(['translations.fr.slug', 'translations.en.slug']);
    }

    public function test_editors_cannot_publish_or_edit_live_posts(): void
    {
        $editor = User::factory()->create();
        $this->actingAs($editor)->post(route('posts.store'), $this->postPayload([], 'publish'))->assertForbidden();
        $this->actingAs($editor)->post(route('posts.store'), $this->postPayload([], 'draft'))->assertSessionHasNoErrors();

        $live = $this->createPost('publish', 'article-publie', $this->admin());
        $this->actingAs($editor)->put(route('posts.update', $live), $this->postPayload([], 'save', 'article-publie'))->assertForbidden();
        $this->actingAs($editor)->get('/parametres')->assertForbidden();
    }

    public function test_scheduled_posts_are_published_when_due(): void
    {
        $payload = $this->postPayload(['published_at' => now()->addHour()->format('Y-m-d\TH:i')], 'schedule');
        $this->actingAs($this->admin())->post(route('posts.store'), $payload)->assertSessionHasNoErrors();
        $post = Post::first();
        $this->assertSame('scheduled', $post->status);
        $this->assertFalse($post->isLive());

        $this->travel(2)->hours();
        $this->artisan('posts:publish-scheduled')->assertSuccessful();
        $this->assertTrue($post->fresh()->isLive());
        $this->assertSame(1, Deploy::count());
    }

    public function test_revision_can_be_restored(): void
    {
        $post = $this->createPost('draft');
        $this->put(route('posts.update', $post), $this->postPayload(['translations' => ['fr' => ['body' => 'Texte modifié']]], 'save'));
        $revision = PostRevision::first();

        $this->post(route('revisions.restore', $revision))->assertRedirect();
        $this->assertStringContainsString('## Partie 1', $post->translation('fr')->fresh()->body);
    }

    public function test_trash_and_restore(): void
    {
        $post = $this->createPost('publish');
        $this->delete(route('posts.destroy', $post))->assertRedirect(route('posts.index'));
        $this->assertSoftDeleted($post);
        $this->post(route('posts.restore', $post->id))->assertRedirect();
        $this->assertSame('draft', $post->fresh()->status);
    }

    public function test_link_suggestions(): void
    {
        $this->createPost('publish', 'guide-seo');
        $this->getJson('/posts/link-suggestions?locale=fr&q=site%20web%20seo')
            ->assertOk()
            ->assertJsonFragment(['path' => '/services/seo/', 'type' => 'service']);
    }
}

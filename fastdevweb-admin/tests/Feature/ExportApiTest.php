<?php

namespace Tests\Feature;

use App\Models\Redirect;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ExportApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_export_requires_a_token_with_the_export_ability(): void
    {
        $this->getJson('/api/v1/export')->assertUnauthorized();
        Sanctum::actingAs(User::factory()->create(), ['other']);
        $this->getJson('/api/v1/export')->assertForbidden();
    }

    public function test_export_contains_only_live_posts_with_all_languages(): void
    {
        Queue::fake();
        $live = $this->createPost('publish', 'article-en-ligne');
        $this->createPost('draft', 'brouillon');
        Redirect::point('/blog/vieux/', '/blog/article-en-ligne/');

        Sanctum::actingAs(User::factory()->create(), ['posts:export']);
        $json = $this->getJson('/api/v1/export')->assertOk()->json();

        $this->assertCount(1, $json['posts']);
        $post = $json['posts'][0];
        $this->assertSame($live->id, $post['id']);
        $this->assertSame('article-en-ligne', $post['translations']['fr']['slug']);
        $this->assertSame('Création site web Maroc', $post['translations']['fr']['seo_title']);
        $this->assertSame([['q' => 'Combien ça coûte ?', 'a' => 'Voir la page tarifs.']], $post['translations']['fr']['faq']);
        $this->assertSame(['seo'], $post['services']);
        $this->assertSame('FastDevWeb', $post['author']);
        $this->assertSame([['from' => '/blog/vieux/', 'to' => '/blog/article-en-ligne/', 'code' => 301]], $json['redirects']);
    }

    public function test_the_settings_page_creates_a_read_only_token(): void
    {
        $admin = $this->admin();
        $this->actingAs($admin)->post(route('site-settings.tokens.store'))->assertSessionHas('newToken');
        $token = session('newToken');
        auth()->forgetGuards();

        $this->withToken($token)->getJson('/api/v1/export')->assertOk()->assertJsonStructure(['generated_at', 'posts', 'redirects']);
    }
}

<?php

namespace Tests;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        // Two-factor authentication is tested on its own (TwoFactorTest)
        config(['fastdevweb.require_admin_2fa' => false]);
    }

    protected function admin(): User
    {
        return User::factory()->admin()->create();
    }

    /** Payload of the article editor */
    protected function postPayload(array $overrides = [], string $action = 'draft', string $slug = 'site-web-test'): array
    {
        return array_replace_recursive([
            'action' => $action,
            'published_at' => null,
            'category_id' => null,
            'cover_media_id' => null,
            'byline' => '',
            'is_featured' => false,
            'mark_updated' => false,
            'services' => ['seo'],
            'translations' => [
                'fr' => [
                    'title' => 'Création site web Maroc : le guide',
                    'slug' => $slug,
                    'seo_title' => 'Création site web Maroc',
                    'meta_description' => 'Tout savoir pour créer un site web au Maroc.',
                    'focus_keyword' => 'création site web maroc',
                    'excerpt' => 'Résumé français.',
                    'body' => "Intro.\n\n## Partie 1\n\nTexte avec un [lien](/services/seo).\n",
                    'read_time_minutes' => null,
                    'noindex' => false,
                ],
                'en' => [
                    'title' => 'Website creation in Morocco: the guide',
                    'slug' => $slug,
                    'seo_title' => '',
                    'meta_description' => '',
                    'focus_keyword' => '',
                    'excerpt' => 'English summary.',
                    'body' => "Intro.\n\n## Part 1\n\nText.\n",
                    'read_time_minutes' => null,
                    'noindex' => false,
                ],
            ],
            'faqs' => [
                'fr' => [['question' => 'Combien ça coûte ?', 'answer' => 'Voir la page tarifs.']],
                'en' => [],
            ],
        ], $overrides);
    }

    protected function createPost(string $action = 'publish', string $slug = 'site-web-test', ?User $user = null): Post
    {
        $user ??= User::where('role', 'admin')->first() ?? $this->admin();
        $this->actingAs($user)->post(route('posts.store'), $this->postPayload([], $action, $slug))->assertSessionHasNoErrors();

        return Post::latest('id')->first();
    }
}

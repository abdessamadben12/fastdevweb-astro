<?php

namespace App\Services\Blog;

use App\Models\Post;
use App\Models\Redirect;

/**
 * Content read by the site build (scripts/fetch-posts.mjs of the Astro project).
 * Only live articles with every language are exported, so FR/EN pages and hreflang stay consistent.
 */
class ExportBuilder
{
    public function build(): array
    {
        $locales = config('fastdevweb.locales');
        $posts = Post::live()
            ->with(['translations', 'faqs', 'category.translations', 'cover'])
            ->orderByDesc('is_featured')->orderByDesc('published_at')->orderBy('id')
            ->get()
            ->filter(fn (Post $p) => collect($locales)->every(fn ($l) => $p->translation($l)));

        return [
            'generated_at' => now()->toIso8601String(),
            'site_url' => config('fastdevweb.site_url'),
            'media_base' => rtrim(config('app.url'), '/'),
            'locales' => $locales,
            'posts' => $posts->map(fn (Post $post) => $this->post($post, $locales))->values()->all(),
            'redirects' => Redirect::orderBy('from_path')->get()
                ->map(fn (Redirect $r) => ['from' => $r->from_path, 'to' => $r->to_path, 'code' => $r->status_code])->all(),
        ];
    }

    private function post(Post $post, array $locales): array
    {
        $translations = [];
        foreach ($locales as $locale) {
            $t = $post->translation($locale);
            $translations[$locale] = [
                'slug' => $t->slug,
                'title' => $t->title,
                'seo_title' => $t->seo_title,
                'meta_description' => $t->meta_description,
                'excerpt' => $t->excerpt,
                'category' => $post->category?->name($locale),
                'body_md' => $t->body,
                'read_time' => $t->read_time_minutes,
                'noindex' => $t->noindex,
                'updated_at' => $t->content_updated_at?->toDateString(),
                'faq' => $post->faqs->where('locale', $locale)->values()
                    ->map(fn ($f) => ['q' => $f->question, 'a' => $f->answer])->all(),
            ];
        }

        return [
            'id' => $post->id,
            'published_at' => $post->published_at->toDateString(),
            'updated_at' => collect($translations)->pluck('updated_at')->filter()->max(),
            'featured' => $post->is_featured,
            'author' => $post->byline ?: config('fastdevweb.default_byline'),
            'cover' => $post->cover ? [
                'url' => $post->cover->absoluteUrl(),
                'file' => basename($post->cover->path),
                'width' => $post->cover->width,
                'height' => $post->cover->height,
                'alt' => collect($locales)->mapWithKeys(fn ($l) => [$l => $post->cover->alt($l)])->all(),
            ] : null,
            'services' => $post->serviceSlugs(),
            'translations' => $translations,
        ];
    }
}

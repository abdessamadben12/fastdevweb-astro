<?php

namespace App\Services\Blog;

use App\Models\ActivityLog;
use App\Models\Post;
use App\Models\PostFaq;
use App\Models\PostRevision;
use App\Models\PostTranslation;
use App\Models\Redirect;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Saves an article with its translations, FAQ and services, keeps the history,
 * creates the 301 redirects when a published URL changes and asks for a rebuild of the site.
 */
class PostService
{
    /** Revisions kept per article and language */
    public const MAX_REVISIONS = 30;

    /**
     * @param  array  $data  validated data of PostRequest
     * @param  string  $action  draft | save | publish | schedule
     */
    public function save(Post $post, array $data, User $user, string $action): Post
    {
        $wasLive = $post->exists && $post->isLive();
        $oldPaths = $post->exists ? $post->publicPaths() : [];
        $isNew = ! $post->exists;

        DB::transaction(function () use ($post, $data, $user, $action) {
            $post->fill([
                'category_id' => $data['category_id'] ?? null,
                'cover_media_id' => $data['cover_media_id'] ?? null,
                'byline' => $data['byline'] ?? null,
                'is_featured' => (bool) ($data['is_featured'] ?? false),
            ]);
            if (! $post->exists) {
                $post->author_id = $user->id;
                $post->status = 'draft';
            }

            $publishedAt = ! empty($data['published_at']) ? Carbon::parse($data['published_at']) : null;
            match ($action) {
                'draft' => $post->forceFill(['status' => 'draft', 'published_at' => $publishedAt]),
                'publish' => $post->forceFill(['status' => 'published', 'published_at' => ($publishedAt && $publishedAt->isPast()) ? $publishedAt : ($post->published_at && $post->status === 'published' ? $post->published_at : now())]),
                'schedule' => $post->forceFill(['status' => 'scheduled', 'published_at' => $publishedAt]),
                default => $publishedAt ? $post->forceFill(['published_at' => $publishedAt]) : null,
            };
            $post->save();

            // Only one featured article on /blog
            if ($post->is_featured) {
                Post::whereKeyNot($post->id)->where('is_featured', true)->update(['is_featured' => false]);
            }

            $this->saveTranslations($post, $data['translations'] ?? [], $user, (bool) ($data['mark_updated'] ?? false));
            $this->saveFaqs($post, $data['faqs'] ?? []);
            $post->syncServices($data['services'] ?? []);
        });

        $post->unsetRelation('translations');
        $post->load('translations');
        $isLive = $post->isLive();

        // A published URL changed: 301 from the old one, so Google and links keep working
        if ($wasLive) {
            foreach ($oldPaths as $locale => $oldPath) {
                $newPath = $post->publicPaths()[$locale] ?? null;
                if ($newPath && $newPath !== $oldPath) {
                    Redirect::point($oldPath, $newPath);
                }
            }
        }

        $label = $post->translation('fr')?->slug ?? 'article '.$post->id;
        ActivityLog::record($isNew ? 'post.created' : ($action === 'publish' && ! $wasLive ? 'post.published' : 'post.updated'), $post, $post->adminTitle());

        if ($wasLive || $isLive) {
            SiteBuilder::request(($isLive && ! $wasLive ? 'Publication : ' : 'Mise à jour : ').$label, $user);
        }

        return $post;
    }

    private function saveTranslations(Post $post, array $translations, User $user, bool $markUpdated): void
    {
        foreach (config('fastdevweb.locales') as $locale) {
            $input = $translations[$locale] ?? null;
            $existing = $post->translations()->where('locale', $locale)->first();
            $empty = ! $input || (trim($input['title'] ?? '') === '' && trim($input['body'] ?? '') === '');

            if ($empty) {
                $existing?->delete();

                continue;
            }

            $body = str_replace("\r\n", "\n", $input['body'] ?? '');
            $values = [
                'slug' => $input['slug'],
                'title' => trim($input['title']),
                'seo_title' => $input['seo_title'] ?? null,
                'meta_description' => $input['meta_description'] ?? null,
                'focus_keyword' => $input['focus_keyword'] ?? null,
                'excerpt' => $input['excerpt'] ?? '',
                'body' => $body,
                'read_time_minutes' => $input['read_time_minutes'] ?? PostTranslation::estimateReadTime($body),
                'noindex' => (bool) ($input['noindex'] ?? false),
            ];

            $changed = ! $existing || $existing->title !== $values['title'] || $existing->body !== $values['body'];
            if ($markUpdated && $existing && $changed) {
                $values['content_updated_at'] = now();
            }

            if ($existing) {
                // History: the version before this save
                if ($changed) {
                    PostRevision::create([
                        'post_id' => $post->id, 'locale' => $locale, 'user_id' => $user->id,
                        'title' => $existing->title, 'body' => $existing->body,
                    ]);
                    $this->pruneRevisions($post, $locale);
                }
                $existing->update($values);
            } else {
                $post->translations()->create(['locale' => $locale] + $values);
            }
        }
    }

    private function pruneRevisions(Post $post, string $locale): void
    {
        $keep = PostRevision::where('post_id', $post->id)->where('locale', $locale)
            ->orderByDesc('created_at')->orderByDesc('id')->limit(self::MAX_REVISIONS)->pluck('id');
        PostRevision::where('post_id', $post->id)->where('locale', $locale)->whereNotIn('id', $keep)->delete();
    }

    private function saveFaqs(Post $post, array $faqs): void
    {
        PostFaq::where('post_id', $post->id)->delete();
        foreach (config('fastdevweb.locales') as $locale) {
            foreach (array_values($faqs[$locale] ?? []) as $i => $faq) {
                if (trim($faq['question'] ?? '') === '' || trim($faq['answer'] ?? '') === '') {
                    continue;
                }
                PostFaq::create([
                    'post_id' => $post->id, 'locale' => $locale, 'position' => $i,
                    'question' => trim($faq['question']), 'answer' => trim($faq['answer']),
                ]);
            }
        }
    }

    public function unpublish(Post $post, User $user): void
    {
        $wasLive = $post->isLive();
        $post->update(['status' => 'draft']);
        ActivityLog::record('post.unpublished', $post, $post->adminTitle());
        if ($wasLive) {
            SiteBuilder::request('Dépublication : '.($post->translation('fr')?->slug ?? $post->id), $user);
        }
    }

    public function trash(Post $post, User $user): void
    {
        $wasLive = $post->isLive();
        $post->delete();
        ActivityLog::record('post.deleted', $post, $post->adminTitle());
        if ($wasLive) {
            SiteBuilder::request('Suppression : '.($post->translation('fr')?->slug ?? $post->id), $user);
        }
    }

    public function restoreRevision(PostRevision $revision, User $user): void
    {
        $post = $revision->post;
        $translation = $post->translation($revision->locale);
        if (! $translation) {
            return;
        }
        PostRevision::create([
            'post_id' => $post->id, 'locale' => $revision->locale, 'user_id' => $user->id,
            'title' => $translation->title, 'body' => $translation->body,
        ]);
        $translation->update(['title' => $revision->title, 'body' => $revision->body]);
        ActivityLog::record('post.revision_restored', $post, $post->adminTitle());
        if ($post->isLive()) {
            SiteBuilder::request('Restauration : '.($post->translation('fr')?->slug ?? $post->id), $user);
        }
    }

    /** Publishes the scheduled articles whose date is reached (every minute) */
    public function publishDue(): int
    {
        $due = Post::with('translations')->where('status', 'scheduled')->where('published_at', '<=', now())->get();
        foreach ($due as $post) {
            $post->update(['status' => 'published']);
            ActivityLog::record('post.published', $post, 'Publication planifiée : '.$post->adminTitle());
            SiteBuilder::request('Publication planifiée : '.($post->translation('fr')?->slug ?? $post->id), User::find($post->author_id));
        }

        return $due->count();
    }
}

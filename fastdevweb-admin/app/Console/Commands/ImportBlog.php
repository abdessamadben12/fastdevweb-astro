<?php

namespace App\Console\Commands;

use App\Models\Category;
use App\Models\CategoryTranslation;
use App\Models\Post;
use App\Models\PostFaq;
use App\Models\PostTranslation;
use App\Services\Blog\MediaStore;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Imports the articles that were written in the Astro code (src/data/posts*.ts),
 * exported once to JSON by scripts/export-posts-for-cms.mjs. URLs are kept as they are.
 */
class ImportBlog extends Command
{
    protected $signature = 'blog:import {file=database/seed-data/posts-export.json}
        {--covers=database/seed-data/covers : Folder of the cover images}
        {--force : Overwrite articles that already exist (same French slug)}';

    protected $description = 'Imports the existing articles (FR + EN, FAQ, services, categories, covers)';

    private array $categories = [];

    private array $covers = [];

    public function handle(MediaStore $media): int
    {
        $path = base_path($this->argument('file'));
        $data = json_decode((string) @file_get_contents($path), true);
        if (! is_array($data) || ! isset($data['posts'])) {
            $this->error("Fichier illisible : $path");

            return self::FAILURE;
        }

        $created = $updated = $skipped = 0;
        foreach ($data['posts'] as $index => $entry) {
            $existing = PostTranslation::where('locale', 'fr')->where('slug', $entry['slug'])->first()?->post;
            if ($existing && ! $this->option('force')) {
                $skipped++;

                continue;
            }

            DB::transaction(function () use ($entry, $index, $existing, $media) {
                $post = $existing ?? new Post;
                $date = Carbon::parse($entry['date'])->setTime(8, 0);
                $post->fill([
                    'category_id' => $this->category($entry['fr']['category'] ?? null, $entry['en']['category'] ?? null),
                    'cover_media_id' => $this->cover($entry['img'] ?? null, $media),
                    'byline' => $entry['author'] ?? null,
                    'is_featured' => $index === 0,
                ]);
                $post->forceFill(['status' => 'published', 'published_at' => $date])->save();

                foreach (config('fastdevweb.locales') as $locale) {
                    $t = $entry[$locale] ?? null;
                    if (! $t) {
                        continue;
                    }
                    $body = self::blocksToMarkdown($t['content'] ?? []);
                    PostTranslation::updateOrCreate(['post_id' => $post->id, 'locale' => $locale], [
                        'slug' => $entry['slug'],
                        'title' => $t['title'],
                        'seo_title' => isset($t['seoTitle']) ? mb_substr($t['seoTitle'], 0, 70) : null,
                        'meta_description' => null,   // the site keeps using the excerpt, as before
                        'excerpt' => mb_substr($t['excerpt'], 0, 400),
                        'body' => $body,
                        'read_time_minutes' => max(1, (int) ($entry['readTime'] ?? PostTranslation::estimateReadTime($body))),
                        'noindex' => false,
                        'content_updated_at' => ! empty($entry['updated']) ? Carbon::parse($entry['updated'])->setTime(8, 0) : null,
                    ]);
                    PostFaq::where('post_id', $post->id)->where('locale', $locale)->delete();
                    foreach (array_values($t['faq'] ?? []) as $i => $faq) {
                        PostFaq::create(['post_id' => $post->id, 'locale' => $locale, 'position' => $i, 'question' => $faq['q'], 'answer' => $faq['a']]);
                    }
                }
                $post->syncServices($entry['services'] ?? []);
            });
            $existing ? $updated++ : $created++;
        }

        // Only the first article stays featured
        $this->info("Import terminé : $created créé(s), $updated mis à jour, $skipped ignoré(s) (déjà présents).");

        return self::SUCCESS;
    }

    /**
     * Blocks of the old Astro format -> Markdown.
     * "## " / "### " / "- " / paragraphs; consecutive list items stay in one list.
     */
    public static function blocksToMarkdown(array $blocks): string
    {
        $out = '';
        $previousWasItem = false;
        foreach ($blocks as $block) {
            $isItem = str_starts_with($block, '- ');
            if ($out !== '') {
                $out .= ($isItem && $previousWasItem) ? "\n" : "\n\n";
            }
            $out .= $block;
            $previousWasItem = $isItem;
        }

        return $out."\n";
    }

    private function category(?string $fr, ?string $en): ?int
    {
        if (! $fr) {
            return null;
        }
        $key = $fr.'|'.$en;
        if (isset($this->categories[$key])) {
            return $this->categories[$key];
        }
        $existing = CategoryTranslation::where('locale', 'fr')->where('name', $fr)->first();
        if ($existing) {
            return $this->categories[$key] = $existing->category_id;
        }
        $category = Category::create(['position' => Category::count()]);
        foreach (['fr' => $fr, 'en' => $en ?: $fr] as $locale => $name) {
            $slug = Str::slug($name);
            if (CategoryTranslation::where('locale', $locale)->where('slug', $slug)->exists()) {
                $slug .= '-'.$category->id;
            }
            CategoryTranslation::create(['category_id' => $category->id, 'locale' => $locale, 'name' => $name, 'slug' => $slug]);
        }

        return $this->categories[$key] = $category->id;
    }

    private function cover(?string $file, MediaStore $media): ?int
    {
        if (! $file) {
            return null;
        }
        if (isset($this->covers[$file])) {
            return $this->covers[$file];
        }
        $source = base_path(rtrim($this->option('covers'), '/').'/'.$file);
        if (! is_file($source)) {
            $this->warn("Image introuvable : $source");

            return null;
        }

        return $this->covers[$file] = $media->storeFromPath($source)->id;
    }
}

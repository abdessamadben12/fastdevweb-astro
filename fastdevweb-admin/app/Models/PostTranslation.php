<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PostTranslation extends Model
{
    protected $fillable = ['post_id', 'locale', 'slug', 'title', 'seo_title', 'meta_description', 'focus_keyword',
        'excerpt', 'body', 'read_time_minutes', 'noindex', 'content_updated_at'];

    protected function casts(): array
    {
        return [
            'noindex' => 'boolean',
            'content_updated_at' => 'datetime',
        ];
    }

    public function post(): BelongsTo
    {
        return $this->belongsTo(Post::class);
    }

    public static function pathFor(string $locale, string $slug): string
    {
        $pattern = config("fastdevweb.post_paths.$locale") ?? "/$locale/blog/{slug}/";

        return str_replace('{slug}', $slug, $pattern);
    }

    public function publicPath(): string
    {
        return self::pathFor($this->locale, $this->slug);
    }

    public function publicUrl(): string
    {
        return config('fastdevweb.site_url').$this->publicPath();
    }

    public static function estimateReadTime(string $markdown): int
    {
        $words = str_word_count(strip_tags(preg_replace('/[#*_>\[\]()`-]/', ' ', $markdown)), 0, 'àâäçéèêëîïôöùûüÿœæÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸŒÆ\'’');

        return max(1, (int) ceil($words / 200));
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;

class Post extends Model
{
    use SoftDeletes;

    public const STATUSES = ['draft', 'scheduled', 'published', 'archived'];

    protected $fillable = ['status', 'published_at', 'category_id', 'author_id', 'cover_media_id', 'byline', 'is_featured'];

    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'is_featured' => 'boolean',
        ];
    }

    public function translations(): HasMany
    {
        return $this->hasMany(PostTranslation::class);
    }

    public function faqs(): HasMany
    {
        return $this->hasMany(PostFaq::class)->orderBy('position');
    }

    public function revisions(): HasMany
    {
        return $this->hasMany(PostRevision::class)->latest('created_at');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function cover(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'cover_media_id');
    }

    /** Service slugs linked to the article (post_services) */
    public function serviceSlugs(): array
    {
        return DB::table('post_services')->where('post_id', $this->id)->orderBy('service_slug')->pluck('service_slug')->all();
    }

    public function syncServices(array $slugs): void
    {
        DB::table('post_services')->where('post_id', $this->id)->delete();
        $rows = collect($slugs)->unique()->filter(fn ($s) => array_key_exists($s, config('fastdevweb.services')))
            ->map(fn ($s) => ['post_id' => $this->id, 'service_slug' => $s])->values()->all();
        if ($rows) {
            DB::table('post_services')->insert($rows);
        }
    }

    public function translation(string $locale): ?PostTranslation
    {
        $translations = $this->relationLoaded('translations') ? $this->translations : $this->translations()->get();

        return $translations->firstWhere('locale', $locale);
    }

    /** Title shown in the admin lists: French first */
    public function adminTitle(): string
    {
        return $this->translation('fr')?->title ?? $this->translation('en')?->title ?? '(sans titre)';
    }

    /** Public paths of the article, per language: ['fr' => '/blog/slug/', 'en' => '/en/blog/slug/'] */
    public function publicPaths(): array
    {
        $paths = [];
        foreach (config('fastdevweb.locales') as $locale) {
            if ($t = $this->translation($locale)) {
                $paths[$locale] = $t->publicPath();
            }
        }

        return $paths;
    }

    /** Visible on the site: published, date reached, not in the trash */
    public function scopeLive(Builder $query): Builder
    {
        return $query->where('status', 'published')->where('published_at', '<=', now());
    }

    public function isLive(): bool
    {
        return $this->status === 'published' && $this->published_at !== null
            && $this->published_at->lte(now()) && ! $this->trashed();
    }
}

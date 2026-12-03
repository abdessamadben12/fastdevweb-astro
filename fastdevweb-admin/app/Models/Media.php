<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class Media extends Model
{
    protected $table = 'media';

    protected $fillable = ['path', 'original_name', 'mime_type', 'size_bytes', 'width', 'height', 'alt_fr', 'alt_en', 'uploaded_by'];

    protected $appends = ['url'];

    public function getUrlAttribute(): string
    {
        return Storage::disk(config('fastdevweb.media.disk'))->url($this->path);
    }

    /** Absolute URL, used by the export API (the site build downloads the file) */
    public function absoluteUrl(): string
    {
        $url = $this->url;

        return str_starts_with($url, 'http') ? $url : rtrim(config('app.url'), '/').'/'.ltrim($url, '/');
    }

    public function alt(string $locale): ?string
    {
        return $locale === 'en' ? ($this->alt_en ?: $this->alt_fr) : ($this->alt_fr ?: $this->alt_en);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SeoKeyword extends Model
{
    public const INTENTS = ['informational', 'commercial', 'transactional', 'local'];

    public const STATUSES = ['idea', 'planned', 'in_progress', 'published'];

    protected $fillable = ['keyword', 'locale', 'market', 'intent', 'target_post_id', 'target_path', 'priority', 'status', 'notes'];

    public function targetPost(): BelongsTo
    {
        return $this->belongsTo(Post::class, 'target_post_id');
    }

    /** Path of the page that must rank for this keyword */
    public function targetPathResolved(): ?string
    {
        if ($this->target_path) {
            return $this->target_path;
        }
        $t = $this->targetPost?->translation($this->locale);

        return $t?->publicPath();
    }
}

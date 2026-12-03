<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SeoTask extends Model
{
    public const TYPES = [
        'striking_distance' => 'Presque en 1re page',
        'low_ctr' => 'CTR trop faible',
        'decay' => 'Contenu en baisse',
        'cannibalization' => 'Cannibalisation',
        'content_gap' => 'Sujet manquant',
        'not_indexed' => 'Page non indexée',
        'technical' => 'Problème technique',
        'internal_links' => 'Maillage interne',
    ];

    public const STATUSES = ['open', 'in_progress', 'done', 'dismissed'];

    protected $fillable = ['fingerprint', 'type', 'title', 'post_id', 'page_path', 'query', 'market', 'evidence',
        'recommendation', 'priority_score', 'estimated_gain_clicks', 'status', 'assigned_to', 'last_seen_at',
        'done_at', 'baseline_clicks_28d', 'result_clicks_28d', 'measured_at'];

    protected function casts(): array
    {
        return [
            'evidence' => 'array',
            'last_seen_at' => 'datetime',
            'done_at' => 'datetime',
            'measured_at' => 'datetime',
        ];
    }

    public function post(): BelongsTo
    {
        return $this->belongsTo(Post::class);
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public static function fingerprintFor(string $type, ?string $page, ?string $query, ?string $market): string
    {
        return sha1(implode('|', [$type, $page ?? '', mb_strtolower($query ?? ''), $market ?? '']));
    }
}

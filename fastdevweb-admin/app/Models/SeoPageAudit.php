<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SeoPageAudit extends Model
{
    public $timestamps = false;

    protected $fillable = ['page_path', 'checked_at', 'http_status', 'index_status', 'title', 'title_length',
        'meta_description_length', 'h1_count', 'word_count', 'internal_links_out', 'internal_links_in',
        'broken_links', 'lcp_ms', 'inp_ms', 'cls', 'performance_score', 'issues'];

    protected function casts(): array
    {
        return [
            'checked_at' => 'datetime',
            'issues' => 'array',
            'cls' => 'float',
        ];
    }
}

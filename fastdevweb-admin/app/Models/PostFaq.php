<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PostFaq extends Model
{
    public $timestamps = false;

    protected $fillable = ['post_id', 'locale', 'question', 'answer', 'position'];
}

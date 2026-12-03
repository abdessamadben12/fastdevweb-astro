<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
| Blog content: an article (posts) has one translation per language (post_translations).
| Language codes are CHAR(2) validated by the application ('fr', 'en', later 'ar'),
| so adding a language needs no migration.
*/
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('path');                       // media/2026/12/site-artisan.webp
            $table->string('original_name');
            $table->string('mime_type', 80);
            $table->unsignedInteger('size_bytes');
            $table->unsignedSmallInteger('width')->nullable();
            $table->unsignedSmallInteger('height')->nullable();
            $table->string('alt_fr', 200)->nullable();
            $table->string('alt_en', 200)->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('category_translations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->char('locale', 2);
            $table->string('name', 80);
            $table->string('slug', 100);
            $table->unique(['category_id', 'locale'], 'uq_category_locale');
            $table->unique(['locale', 'slug'], 'uq_category_slug');
        });

        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->enum('status', ['draft', 'scheduled', 'published', 'archived'])->default('draft');
            $table->dateTime('published_at')->nullable();   // shown date + scheduling
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('author_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('cover_media_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('byline', 120)->nullable();       // author shown on the site ("FastDevWeb")
            $table->boolean('is_featured')->default(false);  // featured on /blog
            $table->timestamps();
            $table->softDeletes();                           // trash
            $table->index(['status', 'published_at'], 'idx_posts_status_date');
        });

        Schema::create('post_translations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('post_id')->constrained()->cascadeOnDelete();
            $table->char('locale', 2);
            $table->string('slug', 160);
            $table->string('title', 200);                    // H1
            $table->string('seo_title', 70)->nullable();     // <title>, 60 characters advised
            $table->string('meta_description', 300)->nullable(); // 155 advised; empty = excerpt
            $table->string('focus_keyword', 190)->nullable();
            $table->string('excerpt', 400);
            $table->mediumText('body');                      // Markdown
            $table->unsignedTinyInteger('read_time_minutes')->default(5);
            $table->boolean('noindex')->default(false);
            $table->dateTime('content_updated_at')->nullable(); // "Mis à jour le" (dateModified)
            $table->timestamps();
            $table->unique(['post_id', 'locale'], 'uq_post_locale');
            $table->unique(['locale', 'slug'], 'uq_locale_slug');
            $table->fullText(['title', 'body'], 'ft_post_search');
        });

        Schema::create('post_faqs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('post_id')->constrained()->cascadeOnDelete();
            $table->char('locale', 2);
            $table->string('question', 300);
            $table->text('answer');
            $table->unsignedSmallInteger('position')->default(0);
            $table->index(['post_id', 'locale', 'position'], 'idx_faq_post');
        });

        Schema::create('post_services', function (Blueprint $table) {
            $table->foreignId('post_id')->constrained()->cascadeOnDelete();
            $table->string('service_slug', 60);
            $table->primary(['post_id', 'service_slug']);
        });

        Schema::create('post_revisions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('post_id')->constrained()->cascadeOnDelete();
            $table->char('locale', 2);
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title', 200);
            $table->mediumText('body');
            $table->timestamp('created_at')->nullable();
            $table->index(['post_id', 'locale', 'created_at'], 'idx_rev_post');
        });

        Schema::create('redirects', function (Blueprint $table) {
            $table->id();
            $table->string('from_path')->unique();           // /blog/ancien-slug/
            $table->string('to_path');                       // /blog/nouveau-slug/
            $table->unsignedSmallInteger('status_code')->default(301);
            $table->timestamps();
        });

        Schema::create('deploys', function (Blueprint $table) {
            $table->id();
            $table->foreignId('triggered_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('reason', 200);
            $table->enum('status', ['queued', 'running', 'success', 'failed'])->default('queued');
            $table->unsignedBigInteger('github_run_id')->nullable();
            $table->string('github_run_url')->nullable();
            $table->string('error', 500)->nullable();
            $table->dateTime('dispatched_at')->nullable();
            $table->dateTime('started_at')->nullable();
            $table->dateTime('finished_at')->nullable();
            $table->timestamps();
        });

        Schema::create('activity_log', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action', 60);                    // post.created, post.published, seo_task.done…
            $table->string('subject_type', 60);
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->string('description')->nullable();
            $table->string('ip', 45)->nullable();
            $table->timestamp('created_at')->nullable();
            $table->index(['subject_type', 'subject_id'], 'idx_activity_subject');
        });

        // Keys entered in the admin (GitHub token, Search Console key, API keys), encrypted
        Schema::create('settings', function (Blueprint $table) {
            $table->string('key', 80)->primary();
            $table->text('value')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['settings', 'activity_log', 'deploys', 'redirects', 'post_revisions', 'post_services',
            'post_faqs', 'post_translations', 'posts', 'category_translations', 'categories', 'media'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
| SEO module: Search Console data, keyword plan, weekly tasks, technical audit.
| page_hash / query_hash = MD5 (16 bytes) of the path / query, computed by the app,
| so long URLs and queries can be part of short primary keys.
*/
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seo_keywords', function (Blueprint $table) {
            $table->id();
            $table->string('keyword', 190);
            $table->char('locale', 2);                        // fr, en
            $table->char('market', 2);                        // MA, FR
            $table->enum('intent', ['informational', 'commercial', 'transactional', 'local']);
            $table->foreignId('target_post_id')->nullable()->constrained('posts')->nullOnDelete();
            $table->string('target_path')->nullable();        // or a page outside the blog: /tarifs/
            $table->unsignedTinyInteger('priority')->default(3); // 1 = high
            $table->enum('status', ['idea', 'planned', 'in_progress', 'published'])->default('idea');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->unique(['keyword', 'locale', 'market'], 'uq_keyword');
        });

        // Totals per page (dashboards)
        Schema::create('gsc_page_daily', function (Blueprint $table) {
            $table->date('stat_date');
            $table->binary('page_hash', 16, fixed: true);
            $table->string('page_path', 500);
            $table->char('country', 3);
            $table->enum('device', ['DESKTOP', 'MOBILE', 'TABLET']);
            $table->unsignedInteger('clicks');
            $table->unsignedInteger('impressions');
            $table->decimal('position', 6, 2);
            $table->primary(['stat_date', 'page_hash', 'country', 'device']);
            $table->index(['page_hash', 'stat_date'], 'idx_gpd_page');
        });

        // Page x query detail (tasks)
        Schema::create('gsc_query_daily', function (Blueprint $table) {
            $table->date('stat_date');
            $table->binary('page_hash', 16, fixed: true);
            $table->binary('query_hash', 16, fixed: true);
            $table->string('page_path', 500);
            $table->string('query', 500);
            $table->char('country', 3);
            $table->unsignedInteger('clicks');
            $table->unsignedInteger('impressions');
            $table->decimal('position', 6, 2);
            $table->primary(['stat_date', 'page_hash', 'query_hash', 'country']);
            $table->index(['query_hash', 'stat_date'], 'idx_gqd_query');
            $table->index(['page_hash', 'stat_date'], 'idx_gqd_page');
        });

        Schema::create('seo_tasks', function (Blueprint $table) {
            $table->id();
            $table->char('fingerprint', 40)->unique();        // SHA1(type+page+query+market): no duplicate each week
            $table->enum('type', ['striking_distance', 'low_ctr', 'decay', 'cannibalization',
                'content_gap', 'not_indexed', 'technical', 'internal_links']);
            $table->string('title');
            $table->foreignId('post_id')->nullable()->constrained()->nullOnDelete();
            $table->string('page_path', 500)->nullable();
            $table->string('query', 500)->nullable();
            $table->char('market', 2)->nullable();
            $table->json('evidence');                         // figures behind the task
            $table->text('recommendation');
            $table->unsignedInteger('priority_score');
            $table->unsignedInteger('estimated_gain_clicks')->nullable(); // clicks / month
            $table->enum('status', ['open', 'in_progress', 'done', 'dismissed'])->default('open');
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('last_seen_at')->nullable();     // last week the problem was detected
            $table->dateTime('done_at')->nullable();
            $table->unsignedInteger('baseline_clicks_28d')->nullable();
            $table->unsignedInteger('result_clicks_28d')->nullable();
            $table->dateTime('measured_at')->nullable();
            $table->timestamps();
            $table->index(['status', 'priority_score'], 'idx_tasks_status');
        });

        Schema::create('seo_page_audits', function (Blueprint $table) {
            $table->id();
            $table->string('page_path', 500);
            $table->dateTime('checked_at');
            $table->unsignedSmallInteger('http_status');
            $table->string('index_status', 80)->nullable();   // URL Inspection verdict
            $table->string('title')->nullable();
            $table->unsignedSmallInteger('title_length')->nullable();
            $table->unsignedSmallInteger('meta_description_length')->nullable();
            $table->unsignedTinyInteger('h1_count')->nullable();
            $table->unsignedInteger('word_count')->nullable();
            $table->unsignedSmallInteger('internal_links_out')->nullable();
            $table->unsignedSmallInteger('internal_links_in')->nullable();
            $table->unsignedSmallInteger('broken_links')->nullable();
            $table->unsignedInteger('lcp_ms')->nullable();    // PageSpeed Insights
            $table->unsignedInteger('inp_ms')->nullable();
            $table->decimal('cls', 5, 3)->nullable();
            $table->unsignedTinyInteger('performance_score')->nullable();
            $table->json('issues')->nullable();
            $table->index(['page_path', 'checked_at'], 'idx_audit_page');
        });
    }

    public function down(): void
    {
        foreach (['seo_page_audits', 'seo_tasks', 'gsc_query_daily', 'gsc_page_daily', 'seo_keywords'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};

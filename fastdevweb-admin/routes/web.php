<?php

use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\DeployController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\PostController;
use App\Http\Controllers\Admin\RedirectController;
use App\Http\Controllers\Admin\RevisionController;
use App\Http\Controllers\Admin\SiteSettingsController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Seo\SeoAuditController;
use App\Http\Controllers\Seo\SeoDashboardController;
use App\Http\Controllers\Seo\SeoKeywordController;
use App\Http\Controllers\Seo\SeoTaskController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/dashboard')->name('home');

Route::middleware(['auth', 'two-factor.admins'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    // Blog
    Route::get('posts/link-suggestions', [PostController::class, 'linkSuggestions'])->name('posts.link-suggestions');
    Route::post('posts/suggest', [PostController::class, 'suggest'])->middleware('throttle:20,1')->name('posts.suggest');
    Route::post('posts/{id}/restore', [PostController::class, 'restore'])->name('posts.restore');
    Route::post('posts/{post}/unpublish', [PostController::class, 'unpublish'])->name('posts.unpublish');
    Route::get('posts/{post}/revisions', [RevisionController::class, 'index'])->name('posts.revisions');
    Route::post('revisions/{revision}/restore', [RevisionController::class, 'restore'])->name('revisions.restore');
    Route::resource('posts', PostController::class)->except('show');

    Route::get('media/picker', [MediaController::class, 'picker'])->name('media.picker');
    Route::resource('media', MediaController::class)->only(['index', 'store', 'update', 'destroy'])->parameters(['media' => 'media']);

    // SEO
    Route::get('seo', [SeoDashboardController::class, 'index'])->name('seo.index');
    Route::get('seo/tasks', [SeoTaskController::class, 'index'])->name('seo.tasks');
    Route::patch('seo/tasks/{task}', [SeoTaskController::class, 'update'])->name('seo.tasks.update');
    Route::get('seo/keywords', [SeoKeywordController::class, 'index'])->name('seo.keywords');
    Route::post('seo/keywords', [SeoKeywordController::class, 'store'])->name('seo.keywords.store');
    Route::put('seo/keywords/{keyword}', [SeoKeywordController::class, 'update'])->name('seo.keywords.update');
    Route::delete('seo/keywords/{keyword}', [SeoKeywordController::class, 'destroy'])->name('seo.keywords.destroy');
    Route::get('seo/audit', [SeoAuditController::class, 'index'])->name('seo.audit');

    // Administrators only
    Route::middleware('admin')->group(function () {
        Route::post('seo/run', [SeoDashboardController::class, 'run'])->middleware('throttle:10,1')->name('seo.run');

        Route::resource('categories', CategoryController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::resource('redirects', RedirectController::class)->only(['index', 'store', 'destroy']);
        Route::get('deploys', [DeployController::class, 'index'])->name('deploys.index');
        Route::post('deploys', [DeployController::class, 'store'])->middleware('throttle:6,1')->name('deploys.store');
        Route::resource('users', UserController::class)->only(['index', 'store', 'update', 'destroy']);

        Route::get('parametres', [SiteSettingsController::class, 'edit'])->name('site-settings.edit');
        Route::put('parametres', [SiteSettingsController::class, 'update'])->name('site-settings.update');
        Route::post('parametres/test-github', [SiteSettingsController::class, 'testGithub'])->name('site-settings.test-github');
        Route::post('parametres/test-google', [SiteSettingsController::class, 'testGoogle'])->name('site-settings.test-google');
        Route::post('parametres/tokens', [SiteSettingsController::class, 'createToken'])->name('site-settings.tokens.store');
        Route::delete('parametres/tokens/{id}', [SiteSettingsController::class, 'revokeToken'])->name('site-settings.tokens.destroy');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';

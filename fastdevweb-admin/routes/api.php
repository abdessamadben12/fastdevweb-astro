<?php

use App\Http\Controllers\Api\ExportController;
use Illuminate\Support\Facades\Route;

// Read by the site build on GitHub Actions (secret CMS_API_TOKEN)
Route::get('/v1/export', ExportController::class)
    ->middleware(['auth:sanctum', 'abilities:posts:export', 'throttle:30,1'])
    ->name('api.export');

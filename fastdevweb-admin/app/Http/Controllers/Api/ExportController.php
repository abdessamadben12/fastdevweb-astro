<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Blog\ExportBuilder;
use Illuminate\Http\JsonResponse;

/** GET /api/v1/export — read-only, Sanctum token with the "posts:export" ability */
class ExportController extends Controller
{
    public function __invoke(ExportBuilder $builder): JsonResponse
    {
        return response()->json($builder->build(), 200, [], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}

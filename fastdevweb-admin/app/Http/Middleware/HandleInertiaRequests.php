<?php

namespace App\Http\Middleware;

use App\Models\Post;
use App\Models\SeoTask;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();

        return array_merge(parent::share($request), [
            'name' => config('app.name'),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'two_factor_enabled' => $user->hasTwoFactorEnabled(),
                    'email_verified_at' => $user->email_verified_at,
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at,
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
            ],
            'badges' => fn () => $user ? [
                'drafts' => Post::where('status', 'draft')->count(),
                'tasks' => SeoTask::whereIn('status', ['open', 'in_progress'])->count(),
            ] : null,
            'siteUrl' => config('fastdevweb.site_url'),
        ]);
    }
}

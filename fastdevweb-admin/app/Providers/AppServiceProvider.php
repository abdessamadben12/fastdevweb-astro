<?php

namespace App\Providers;

use App\Models\Post;
use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        if ($this->app->environment('production')) {
            URL::forceScheme('https');
        }

        Password::defaults(fn () => Password::min(12)->letters()->numbers());

        /*
        | Roles: an admin does everything; an editor writes and edits drafts,
        | but cannot publish, change a live article or manage the site settings.
        */
        Gate::define('publish-posts', fn (User $user) => $user->isAdmin());
        Gate::define('update-post', fn (User $user, Post $post) => $user->isAdmin()
            || (! $post->trashed() && in_array($post->status, ['draft', 'archived'], true)));
        Gate::define('delete-post', fn (User $user, Post $post) => $user->isAdmin()
            || ($post->status === 'draft' && $post->author_id === $user->id));
        Gate::define('manage-site', fn (User $user) => $user->isAdmin());
    }
}

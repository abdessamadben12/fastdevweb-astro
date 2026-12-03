<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Models\PostRevision;
use App\Services\Blog\PostService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RevisionController extends Controller
{
    public function index(Post $post): Response
    {
        $post->load('translations');

        return Inertia::render('posts/revisions', [
            'post' => ['id' => $post->id, 'title' => $post->adminTitle()],
            'current' => $post->translations->mapWithKeys(fn ($t) => [$t->locale => ['title' => $t->title, 'body' => $t->body]]),
            'revisions' => $post->revisions()->with('user:id,name')->limit(60)->get()
                ->map(fn (PostRevision $r) => [
                    'id' => $r->id, 'locale' => $r->locale, 'title' => $r->title, 'body' => $r->body,
                    'created_at' => $r->created_at?->toIso8601String(), 'user' => $r->user?->name,
                ]),
        ]);
    }

    public function restore(Request $request, PostRevision $revision, PostService $posts): RedirectResponse
    {
        $this->authorize('update-post', $revision->post);
        $posts->restoreRevision($revision, $request->user());

        return redirect()->route('posts.edit', $revision->post_id)->with('success', 'Version restaurée ('.strtoupper($revision->locale).').');
    }
}

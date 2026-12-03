<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PostRequest;
use App\Models\Category;
use App\Models\Post;
use App\Models\PostTranslation;
use App\Models\SeoKeyword;
use App\Models\SeoTask;
use App\Services\Blog\PostService;
use App\Services\Seo\AiAssistant;
use App\Services\Seo\GscStats;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    public function __construct(private PostService $posts, private GscStats $stats) {}

    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString();
        $search = trim($request->string('q')->toString());

        $query = Post::query()
            ->with(['translations:id,post_id,locale,title,slug,focus_keyword', 'category.translations', 'author:id,name'])
            ->when($status === 'trash', fn ($q) => $q->onlyTrashed())
            ->when($status && $status !== 'trash', fn ($q) => $q->where('status', $status))
            ->when($request->filled('category'), fn ($q) => $q->where('category_id', $request->integer('category')))
            ->when($search !== '', fn ($q) => $q->whereHas('translations', fn ($t) => $t->where('title', 'like', "%$search%")->orWhere('slug', 'like', "%$search%")))
            ->orderByRaw("FIELD(status, 'scheduled', 'draft', 'published', 'archived')")
            ->orderByDesc('published_at')->orderByDesc('id');

        $page = $query->paginate(20)->withQueryString();
        [$from, $to] = GscStats::window(28);
        $paths = $page->getCollection()->flatMap(fn (Post $p) => array_values($p->publicPaths()))->all();
        $clicks = $this->stats->clicksByPath($paths, $from, $to);

        $page->through(fn (Post $p) => [
            'id' => $p->id,
            'title' => $p->adminTitle(),
            'status' => $p->status,
            'is_live' => $p->isLive(),
            'is_featured' => $p->is_featured,
            'published_at' => $p->published_at?->toIso8601String(),
            'updated_at' => $p->updated_at?->toIso8601String(),
            'deleted_at' => $p->deleted_at?->toIso8601String(),
            'category' => $p->category?->name('fr'),
            'author' => $p->author?->name,
            'locales' => collect(config('fastdevweb.locales'))->mapWithKeys(fn ($l) => [$l => (bool) $p->translation($l)])->all(),
            'focus_keyword' => $p->translation('fr')?->focus_keyword,
            'clicks_28d' => collect($p->publicPaths())->sum(fn ($path) => $clicks[$path]['clicks'] ?? 0),
            'impressions_28d' => collect($p->publicPaths())->sum(fn ($path) => $clicks[$path]['impressions'] ?? 0),
            'url' => $p->isLive() && $p->translation('fr') ? $p->translation('fr')->publicUrl() : null,
        ]);

        return Inertia::render('posts/index', [
            'posts' => $page,
            'filters' => ['status' => $status, 'q' => $search, 'category' => $request->input('category')],
            'categories' => $this->categoryOptions(),
            'counts' => [
                'all' => Post::count(),
                'draft' => Post::where('status', 'draft')->count(),
                'scheduled' => Post::where('status', 'scheduled')->count(),
                'published' => Post::where('status', 'published')->count(),
                'trash' => Post::onlyTrashed()->count(),
            ],
            'hasGsc' => $from->lte($to) && DB::table('gsc_page_daily')->exists(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('posts/edit', $this->editorProps(null));
    }

    public function store(PostRequest $request): RedirectResponse
    {
        $post = $this->posts->save(new Post, $request->validated(), $request->user(), $request->input('action'));

        return redirect()->route('posts.edit', $post)->with('success', $this->savedMessage($post, $request->input('action')));
    }

    public function edit(Post $post): Response
    {
        $post->load(['translations', 'faqs', 'cover']);

        return Inertia::render('posts/edit', $this->editorProps($post));
    }

    public function update(PostRequest $request, Post $post): RedirectResponse
    {
        $this->posts->save($post, $request->validated(), $request->user(), $request->input('action'));

        return back()->with('success', $this->savedMessage($post->fresh(), $request->input('action')));
    }

    public function unpublish(Request $request, Post $post): RedirectResponse
    {
        $this->authorize('publish-posts');
        $this->posts->unpublish($post, $request->user());

        return back()->with('success', 'Article repassé en brouillon. Le site sera mis à jour dans quelques minutes.');
    }

    public function destroy(Request $request, Post $post): RedirectResponse
    {
        $this->authorize('delete-post', $post);
        $this->posts->trash($post, $request->user());

        return redirect()->route('posts.index')->with('success', 'Article placé dans la corbeille.');
    }

    public function restore(int $id): RedirectResponse
    {
        $post = Post::onlyTrashed()->findOrFail($id);
        $this->authorize('publish-posts');
        $post->restore();
        $post->update(['status' => 'draft']);

        return redirect()->route('posts.edit', $post)->with('success', 'Article restauré en brouillon.');
    }

    /** Internal links to suggest while writing: articles and key pages about the same subject */
    public function linkSuggestions(Request $request): JsonResponse
    {
        $locale = in_array($request->input('locale'), config('fastdevweb.locales'), true) ? $request->input('locale') : 'fr';
        $terms = trim((string) $request->input('q'));
        $exclude = $request->integer('exclude');
        $prefix = $locale === config('fastdevweb.default_locale') ? '' : "/$locale";

        $posts = collect();
        if (mb_strlen($terms) >= 3) {
            $posts = PostTranslation::query()
                ->where('locale', $locale)
                ->when($exclude, fn ($q) => $q->where('post_id', '!=', $exclude))
                ->whereHas('post', fn ($q) => $q->live())
                ->whereFullText(['title', 'body'], $terms)
                ->limit(6)->get(['post_id', 'title', 'slug', 'locale'])
                ->toBase()->map(fn ($t) => ['title' => $t->title, 'path' => $t->publicPath(), 'type' => 'article']);
        }

        $pages = collect(config('fastdevweb.services'))
            ->map(fn ($label, $slug) => ['title' => $label, 'path' => "$prefix/services/$slug/", 'type' => 'service'])
            ->values()
            ->merge([
                ['title' => $locale === 'fr' ? 'Tarifs' : 'Pricing', 'path' => "$prefix/tarifs/", 'type' => 'page'],
                ['title' => $locale === 'fr' ? 'Devis gratuit' : 'Free quote', 'path' => "$prefix/devis/", 'type' => 'page'],
                ['title' => $locale === 'fr' ? 'Création de site web en France' : 'Website creation in France', 'path' => "$prefix/creation-site-web-france/", 'type' => 'page'],
            ]);
        $words = collect(preg_split('/\s+/u', mb_strtolower($terms)))->filter(fn ($w) => mb_strlen($w) >= 3);
        $pages = $pages->filter(fn ($p) => $words->contains(fn ($w) => str_contains(mb_strtolower($p['title'].' '.$p['path']), $w)));

        return response()->json($posts->merge($pages)->take(10)->values());
    }

    /** Optional AI suggestions (titles, meta, outline, FAQ) */
    public function suggest(Request $request, AiAssistant $ai): JsonResponse
    {
        $data = $request->validate([
            'task' => ['required', 'in:'.implode(',', AiAssistant::TASKS)],
            'locale' => ['required', 'in:'.implode(',', config('fastdevweb.locales'))],
            'keyword' => ['nullable', 'string', 'max:190'],
            'title' => ['nullable', 'string', 'max:200'],
            'excerpt' => ['nullable', 'string', 'max:400'],
            'body' => ['nullable', 'string'],
            'queries' => ['nullable', 'array', 'max:20'],
            'queries.*' => ['string', 'max:200'],
        ]);
        if (! $ai->isConfigured()) {
            return response()->json(['message' => 'Assistant IA non configuré (page Paramètres).'], 422);
        }
        try {
            return response()->json($ai->suggest($data['task'], $data));
        } catch (\Throwable $e) {
            return response()->json(['message' => $e->getMessage()], 502);
        }
    }

    private function editorProps(?Post $post): array
    {
        $locales = config('fastdevweb.locales');
        $form = [
            'action' => 'save',
            'published_at' => $post?->published_at?->format('Y-m-d\TH:i'),
            'category_id' => $post?->category_id,
            'cover_media_id' => $post?->cover_media_id,
            'byline' => $post?->byline ?? '',
            'is_featured' => (bool) $post?->is_featured,
            'mark_updated' => false,
            'services' => $post ? $post->serviceSlugs() : [],
            'translations' => [],
            'faqs' => [],
        ];
        foreach ($locales as $l) {
            $t = $post?->translation($l);
            $form['translations'][$l] = [
                'title' => $t?->title ?? '',
                'slug' => $t?->slug ?? '',
                'seo_title' => $t?->seo_title ?? '',
                'meta_description' => $t?->meta_description ?? '',
                'focus_keyword' => $t?->focus_keyword ?? '',
                'excerpt' => $t?->excerpt ?? '',
                'body' => $t?->body ?? '',
                'read_time_minutes' => $t?->read_time_minutes,
                'noindex' => (bool) $t?->noindex,
            ];
            $form['faqs'][$l] = $post ? $post->faqs->where('locale', $l)->values()
                ->map(fn ($f) => ['question' => $f->question, 'answer' => $f->answer])->all() : [];
        }

        $gsc = null;
        if ($post && $paths = $post->publicPaths()) {
            [$from, $to] = GscStats::window(28);
            $totals = $this->stats->clicksByPath(array_values($paths), $from, $to);
            $gsc = [
                'period' => $from->format('d/m').' – '.$to->format('d/m/Y'),
                'byLocale' => collect($paths)->map(fn ($path, $l) => [
                    'path' => $path,
                    'clicks' => $totals[$path]['clicks'] ?? 0,
                    'impressions' => $totals[$path]['impressions'] ?? 0,
                    'queries' => $this->stats->topQueries($from, $to, null, 15, [$path])->values(),
                ])->all(),
            ];
        }

        $otherSeoTitles = PostTranslation::query()
            ->when($post, fn ($q) => $q->where('post_id', '!=', $post->id))
            ->get(['locale', 'title', 'seo_title'])
            ->groupBy('locale')
            ->map(fn ($g) => $g->map(fn ($t) => mb_strtolower($t->seo_title ?: $t->title))->values());

        return [
            'post' => $post ? [
                'id' => $post->id,
                'status' => $post->status,
                'is_live' => $post->isLive(),
                'urls' => collect($post->publicPaths())->map(fn ($p) => config('fastdevweb.site_url').$p)->all(),
                'updated_at' => $post->updated_at?->toIso8601String(),
                'revisions' => $post->revisions()->count(),
            ] : null,
            'form' => $form,
            'locales' => $locales,
            'categories' => $this->categoryOptions(),
            'services' => config('fastdevweb.services'),
            'cover' => $post?->cover ? ['id' => $post->cover->id, 'url' => $post->cover->url, 'width' => $post->cover->width, 'height' => $post->cover->height] : null,
            'canPublish' => request()->user()->can('publish-posts'),
            'canEdit' => ! $post || request()->user()->can('update-post', $post),
            'aiEnabled' => app(AiAssistant::class)->isConfigured(),
            'gsc' => $gsc,
            'keywords' => $post ? SeoKeyword::where('target_post_id', $post->id)->get(['id', 'keyword', 'locale', 'market', 'status']) : [],
            'tasks' => $post ? SeoTask::where('post_id', $post->id)->whereIn('status', ['open', 'in_progress'])
                ->orderByDesc('priority_score')->get(['id', 'type', 'title', 'recommendation', 'estimated_gain_clicks', 'status']) : [],
            'otherTitles' => $otherSeoTitles,
            'siteUrl' => config('fastdevweb.site_url'),
            'postPaths' => config('fastdevweb.post_paths'),
        ];
    }

    private function categoryOptions(): array
    {
        return Category::with('translations')->orderBy('position')->get()
            ->map(fn (Category $c) => ['id' => $c->id, 'name' => $c->name('fr').' / '.$c->name('en')])->all();
    }

    private function savedMessage(Post $post, string $action): string
    {
        return match (true) {
            $action === 'publish' => 'Article publié. Le site sera reconstruit dans environ 2 minutes.',
            $action === 'schedule' => 'Publication planifiée le '.$post->published_at->format('d/m/Y à H:i').'.',
            $post->isLive() => 'Modifications enregistrées. Le site sera mis à jour dans environ 2 minutes.',
            default => 'Brouillon enregistré.',
        };
    }
}

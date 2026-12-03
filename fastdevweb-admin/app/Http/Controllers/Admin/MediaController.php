<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Post;
use App\Services\Blog\MediaStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MediaController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('media/index', [
            'media' => $this->list($request)->paginate(36)->withQueryString(),
            'filters' => ['q' => $request->input('q')],
        ]);
    }

    /** JSON for the picker of the article editor */
    public function picker(Request $request): JsonResponse
    {
        return response()->json($this->list($request)->limit(60)->get());
    }

    public function store(Request $request, MediaStore $store): RedirectResponse|JsonResponse
    {
        $request->validate([
            'files' => ['required', 'array', 'max:20'],
            'files.*' => ['image', 'mimes:jpg,jpeg,png,webp,gif', 'max:'.config('fastdevweb.media.max_upload_kb')],
            'alt_fr' => ['nullable', 'string', 'max:200'],
            'alt_en' => ['nullable', 'string', 'max:200'],
        ]);
        $created = [];
        foreach ($request->file('files') as $file) {
            $created[] = $store->store($file, $request->user()->id, $request->input('alt_fr'), $request->input('alt_en'));
        }
        if ($request->wantsJson()) {
            return response()->json($created);
        }

        return back()->with('success', count($created).' image(s) ajoutée(s), converties en WebP.');
    }

    public function update(Request $request, Media $media): RedirectResponse
    {
        $media->update($request->validate([
            'alt_fr' => ['nullable', 'string', 'max:200'],
            'alt_en' => ['nullable', 'string', 'max:200'],
        ]));

        return back()->with('success', 'Texte alternatif enregistré.');
    }

    public function destroy(Media $media, MediaStore $store): RedirectResponse
    {
        if (Post::withTrashed()->where('cover_media_id', $media->id)->exists()) {
            return back()->with('error', 'Image utilisée comme couverture d\'un article : changez la couverture avant de la supprimer.');
        }
        $store->delete($media);

        return back()->with('success', 'Image supprimée.');
    }

    private function list(Request $request)
    {
        $q = trim((string) $request->input('q'));

        return Media::query()
            ->when($q !== '', fn ($query) => $query->where(fn ($w) => $w->where('original_name', 'like', "%$q%")
                ->orWhere('alt_fr', 'like', "%$q%")->orWhere('alt_en', 'like', "%$q%")))
            ->latest('id');
    }
}

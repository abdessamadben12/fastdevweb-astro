<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\CategoryTranslation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('categories/index', [
            'categories' => Category::with('translations')->withCount('posts')->orderBy('position')->get()
                ->map(fn (Category $c) => [
                    'id' => $c->id, 'position' => $c->position, 'posts_count' => $c->posts_count,
                    'translations' => collect(config('fastdevweb.locales'))->mapWithKeys(fn ($l) => [$l => [
                        'name' => $c->translations->firstWhere('locale', $l)?->name ?? '',
                        'slug' => $c->translations->firstWhere('locale', $l)?->slug ?? '',
                    ]]),
                ]),
            'locales' => config('fastdevweb.locales'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        DB::transaction(function () use ($data) {
            $category = Category::create(['position' => Category::max('position') + 1]);
            $this->saveTranslations($category, $data['translations']);
        });

        return back()->with('success', 'Catégorie créée.');
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $data = $this->validated($request, $category);
        DB::transaction(function () use ($category, $data) {
            $category->update(['position' => $data['position'] ?? $category->position]);
            $this->saveTranslations($category, $data['translations']);
        });

        return back()->with('success', 'Catégorie enregistrée. Elle sera mise à jour sur le site à la prochaine publication.');
    }

    public function destroy(Category $category): RedirectResponse
    {
        if ($category->posts()->withTrashed()->exists()) {
            return back()->with('error', 'Catégorie utilisée par des articles : changez leur catégorie avant de la supprimer.');
        }
        $category->delete();

        return back()->with('success', 'Catégorie supprimée.');
    }

    private function validated(Request $request, ?Category $category = null): array
    {
        $rules = ['position' => ['nullable', 'integer', 'min:0'], 'translations' => ['required', 'array']];
        foreach (config('fastdevweb.locales') as $l) {
            $rules["translations.$l.name"] = ['required', 'string', 'max:80'];
            $rules["translations.$l.slug"] = ['nullable', 'string', 'max:100', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('category_translations', 'slug')->where('locale', $l)->when($category, fn ($r) => $r->whereNot('category_id', $category->id))];
        }

        return $request->validate($rules, [], ['translations.fr.name' => 'nom (FR)', 'translations.en.name' => 'nom (EN)']);
    }

    private function saveTranslations(Category $category, array $translations): void
    {
        foreach ($translations as $locale => $t) {
            CategoryTranslation::updateOrCreate(
                ['category_id' => $category->id, 'locale' => $locale],
                ['name' => $t['name'], 'slug' => $t['slug'] ?: Str::slug($t['name'])]
            );
        }
    }
}

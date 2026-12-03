<?php

namespace App\Http\Requests\Admin;

use App\Models\PostTranslation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class PostRequest extends FormRequest
{
    public function authorize(): bool
    {
        $post = $this->route('post');
        $user = $this->user();
        if (in_array($this->input('action'), ['publish', 'schedule'], true) && ! $user->can('publish-posts')) {
            return false;
        }

        return ! $post || $user->can('update-post', $post);
    }

    protected function prepareForValidation(): void
    {
        // One address for every language: the site switches language by changing only
        // the /en prefix, and hreflang links the two versions with the same path.
        $translations = $this->input('translations', []);
        $slug = trim(mb_strtolower((string) ($translations[config('fastdevweb.default_locale')]['slug'] ?? '')));
        foreach ($translations as $locale => $t) {
            if (is_array($t)) {
                $translations[$locale]['slug'] = $slug;
            }
        }
        $this->merge(['translations' => $translations]);
    }

    public function rules(): array
    {
        $locales = config('fastdevweb.locales');
        $rules = [
            'action' => ['required', Rule::in(['draft', 'save', 'publish', 'schedule'])],
            'published_at' => ['nullable', 'date'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'cover_media_id' => ['nullable', 'integer', 'exists:media,id'],
            'byline' => ['nullable', 'string', 'max:120'],
            'is_featured' => ['boolean'],
            'mark_updated' => ['boolean'],
            'services' => ['array'],
            'services.*' => ['string', Rule::in(array_keys(config('fastdevweb.services')))],
            'translations' => ['required', 'array'],
            'faqs' => ['array'],
        ];
        foreach ($locales as $l) {
            $rules += [
                "translations.$l" => ['nullable', 'array'],
                "translations.$l.title" => ['nullable', 'string', 'max:200'],
                "translations.$l.slug" => ['nullable', 'string', 'max:160', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
                "translations.$l.seo_title" => ['nullable', 'string', 'max:70'],
                "translations.$l.meta_description" => ['nullable', 'string', 'max:300'],
                "translations.$l.focus_keyword" => ['nullable', 'string', 'max:190'],
                "translations.$l.excerpt" => ['nullable', 'string', 'max:400'],
                "translations.$l.body" => ['nullable', 'string', 'max:2000000'],
                "translations.$l.read_time_minutes" => ['nullable', 'integer', 'min:1', 'max:120'],
                "translations.$l.noindex" => ['boolean'],
                "faqs.$l" => ['nullable', 'array', 'max:20'],
                "faqs.$l.*.question" => ['nullable', 'string', 'max:300'],
                "faqs.$l.*.answer" => ['nullable', 'string', 'max:3000'],
            ];
        }

        return $rules;
    }

    public function after(): array
    {
        return [function (Validator $validator) {
            $action = $this->input('action');
            $post = $this->route('post');
            $publishing = in_array($action, ['publish', 'schedule'], true)
                || ($action === 'save' && $post && in_array($post->status, ['published', 'scheduled'], true));
            $default = config('fastdevweb.default_locale');

            foreach (config('fastdevweb.locales') as $locale) {
                $t = $this->input("translations.$locale") ?? [];
                $filled = trim($t['title'] ?? '') !== '' || trim($t['body'] ?? '') !== '';
                $label = strtoupper($locale);

                // A published article needs every language (FR + EN pages and hreflang)
                $required = $publishing || $locale === $default || $filled;
                foreach (['title' => 'le titre', 'slug' => 'l\'URL (slug)'] as $field => $name) {
                    if ($required && trim($t[$field] ?? '') === '') {
                        $validator->errors()->add("translations.$locale.$field", "$label : $name est obligatoire.");
                    }
                }
                if ($publishing) {
                    foreach (['excerpt' => 'le résumé', 'body' => 'le contenu'] as $field => $name) {
                        if (trim($t[$field] ?? '') === '') {
                            $validator->errors()->add("translations.$locale.$field", "$label : $name est obligatoire pour publier.");
                        }
                    }
                }

                if (! empty($t['slug'])) {
                    $taken = PostTranslation::where('locale', $locale)->where('slug', $t['slug'])
                        ->when($post, fn ($q) => $q->where('post_id', '!=', $post->id))->exists();
                    if ($taken) {
                        $validator->errors()->add("translations.$locale.slug", "$label : cette URL est déjà utilisée par un autre article.");
                    }
                }
            }

            if ($action === 'schedule') {
                $date = $this->input('published_at');
                if (! $date || Carbon::parse($date)->isPast()) {
                    $validator->errors()->add('published_at', 'Choisissez une date de publication dans le futur.');
                }
            }
        }];
    }

    public function attributes(): array
    {
        return ['published_at' => 'date de publication', 'category_id' => 'catégorie', 'cover_media_id' => 'image de couverture'];
    }
}

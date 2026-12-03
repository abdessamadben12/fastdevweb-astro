<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Setting;
use App\Services\Seo\GoogleApi;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

/** Page "Paramètres": GitHub, Search Console, PageSpeed, Claude API, export token */
class SiteSettingsController extends Controller
{
    public function edit(Request $request, GoogleApi $google): Response
    {
        $values = [];
        foreach (array_keys(Setting::KEYS) as $key) {
            $value = Setting::get($key);
            // Secrets are never sent back to the browser, only whether they are set
            $values[$key] = in_array($key, Setting::SECRET_KEYS, true) ? null : $value;
            $values[$key.'_set'] = $value !== null;
        }

        return Inertia::render('parametres/index', [
            'values' => $values,
            'serviceAccount' => $google->serviceAccountEmail(),
            'tokens' => $request->user()->tokens()->latest('id')->get(['id', 'name', 'abilities', 'last_used_at', 'created_at']),
            'newToken' => $request->session()->get('newToken'),
            'apiUrl' => url('/api/v1/export'),
            'appUrl' => config('app.url'),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'github_repo' => ['nullable', 'string', 'max:120', 'regex:/^[\w.-]+\/[\w.-]+$/'],
            'github_token' => ['nullable', 'string', 'max:255'],
            'github_event_type' => ['nullable', 'string', 'max:60'],
            'gsc_property' => ['nullable', 'string', 'max:190', 'regex:/^(sc-domain:[a-z0-9.-]+|https?:\/\/.+\/)$/i'],
            'gsc_credentials_json' => ['nullable', 'string', 'max:20000', 'json'],
            'pagespeed_api_key' => ['nullable', 'string', 'max:120'],
            'seo_report_recipients' => ['nullable', 'string', 'max:500'],
            'anthropic_api_key' => ['nullable', 'string', 'max:255'],
            'anthropic_model' => ['nullable', 'string', 'max:80'],
            'clear' => ['array'],
            'clear.*' => ['string'],
        ], ['gsc_property.regex' => 'Format attendu : sc-domain:fastdevweb.com ou https://fastdevweb.com/']);

        if (! empty($data['gsc_credentials_json'])) {
            $json = json_decode($data['gsc_credentials_json'], true);
            if (! isset($json['client_email'], $json['private_key'])) {
                return back()->withErrors(['gsc_credentials_json' => 'Ce n\'est pas une clé de compte de service Google (client_email et private_key manquants).']);
            }
        }

        foreach (array_keys(Setting::KEYS) as $key) {
            if (in_array($key, $data['clear'] ?? [], true)) {
                Setting::put($key, null);
            } elseif (in_array($key, Setting::SECRET_KEYS, true)) {
                if (! empty($data[$key])) {        // empty secret field = keep the current value
                    Setting::put($key, trim($data[$key]));
                }
            } elseif (array_key_exists($key, $data)) {
                Setting::put($key, $data[$key] !== null ? trim($data[$key]) : null);
            }
        }
        ActivityLog::record('settings.updated');

        return back()->with('success', 'Paramètres enregistrés.');
    }

    public function testGithub(): RedirectResponse
    {
        $repo = Setting::get('github_repo');
        $token = Setting::get('github_token');
        if (! $repo || ! $token) {
            return back()->with('error', 'Renseignez le dépôt et le jeton GitHub.');
        }
        $response = Http::withToken($token)->acceptJson()->timeout(15)->get("https://api.github.com/repos/$repo");

        return $response->successful()
            ? back()->with('success', "Connexion GitHub OK : {$response->json('full_name')} (branche {$response->json('default_branch')}).")
            : back()->with('error', "GitHub répond {$response->status()} : ".($response->json('message') ?? 'erreur'));
    }

    public function testGoogle(GoogleApi $google): RedirectResponse
    {
        try {
            $sites = $google->sites();
            $property = $google->property();
            if (! in_array($property, $sites, true)) {
                return back()->with('error', "Connexion Google OK, mais la propriété $property n'est pas partagée avec ".$google->serviceAccountEmail()
                    .'. Propriétés visibles : '.($sites ? implode(', ', $sites) : 'aucune').'.');
            }

            return back()->with('success', "Search Console OK : accès à $property.");
        } catch (Throwable $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    /** Read-only token for the site build (GitHub secret CMS_API_TOKEN) */
    public function createToken(Request $request): RedirectResponse
    {
        $request->user()->tokens()->where('name', 'github-actions-export')->delete();
        $token = $request->user()->createToken('github-actions-export', ['posts:export']);
        ActivityLog::record('settings.export_token_created');

        return back()->with('newToken', $token->plainTextToken)
            ->with('success', 'Jeton créé. Copiez-le maintenant : il ne sera plus affiché.');
    }

    public function revokeToken(Request $request, int $id): RedirectResponse
    {
        $request->user()->tokens()->whereKey($id)->delete();

        return back()->with('success', 'Jeton révoqué.');
    }
}

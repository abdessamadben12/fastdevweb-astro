<?php

namespace App\Services\Seo;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Google APIs with a service account (no OAuth screen): Search Console (Search Analytics,
 * URL Inspection) and PageSpeed Insights. The service account email must be added as a user
 * of the property in Search Console (Paramètres > Utilisateurs et autorisations).
 */
class GoogleApi
{
    private const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';

    private const BASE = 'https://searchconsole.googleapis.com';

    public function isConfigured(): bool
    {
        return $this->credentials() !== null && Setting::get('gsc_property') !== null;
    }

    public function property(): string
    {
        return Setting::get('gsc_property') ?? throw new RuntimeException('Propriété Search Console manquante.');
    }

    public function serviceAccountEmail(): ?string
    {
        return $this->credentials()['client_email'] ?? null;
    }

    private function credentials(): ?array
    {
        $json = Setting::get('gsc_credentials_json');
        if (! $json) {
            return null;
        }
        $data = json_decode($json, true);

        return is_array($data) && isset($data['client_email'], $data['private_key']) ? $data : null;
    }

    public function accessToken(): string
    {
        $creds = $this->credentials() ?? throw new RuntimeException('Clé du compte de service Google manquante (page Paramètres).');

        return Cache::remember('google.token.'.md5($creds['client_email'].$creds['private_key']), 3000, function () use ($creds) {
            $now = time();
            $b64 = fn (string $s) => rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
            $unsigned = $b64(json_encode(['alg' => 'RS256', 'typ' => 'JWT'])).'.'.$b64(json_encode([
                'iss' => $creds['client_email'],
                'scope' => self::SCOPE,
                'aud' => $creds['token_uri'] ?? 'https://oauth2.googleapis.com/token',
                'iat' => $now,
                'exp' => $now + 3600,
            ]));
            if (! openssl_sign($unsigned, $signature, $creds['private_key'], OPENSSL_ALGO_SHA256)) {
                throw new RuntimeException('Clé privée du compte de service illisible.');
            }
            $response = Http::asForm()->timeout(20)->post($creds['token_uri'] ?? 'https://oauth2.googleapis.com/token', [
                'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                'assertion' => $unsigned.'.'.$b64($signature),
            ]);
            if (! $response->successful()) {
                throw new RuntimeException('Connexion Google refusée : '.($response->json('error_description') ?? $response->body()));
            }

            return $response->json('access_token');
        });
    }

    /** @return list<array{keys: list<string>, clicks: int, impressions: int, ctr: float, position: float}> */
    public function searchAnalytics(array $body): array
    {
        $site = rawurlencode($this->property());
        $response = Http::withToken($this->accessToken())->timeout(60)->retry(3, 2000, throw: false)
            ->post(self::BASE."/webmasters/v3/sites/{$site}/searchAnalytics/query", $body);
        $this->throwIfFailed($response, 'Search Analytics');

        return $response->json('rows') ?? [];
    }

    /** URL Inspection API: indexing state of one URL (2,000 calls per day per property) */
    public function inspect(string $url): array
    {
        $response = Http::withToken($this->accessToken())->timeout(60)
            ->post(self::BASE.'/v1/urlInspection/index:inspect', [
                'inspectionUrl' => $url,
                'siteUrl' => $this->property(),
                'languageCode' => 'fr',
            ]);
        $this->throwIfFailed($response, 'Inspection d\'URL');

        return $response->json('inspectionResult.indexStatusResult') ?? [];
    }

    /** Lists the properties the service account can read (connection test) */
    public function sites(): array
    {
        $response = Http::withToken($this->accessToken())->timeout(20)->get(self::BASE.'/webmasters/v3/sites');
        $this->throwIfFailed($response, 'Search Console');

        return collect($response->json('siteEntry') ?? [])->pluck('siteUrl')->all();
    }

    /** PageSpeed Insights (mobile): field data when Google has enough visits, else lab data */
    public function pageSpeed(string $url): array
    {
        $params = ['url' => $url, 'strategy' => 'mobile', 'category' => 'performance'];
        if ($key = Setting::get('pagespeed_api_key')) {
            $params['key'] = $key;
        }
        $response = Http::timeout(90)->get('https://www.googleapis.com/pagespeedonline/v5/runPagespeed', $params);
        $this->throwIfFailed($response, 'PageSpeed');
        $field = $response->json('loadingExperience.metrics') ?? [];
        $audits = $response->json('lighthouseResult.audits') ?? [];
        $score = $response->json('lighthouseResult.categories.performance.score');

        return [
            'lcp_ms' => $field['LARGEST_CONTENTFUL_PAINT_MS']['percentile'] ?? (isset($audits['largest-contentful-paint']['numericValue']) ? (int) round($audits['largest-contentful-paint']['numericValue']) : null),
            'inp_ms' => $field['INTERACTION_TO_NEXT_PAINT']['percentile'] ?? null,
            'cls' => isset($field['CUMULATIVE_LAYOUT_SHIFT_SCORE']['percentile'])
                ? $field['CUMULATIVE_LAYOUT_SHIFT_SCORE']['percentile'] / 100
                : ($audits['cumulative-layout-shift']['numericValue'] ?? null),
            'performance_score' => $score !== null ? (int) round($score * 100) : null,
            'source' => $field ? 'field' : 'lab',
        ];
    }

    private function throwIfFailed($response, string $api): void
    {
        if ($response->successful()) {
            return;
        }
        $message = $response->json('error.message') ?? mb_substr($response->body(), 0, 300);
        if ($response->status() === 403) {
            $message .= ' — Ajoutez '.$this->serviceAccountEmail().' comme utilisateur de la propriété dans Search Console.';
        }
        throw new RuntimeException("$api ({$response->status()}) : $message");
    }
}

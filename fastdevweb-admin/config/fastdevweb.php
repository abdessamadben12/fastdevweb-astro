<?php

/*
| Settings of the FastDevWeb admin.
| Values entered in the admin (page Paramètres) are stored encrypted in the
| `settings` table and take priority over these .env values.
*/

return [

    // Public site built by Astro from the export API
    'site_url' => rtrim(env('SITE_URL', 'https://fastdevweb.com'), '/'),

    // Languages of every article. Both are required to publish (hreflang FR/EN).
    'locales' => ['fr', 'en'],
    'default_locale' => 'fr',

    // URL of an article on the public site, per language
    'post_paths' => [
        'fr' => '/blog/{slug}/',
        'en' => '/en/blog/{slug}/',
    ],

    // Service pages of the site (src/data/services.ts), shown as "related services"
    'services' => [
        'web-development' => 'Développement web',
        'ui-ux-design' => 'Design UI/UX',
        'ecommerce' => 'E-commerce',
        'seo' => 'SEO',
        'mobile-apps' => 'Applications mobiles',
        'social-media' => 'Réseaux sociaux',
        'maintenance-hosting' => 'Maintenance et hébergement',
        'fabrication-stands' => 'Fabrication de stands',
    ],

    // Byline shown on the site when none is set on the article
    'default_byline' => 'FastDevWeb',

    // Admins must turn on two-factor authentication before using the dashboard
    'require_admin_2fa' => (bool) env('REQUIRE_ADMIN_2FA', true),

    'publish' => [
        // Several saves within this delay trigger only one rebuild of the site
        'debounce_seconds' => (int) env('PUBLISH_DEBOUNCE_SECONDS', 120),
        'github_repo' => env('GITHUB_REPO', 'abdessamadben12/fastdevweb-astro'),
        'github_token' => env('GITHUB_TOKEN'),
        'github_event_type' => env('GITHUB_EVENT_TYPE', 'cms-publish'),
    ],

    'media' => [
        'disk' => 'public',
        'max_upload_kb' => 8192,
        'max_width' => 1600,
        'webp_quality' => 82,
    ],

    'seo' => [
        // Search Console property: "sc-domain:fastdevweb.com" (domain) or "https://fastdevweb.com/" (URL prefix)
        'gsc_property' => env('GSC_PROPERTY', 'sc-domain:fastdevweb.com'),
        // Service account key (JSON). Better: paste it in Paramètres, it is then stored encrypted.
        'gsc_credentials_json' => env('GSC_CREDENTIALS_JSON'),
        'pagespeed_api_key' => env('PAGESPEED_API_KEY'),
        // Markets followed separately (Search Console uses ISO 3166-1 alpha-3, lowercase)
        'markets' => [
            'MA' => ['country' => 'mar', 'label' => 'Maroc'],
            'FR' => ['country' => 'fra', 'label' => 'France'],
        ],
        'report_recipients' => env('SEO_REPORT_RECIPIENTS'),
        // Limits of the weekly audit
        'audit_max_pages' => 300,
        'audit_pagespeed_pages' => 25,
        'audit_inspection_pages' => 200,
    ],

    'ai' => [
        'anthropic_api_key' => env('ANTHROPIC_API_KEY'),
        'model' => env('ANTHROPIC_MODEL', 'claude-sonnet-5-5'),
    ],
];

<?php

namespace Database\Seeders;

use App\Models\PostTranslation;
use App\Models\SeoKeyword;
use Illuminate\Database\Seeder;

/**
 * Starting keyword plan for fastdevweb.com (Morocco + France), mapped to the pages that
 * already exist. Run once: php artisan db:seed --class=SeoKeywordSeeder (keeps existing rows).
 * Positions and clicks appear after the Search Console import.
 */
class SeoKeywordSeeder extends Seeder
{
    public function run(): void
    {
        // keyword, market, intent, priority, target (path or article slug), note
        $plan = [
            ['création site web maroc', 'MA', 'commercial', 1, '/', null],
            ['prix site web maroc', 'MA', 'commercial', 1, '/tarifs/', null],
            ['devis site web maroc', 'MA', 'transactional', 1, null, 'Choisir la page cible : /devis/ (formulaire) ou l\'article devis-site-web-maroc, et faire un lien de l\'un vers l\'autre.'],
            ['agence web casablanca', 'MA', 'local', 1, null, 'Pas encore de page dédiée : page services ou nouvel article à prévoir.'],
            ['site web restaurant maroc', 'MA', 'commercial', 2, 'site-web-restaurant-maroc', null],
            ['fiche google business maroc', 'MA', 'informational', 2, 'fiche-google-business-maroc', null],
            ['site web bilingue français arabe', 'MA', 'informational', 3, 'site-web-bilingue-francais-arabe-maroc', null],
            ['maintenance site web maroc', 'MA', 'commercial', 3, 'maintenance-hebergement-site-web-maroc', null],
            ['agence web ou freelance maroc', 'MA', 'commercial', 3, 'choisir-agence-developpement-web-maroc', null],
            ['création site web france', 'FR', 'commercial', 1, '/creation-site-web-france/', null],
            ['agence web offshore maroc', 'FR', 'commercial', 1, 'faire-creer-site-web-maroc-entreprise-francaise', null],
            ['site internet artisan', 'FR', 'commercial', 2, 'site-internet-artisan-france', null],
            ['mentions légales site internet', 'FR', 'informational', 2, 'mentions-legales-rgpd-cookies-site-entreprise', null],
        ];

        foreach ($plan as [$keyword, $market, $intent, $priority, $target, $note]) {
            $postId = null;
            $path = null;
            if ($target && str_starts_with($target, '/')) {
                $path = $target;
            } elseif ($target) {
                $postId = PostTranslation::where('locale', 'fr')->where('slug', $target)->value('post_id');
            }
            SeoKeyword::firstOrCreate(
                ['keyword' => $keyword, 'locale' => 'fr', 'market' => $market],
                ['intent' => $intent, 'priority' => $priority, 'target_post_id' => $postId, 'target_path' => $path,
                    'status' => ($postId || $path) ? 'published' : 'idea', 'notes' => $note]
            );
        }
    }
}

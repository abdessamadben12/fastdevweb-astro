# FastDevWeb Admin — blog + SEO de fastdevweb.com

Tableau de bord privé (admin.fastdevweb.com) pour écrire les articles du blog en français et en anglais,
les publier sur fastdevweb.com et suivre le SEO avec les données de Google Search Console.

Stack : Laravel 12, Inertia, React 19, TypeScript, Tailwind 4, MySQL 8.

```
admin.fastdevweb.com (ce projet) ──« Publier »──► GitHub Actions ──► astro build ──► fastdevweb.com
        │  MySQL                                      ▲
        │                                             └── lit les articles : GET /api/v1/export (jeton)
        └── Search Console API, PageSpeed API (import chaque jour, tâches SEO chaque lundi)
```

Le site public reste 100 % statique : si l'admin est en panne, fastdevweb.com continue de fonctionner.

## Ce que fait le dashboard

| Écran | Rôle |
|---|---|
| Tableau de bord | Trafic Google de la semaine (Maroc / France), 5 tâches SEO prioritaires, brouillons, dernière mise à jour du site |
| Articles | Liste, filtres, clics Google des 28 derniers jours par article, corbeille |
| Éditeur | FR / EN, Markdown avec aperçu, image de couverture, FAQ, services liés, planification, historique des versions, panneau SEO (score, checklist, aperçu Google, requêtes réelles, liens internes suggérés, assistant IA facultatif) |
| Médiathèque | Envoi d'images, conversion WebP, redimensionnement, texte alternatif FR / EN |
| Trafic Google | Clics, impressions, CTR, position par marché, meilleures requêtes et pages, nouvelles requêtes |
| Tâches SEO | 8 types de tâches créées chaque lundi, classées par gain estimé ; impact mesuré 28 jours après |
| Mots-clés | Plan « un mot-clé = une page », position et clics réels, alerte si Google montre une autre page |
| Audit technique | Toutes les pages du sitemap : balises, H1, liens cassés, pages orphelines, vitesse mobile, indexation |
| Redirections, Déploiements, Utilisateurs, Paramètres | Administrateurs seulement |

Rôles : **administrateur** (tout) et **éditeur** (rédige des brouillons, ne publie pas, ne modifie pas un article en ligne).
La double authentification est obligatoire pour les administrateurs.

## Installation en local (Windows, macOS, Linux)

Prérequis : PHP 8.2+, Composer, Node 20+, MySQL 8 (Laragon, XAMPP ou Docker).

```bash
composer install
npm install
cp .env.example .env            # puis APP_ENV=local, APP_DEBUG=true, APP_URL=http://127.0.0.1:8000, mot de passe MySQL
php artisan key:generate
# créer la base : CREATE DATABASE fastdevweb_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
php artisan migrate
php artisan storage:link
php artisan blog:import         # les 17 articles actuels du site (FR + EN, FAQ, catégories, images)
php artisan db:seed             # plan de mots-clés de départ (Maroc + France)
php artisan admin:create vous@fastdevweb.com --name="Abdessamad"
composer run dev                # serveur + file d'attente + Vite → http://127.0.0.1:8000
```

En local, `REQUIRE_ADMIN_2FA=false` évite de configurer la double authentification.

Tests (base MySQL `fastdevweb_test` à créer) : `php artisan test` — 51 tests.

## Mise en production (VPS Ubuntu 24.04)

Un petit VPS suffit (2 vCPU, 2 à 4 Go de RAM). L'installation complète se fait en une commande.

1. **Créer le VPS** (Ubuntu 24.04) et noter son adresse IP.
2. **DNS** de fastdevweb.com : enregistrement **A** `admin` → IP du VPS (chez Cloudflare : nuage gris « DNS only » pendant l'installation).
3. **Mettre le code sur GitHub** dans un dépôt **privé** (`fastdevweb-admin`).
4. **Sur le VPS** :
   ```bash
   ssh root@IP_DU_VPS
   git clone https://<jeton>@github.com/<vous>/fastdevweb-admin.git /var/www/fastdevweb-admin
   sudo bash /var/www/fastdevweb-admin/deploy/install-vps.sh admin.fastdevweb.com vous@fastdevweb.com
   ```
   Le script installe Nginx, PHP 8.3, MySQL 8, Node 22, Supervisor et le pare-feu, crée la base (mot de passe aléatoire),
   configure `.env`, importe les 17 articles, active HTTPS (Let's Encrypt), la file d'attente, les tâches planifiées
   et la sauvegarde quotidienne, puis crée votre compte administrateur.
5. **Mises à jour du code** ensuite : `sudo bash /var/www/fastdevweb-admin/deploy/update.sh`.

Fichiers utilisés : `deploy/nginx.conf`, `deploy/supervisor.conf`, `deploy/crontab`, `deploy/backup.sh`
(base + images, 14 jours ; copiez aussi les sauvegardes hors du serveur).

## Brancher le site (une seule fois)

1. **Admin › Paramètres › Jeton de lecture** : créer le jeton.
2. **GitHub › dépôt du site › Settings › Secrets and variables › Actions** :
   - secret `CMS_API_URL` = `https://admin.fastdevweb.com`
   - secret `CMS_API_TOKEN` = le jeton
   - variable `PUBLIC_ADMIN_URL` = `https://admin.fastdevweb.com` (facultatif)
3. **GitHub › Settings › Developer settings › Fine-grained tokens** : jeton limité au dépôt du site,
   permissions *Contents : Read and write* et *Actions : Read-only*. Le coller dans **Admin › Paramètres › GitHub**, puis « Tester la connexion ».
4. Publier un article : le site est reconstruit en 2 à 3 minutes (page Déploiements).

## Brancher Google Search Console

1. Google Cloud Console : créer un projet, activer **Google Search Console API** (et **PageSpeed Insights API** si vous voulez une clé).
2. IAM › Comptes de service : créer un compte, onglet Clés › Ajouter une clé › JSON.
3. Search Console › fastdevweb.com › Paramètres › Utilisateurs et autorisations › Ajouter l'email du compte de service (accès « Restreint » suffit).
4. Admin › Paramètres : coller le JSON, propriété `sc-domain:fastdevweb.com` (ou `https://fastdevweb.com/` si la propriété est un préfixe d'URL), « Tester Search Console ».
5. Admin › Trafic Google › « Premier import (16 mois) », puis « Recalculer les tâches ».

Ensuite tout est automatique : import chaque jour à 6 h, audit et tâches chaque lundi, rapport par email à 8 h.

## Commandes utiles

| Commande | Rôle |
|---|---|
| `php artisan seo:import-gsc --days=5` / `--initial` | Import Search Console |
| `php artisan seo:audit -v` | Audit technique du site |
| `php artisan seo:opportunities` | Créer / mettre à jour les tâches SEO |
| `php artisan seo:measure` | Mesurer l'impact des tâches terminées |
| `php artisan seo:weekly-report` | Envoyer le rapport du lundi |
| `php artisan posts:publish-scheduled` | Publier les articles planifiés (lancé chaque minute) |
| `php artisan deploys:sync` | Récupérer le statut des builds GitHub |
| `php artisan admin:create email --role=editor` | Créer un compte ou réinitialiser un mot de passe |

## Sécurité

- Mots de passe hachés (bcrypt), 12 caractères minimum, 2FA TOTP obligatoire pour les administrateurs, codes de secours à usage unique.
- Limitation des tentatives : 5 essais de connexion, 5 codes 2FA, puis blocage temporaire.
- API d'export en lecture seule (jeton Sanctum avec la seule permission `posts:export`).
- Jetons GitHub, clés Google et Claude chiffrés en base (APP_KEY), jamais renvoyés au navigateur.
- Admin en `noindex` (balise, en-tête Nginx et robots.txt).
- Journal d'activité (connexions, publications, paramètres) dans Utilisateurs.

## Où est quoi

- `app/Services/Blog` : enregistrement des articles, export, reconstruction du site, médias
- `app/Services/Seo` : Search Console, statistiques, moteur de tâches, mesure d'impact, audit, IA, rapport
- `database/migrations` : schéma MySQL (blog + SEO)
- `database/seed-data` : export des 17 articles d'origine et leurs images
- `resources/js/pages` : écrans React

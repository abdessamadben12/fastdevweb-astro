# fastdevweb.com

Site statique Astro. Les articles du blog sont gérés dans l'admin **admin.fastdevweb.com**
(projet `fastdevweb-admin`, Laravel + MySQL) et récupérés avant chaque build.

## Blog : d'où viennent les articles

| Situation | Articles utilisés |
|---|---|
| Build GitHub Actions avec les secrets `CMS_API_URL` et `CMS_API_TOKEN` | Articles publiés dans l'admin (`scripts/fetch-posts.mjs` → `src/data/cms/`) |
| Travail en local sans ces variables | Articles écrits dans le code : `src/data/posts-nouveaux.ts`, `posts-guides.ts`, `posts-legacy.ts` |

- « Publier » dans l'admin déclenche le workflow `Deploy to GitHub Pages` (événement `cms-publish`) : le site est à jour en 2 à 3 minutes.
- Si l'admin ne répond pas, le build s'arrête et le site en ligne reste tel quel.
- Les redirections 301 créées dans l'admin (changement d'adresse d'un article) sont générées par Astro (`astro.config.mjs`).
- Corps des articles en Markdown, rendu par `src/utils/markdown.ts` avec les classes du site ; les liens internes reçoivent automatiquement le préfixe `/en`.
- Pour tester en local avec les vrais articles : définir `CMS_API_URL` et `CMS_API_TOKEN` puis `npm run fetch-posts && npm run dev`.

`/login` et `/admin` redirigent vers l'admin (`PUBLIC_ADMIN_URL`). L'ancien login dans le navigateur et Decap CMS sont retirés :
les fichiers `src/views/LoginPage.astro`, `scripts/set-admin.mjs` et `public/admin/config.yml` ne servent plus et peuvent être supprimés.

---

# ✨ Kreatif Software
**[Landing](https://kreatif-software.netlify.app/)**
Kreatif is a high-performance Landing page made with Astro and Tailwind. It's based on the original Figma design by [Olga Skuja](https://www.olgaskuja.design/).

## Features
- Clean and simple design.
- Fully Responsive.
- Fast and efficient thanks to Astro.
- Customizable with Tailwind.
- Highly optimized SEO.

## ⚓ Lighthouse Score
<p align="center">
	<img width="600" alt="Lighthouse Score" src="https://raw.githubusercontent.com/vasquez-esteban/kreativ-software/master/lighthouse-score.svg"/>
</p>

## 🚀 Project Structure
```text
/
├── public/
│   └── fonts
│   └── favicon.svg
│   └── og.png
├── src/
│   ├── components/
│   │   └── sections/
│   │   └── seo/
│   │   └── ui/
│   ├── styles/
│   ├── utils/
│   ├── layouts/
│   │   └── MainHead.astro
│   │   └── MainLayout.astro
│   └── pages/
│       └── index.astro
└── package.json
```

## 🧞 Commands

To run locally:

| Comando          | Acción                                       |
| :--------------- | :------------------------------------------- |
| `git clone repo` | Clone Repo                          |
| `cd repo`        | Access root dir                    |
| `npm install`    | Install Deps                        |
| `npm run dev`    | Run locally in `localhost:4321` |

## More information

- License & Credits in the Landig Page's footer.

<a href="https://atemplate.com/item/kreativ-software" target="_blank"> 
    <img src="https://atemplate.com/badages-awards.svg" 
        alt="kreativ-software | A template" width="180"/> 
</a>

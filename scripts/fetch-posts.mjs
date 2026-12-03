/*
  Downloads the published articles from the admin (admin.fastdevweb.com) before "astro build".

  Environment:  CMS_API_URL    = https://admin.fastdevweb.com
                CMS_API_TOKEN  = read-only token (admin > Paramètres > Jeton de lecture)
  Writes:       src/data/cms/posts.json      articles (read by src/data/posts.ts)
                src/data/cms/redirects.json  301 redirects (read by astro.config.mjs)
                src/assets/blog/*            covers (optimised by Astro)
                public/media/*               images inside the articles

  Without CMS_API_URL the script does nothing: the articles written in src/data/*.ts are used.
  If the admin does not answer, the script fails, so the build stops and the site online stays
  as it is (it never goes live with missing articles).
*/
import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cmsDir = join(root, "src/data/cms");
const coverDir = join(root, "src/assets/blog");
const mediaDir = join(root, "public/media");

const apiUrl = (process.env.CMS_API_URL ?? "").trim().replace(/\/+$/, "");
const token = (process.env.CMS_API_TOKEN ?? "").trim();

if (!apiUrl) {
  console.log("[fetch-posts] CMS_API_URL absent : les articles de src/data/*.ts sont utilisés.");
  process.exit(0);
}
if (!token) {
  console.error("[fetch-posts] CMS_API_TOKEN manquant.");
  process.exit(1);
}

async function get(url, { json = true, attempts = 3 } = {}) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}`, Accept: json ? "application/json" : "*/*" },
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      return json ? await res.json() : Buffer.from(await res.arrayBuffer());
    } catch (error) {
      if (i >= attempts) throw new Error(`${url} : ${error.message}`);
      await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
}

function check(data) {
  if (!data || !Array.isArray(data.posts) || !Array.isArray(data.redirects)) throw new Error("Réponse inattendue de l'API.");
  for (const post of data.posts) {
    for (const lang of ["fr", "en"]) {
      const t = post.translations?.[lang];
      if (!t?.slug || !t?.title || !t?.body_md) throw new Error(`Article ${post.id} : version ${lang} incomplète.`);
    }
  }
}

const safeName = (name) => name.replace(/[^a-zA-Z0-9._-]/g, "-");

try {
  const data = await get(`${apiUrl}/api/v1/export`);
  check(data);

  // Covers: kept in src/assets so Astro resizes them and serves WebP/AVIF
  mkdirSync(coverDir, { recursive: true });
  const keep = new Set();
  for (const post of data.posts) {
    if (!post.cover?.url) continue;
    const file = safeName(post.cover.file ?? `cover-${post.id}.webp`);
    keep.add(file);
    if (!existsSync(join(coverDir, file))) writeFileSync(join(coverDir, file), await get(post.cover.url, { json: false }));
    post.cover.local = file;
  }
  for (const file of readdirSync(coverDir)) {
    if (!keep.has(file) && statSync(join(coverDir, file)).isFile()) rmSync(join(coverDir, file));
  }

  // Images inside the articles: copied to public/media and served by the site itself
  const base = (data.media_base ?? apiUrl).replace(/\/+$/, "");
  const pattern = new RegExp(`(?:${base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})?/storage/(media/[^\\s)"'<>]+)`, "g");
  for (const post of data.posts) {
    for (const t of Object.values(post.translations)) {
      for (const [, rel] of t.body_md.matchAll(pattern)) {
        const target = join(mediaDir, rel.replace(/^media\//, ""));
        if (!existsSync(target)) {
          mkdirSync(dirname(target), { recursive: true });
          writeFileSync(target, await get(`${base}/storage/${rel}`, { json: false }));
        }
      }
      t.body_md = t.body_md.replace(pattern, (_, rel) => `/${rel}`);
    }
  }

  // Redirects that would hide a published article are ignored
  const postPaths = new Set(data.posts.flatMap((p) => [`/blog/${p.translations.fr.slug}/`, `/en/blog/${p.translations.en.slug}/`]));
  const redirects = data.redirects.filter((r) => !postPaths.has(r.from));

  mkdirSync(cmsDir, { recursive: true });
  writeFileSync(join(cmsDir, "posts.json"), JSON.stringify({ generated_at: data.generated_at, posts: data.posts }, null, 2));
  writeFileSync(join(cmsDir, "redirects.json"), JSON.stringify(redirects, null, 2));
  console.log(`[fetch-posts] ${data.posts.length} articles et ${redirects.length} redirections récupérés depuis l'admin.`);
} catch (error) {
  console.error(`[fetch-posts] Échec : ${error.message}`);
  console.error("[fetch-posts] Le build s'arrête : le site en ligne reste inchangé.");
  process.exit(1);
}

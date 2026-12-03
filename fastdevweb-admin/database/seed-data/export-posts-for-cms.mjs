/*
  One-time export of the articles written in the Astro code (src/data/posts*.ts)
  to JSON, for "php artisan blog:import". Already run: the result is posts-export.json.

  Usage, from the Astro project (before it reads the articles from the admin):
    node path/to/export-posts-for-cms.mjs > posts-export.json
*/
import { build } from "esbuild";
import { writeFileSync } from "node:fs";
import { basename } from "node:path";

// Images are replaced by their file name (the covers are copied next to the JSON)
const images = {
  name: "images",
  setup(b) {
    b.onResolve({ filter: /\.(png|jpe?g|webp|gif|svg)$/ }, (args) => ({ path: basename(args.path), namespace: "img" }));
    b.onLoad({ filter: /.*/, namespace: "img" }, (args) => ({ contents: `export default { src: ${JSON.stringify(args.path)} };`, loader: "js" }));
  },
};

const result = await build({
  entryPoints: ["src/data/posts.ts"],
  bundle: true,
  format: "esm",
  platform: "node",
  write: false,
  plugins: [images],
  logLevel: "silent",
});
const file = "/tmp/posts-bundle.mjs";
writeFileSync(file, result.outputFiles[0].text);
const { getPosts } = await import(file);

const fr = getPosts("fr");
const en = getPosts("en");
const posts = fr.map((p) => {
  const e = en.find((x) => x.slug === p.slug);
  const text = (t) => ({ title: t.title, seoTitle: t.seoTitle, excerpt: t.excerpt, category: t.category, content: t.content, faq: t.faq ?? [] });
  return {
    slug: p.slug, date: p.date, updated: p.updated ?? null, readTime: p.readTime, author: p.author,
    img: p.img.src, services: p.services, fr: text(p), en: text(e),
  };
});
process.stdout.write(JSON.stringify({ exported_at: new Date().toISOString(), posts }, null, 2));

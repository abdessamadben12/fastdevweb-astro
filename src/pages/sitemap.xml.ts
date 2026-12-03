/*
  XML sitemap with hreflang alternates for international SEO.
  French is the default language, served at the root ("/"); English lives under "/en/".
  Served at /sitemap.xml and referenced from robots.txt.
*/
import type { APIRoute } from "astro";
import { getPosts } from "../data/posts";
import { serviceSlugs } from "../data/services";
import { abs } from "../utils/seo";

type Entry = { path: string; lastmod?: string; priority: string; changefreq: string };

const today = new Date().toISOString().slice(0, 10);

/* Paths without language prefix (= the French URL) */
const entries: Entry[] = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/services/", priority: "0.9", changefreq: "monthly" },
  ...serviceSlugs.map((slug) => ({
    path: `/services/${slug}/`,
    priority: "0.9",
    changefreq: "monthly",
  })),
  { path: "/tarifs/", priority: "0.9", changefreq: "monthly" },
  { path: "/creation-site-web-france/", priority: "0.9", changefreq: "monthly" },
  { path: "/devis/", priority: "0.8", changefreq: "monthly" },
  { path: "/about/", priority: "0.7", changefreq: "monthly" },
  { path: "/blog/", priority: "0.7", changefreq: "weekly" },
  ...getPosts("fr").filter((p) => !p.noindex).map((p) => ({
    path: `/blog/${p.slug}/`,
    lastmod: p.updated ?? p.date,
    priority: "0.6",
    changefreq: "yearly",
  })),
  { path: "/mentions-legales/", priority: "0.2", changefreq: "yearly" },
  { path: "/politique-de-confidentialite/", priority: "0.2", changefreq: "yearly" },
];

const enPath = (path: string) => (path === "/" ? "/en/" : `/en${path}`);

function urlNode(loc: string, e: Entry) {
  const fr = abs(e.path);
  const en = abs(enPath(e.path));
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${e.lastmod ?? today}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
    <xhtml:link rel="alternate" hreflang="fr" href="${fr}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${en}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${fr}"/>
  </url>`;
}

export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.flatMap((e) => [urlNode(abs(e.path), e), urlNode(abs(enPath(e.path)), e)]).join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};

/*
  XML sitemap with hreflang alternates (EN default + FR) for international SEO.
  Served at /sitemap.xml and referenced from robots.txt.
*/
import type { APIRoute } from "astro";
import { getPosts } from "../data/posts";
import { serviceSlugs } from "../data/services";
import { abs } from "../utils/seo";

type Entry = { path: string; lastmod?: string; priority: string; changefreq: string };

const today = new Date().toISOString().slice(0, 10);

const entries: Entry[] = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/services/", priority: "0.9", changefreq: "monthly" },
  ...serviceSlugs.map((slug) => ({
    path: `/services/${slug}/`,
    priority: "0.9",
    changefreq: "monthly",
  })),
  { path: "/tarifs/", priority: "0.9", changefreq: "monthly" },
  { path: "/devis/", priority: "0.8", changefreq: "monthly" },
  { path: "/about/", priority: "0.7", changefreq: "monthly" },
  { path: "/blog/", priority: "0.7", changefreq: "weekly" },
  ...getPosts("en").map((p) => ({
    path: `/blog/${p.slug}/`,
    lastmod: p.date,
    priority: "0.6",
    changefreq: "yearly",
  })),
];

const frPath = (path: string) => (path === "/" ? "/fr/" : `/fr${path}`);

function urlNode(loc: string, e: Entry) {
  const en = abs(e.path);
  const fr = abs(frPath(e.path));
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${e.lastmod ?? today}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${en}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${fr}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${en}"/>
  </url>`;
}

export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.flatMap((e) => [urlNode(abs(e.path), e), urlNode(abs(frPath(e.path)), e)]).join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};

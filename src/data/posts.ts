/*
  Blog articles.

  Source of truth: the admin (admin.fastdevweb.com, MySQL). Before each build,
  scripts/fetch-posts.mjs downloads the published articles to src/data/cms/posts.json
  and their covers to src/assets/blog/. Without that file (local work without the admin),
  the articles written in the code are used: posts-nouveaux.ts, posts-guides.ts, posts-legacy.ts.

  Article body: Markdown, rendered by src/utils/markdown.ts.
  "## Title" (h2), "### Title" (h3), "- item", "**bold**", "[text](/services/seo)":
  internal links get the language prefix automatically.
*/
import type { Lang } from "../i18n/ui";
import fallbackCover from "../assets/pics/card-pic1.png";
import { guides } from "./posts-guides";
import { legacy } from "./posts-legacy";
import { nouveaux } from "./posts-nouveaux";

type PostText = {
  title: string;
  /* <title>, under 60 characters */
  seoTitle?: string;
  /* Meta description; the excerpt is used when empty */
  description?: string;
  excerpt: string;
  category: string;
  /* Old format: one string per block. Converted to Markdown by getPosts() */
  content?: string[];
  /* Markdown */
  body?: string;
  readTime?: string;
  noindex?: boolean;
  faq?: { q: string; a: string }[];
};

export type PostEntry = {
  slug: string;
  date: string;
  /* Last significant update (YYYY-MM-DD), shown and sent to Google as dateModified */
  updated?: string;
  readTime: string;
  author: string;
  img: ImageMetadata;
  imgAlt?: Partial<Record<Lang, string>>;
  /* Service slugs from src/data/services.ts, shown as "Related services" */
  services: string[];
} & Record<Lang, PostText>;

export type Post = Omit<PostEntry, Lang | "imgAlt"> &
  Omit<PostText, "content" | "body" | "readTime"> & { body: string; imgAlt?: string };

/* ------------------------------------------------------------------ admin export */

type CmsTranslation = {
  slug: string;
  title: string;
  seo_title: string | null;
  meta_description: string | null;
  excerpt: string;
  category: string | null;
  body_md: string;
  read_time: number;
  noindex: boolean;
  updated_at: string | null;
  faq: { q: string; a: string }[];
};

type CmsPost = {
  id: number;
  published_at: string;
  updated_at: string | null;
  featured: boolean;
  author: string;
  cover: { local?: string; alt: Partial<Record<Lang, string | null>> } | null;
  services: string[];
  translations: Record<Lang, CmsTranslation>;
};

type CmsExport = { generated_at: string; posts: CmsPost[] };

const cmsFiles = import.meta.glob<CmsExport>("./cms/posts.json", { eager: true, import: "default" });
const cms = Object.values(cmsFiles)[0];
const covers = import.meta.glob<ImageMetadata>("../assets/blog/*.{png,jpg,jpeg,webp,avif}", { eager: true, import: "default" });

const fromCms = (p: CmsPost): PostEntry => {
  const cover = p.cover?.local ? covers[`../assets/blog/${p.cover.local}`] : undefined;
  const text = (t: CmsTranslation): PostText => ({
    title: t.title,
    seoTitle: t.seo_title || undefined,
    description: t.meta_description || undefined,
    excerpt: t.excerpt,
    category: t.category ?? "",
    body: t.body_md,
    readTime: `${t.read_time} min`,
    noindex: t.noindex,
    faq: t.faq,
  });
  return {
    slug: p.translations.fr.slug,
    date: p.published_at,
    updated: p.updated_at ?? undefined,
    readTime: `${p.translations.fr.read_time} min`,
    author: p.author,
    img: cover ?? fallbackCover,
    imgAlt: {
      fr: p.cover?.alt.fr ?? undefined,
      en: p.cover?.alt.en ?? undefined,
    },
    services: p.services,
    fr: text(p.translations.fr),
    en: text(p.translations.en),
  };
};

/* ------------------------------------------------------------------ articles in the code */

/* New guides first; a guide with the slug of an older post replaces it (same URL) */
const localEntries: PostEntry[] = [
  ...nouveaux,
  ...guides.filter((g) => !legacy.some((l) => l.slug === g.slug)),
  ...legacy.map((l) => guides.find((g) => g.slug === l.slug) ?? l),
];

export const postsSource: "admin" | "code" = cms?.posts?.length ? "admin" : "code";
const entries: PostEntry[] = postsSource === "admin" ? cms.posts.map(fromCms) : localEntries;

/* Old block format -> Markdown (consecutive "- " items stay in one list) */
export function blocksToMarkdown(blocks: string[]) {
  return blocks.reduce((md, block, i) => {
    if (i === 0) return block;
    const list = block.startsWith("- ") && blocks[i - 1].startsWith("- ");
    return md + (list ? "\n" : "\n\n") + block;
  }, "");
}

export function getPosts(lang: Lang): Post[] {
  return entries.map(({ en, fr, imgAlt, ...rest }) => {
    const { content, body, readTime, ...text } = lang === "fr" ? fr : en;
    return {
      ...rest,
      ...text,
      readTime: readTime ?? rest.readTime,
      imgAlt: imgAlt?.[lang],
      body: body ?? blocksToMarkdown(content ?? []),
    };
  });
}

export const formatDate = (date: string, lang: Lang) =>
  new Date(date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

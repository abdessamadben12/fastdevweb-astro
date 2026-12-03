/*
  Markdown of the articles -> HTML with the site's classes (same look as before the admin).
  Internal links ("/services/seo") get the language prefix and the trailing slash.
*/
import { Marked, type Tokens } from "marked";
import type { Lang } from "../i18n/ui";
import { localizePath } from "../i18n/utils";

const LINK = "underline decoration-green decoration-2 underline-offset-4 font-medium hover:bg-green";
const TEXT = "text-[1.15rem] leading-relaxed";

const escapeAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export function renderMarkdown(markdown: string, lang: Lang): string {
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }: Tokens.Heading) {
        const cls = depth === 2 ? "mt-6" : depth === 3 ? "mt-2" : "mt-2";
        return `<h${depth} class="${cls}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
      paragraph({ tokens }: Tokens.Paragraph) {
        return `<p class="${TEXT}">${this.parser.parseInline(tokens)}</p>\n`;
      },
      list(token: Tokens.List) {
        const tag = token.ordered ? "ol" : "ul";
        const style = token.ordered ? "list-decimal" : "list-disc";
        const start = token.ordered && token.start !== 1 && token.start !== "" ? ` start="${token.start}"` : "";
        const items = token.items.map((item) => this.listitem(item)).join("");
        return `<${tag}${start} class="${style} pl-6 flex flex-col gap-3 ${TEXT} marker:text-dark">${items}</${tag}>\n`;
      },
      listitem(item: Tokens.ListItem) {
        // Tight lists render their text inline (no <p>), like the former renderer
        return `<li>${this.parser.parse(item.tokens, !!item.loose)}</li>`;
      },
      link({ href, title, tokens }: Tokens.Link) {
        const internal = href.startsWith("/");
        const url = internal ? localizePath(href, lang) : href;
        const external = !internal && /^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : "";
        const t = title ? ` title="${escapeAttr(title)}"` : "";
        return `<a href="${escapeAttr(url)}"${t}${external} class="${LINK}">${this.parser.parseInline(tokens)}</a>`;
      },
      image({ href, title, text }: Tokens.Image) {
        const t = title ? ` title="${escapeAttr(title)}"` : "";
        return `<img src="${escapeAttr(href)}" alt="${escapeAttr(text)}"${t} loading="lazy" decoding="async" class="w-full h-auto rounded-[30px] border border-dark my-2" />`;
      },
      blockquote({ tokens }: Tokens.Blockquote) {
        return `<blockquote class="border-l-4 border-green pl-5 italic">${this.parser.parse(tokens)}</blockquote>\n`;
      },
      table(token: Tokens.Table) {
        const cell = (c: Tokens.TableCell, tag: string) => `<${tag} class="border border-dark px-3 py-2 text-left">${this.parser.parseInline(c.tokens)}</${tag}>`;
        const head = `<tr>${token.header.map((c) => cell(c, "th")).join("")}</tr>`;
        const body = token.rows.map((r) => `<tr>${r.map((c) => cell(c, "td")).join("")}</tr>`).join("");
        return `<div class="overflow-x-auto"><table class="w-full border-collapse text-base"><thead class="bg-green">${head}</thead><tbody>${body}</tbody></table></div>\n`;
      },
    },
  });
  return marked.parse(markdown, { async: false }) as string;
}

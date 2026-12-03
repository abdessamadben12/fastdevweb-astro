/*
  Live SEO checklist of the article editor. Same rules as the weekly audit of the site,
  so what is green here stays green in the audit.
*/

export type Translation = {
    title: string;
    slug: string;
    seo_title: string;
    meta_description: string;
    focus_keyword: string;
    excerpt: string;
    body: string;
    read_time_minutes: number | null;
    noindex: boolean;
};

export type Check = { id: string; label: string; ok: boolean; warn?: boolean; help?: string };

const norm = (s: string) =>
    s
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[’']/g, ' ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

const STOP = new Set([
    'de',
    'du',
    'des',
    'la',
    'le',
    'les',
    'un',
    'une',
    'et',
    'en',
    'au',
    'aux',
    'a',
    'pour',
    'sur',
    'the',
    'of',
    'in',
    'for',
    'to',
    'and',
    'd',
    'l',
]);

/** "exact" phrase, "words" all significant words present, or "none" */
export function keywordMatch(text: string, keyword: string): 'exact' | 'words' | 'none' {
    const t = ` ${norm(text)} `;
    const k = norm(keyword);
    if (!k) return 'none';
    if (t.includes(` ${k} `)) return 'exact';
    const words = k.split(' ').filter((w) => w.length > 1 && !STOP.has(w));
    return words.length && words.every((w) => t.includes(` ${w} `) || t.includes(` ${w}s `)) ? 'words' : 'none';
}

export const BRAND_SUFFIX = ' | FastDevWeb';

/** <title> as the site writes it: "SEO title | FastDevWeb" when it fits in 60 characters */
export function effectiveTitle(t: Translation) {
    const base = (t.seo_title || t.title).trim();
    return `${base}${BRAND_SUFFIX}`.length > 60 ? base : `${base}${BRAND_SUFFIX}`;
}

export const effectiveDescription = (t: Translation) => (t.meta_description || t.excerpt).trim();

export function wordCount(markdown: string) {
    return markdown
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[#*_>`-]/g, ' ')
        .split(/\s+/)
        .filter(Boolean).length;
}

export function internalLinks(markdown: string) {
    return [...markdown.matchAll(/\[[^\]]+\]\((\/[^)\s]*)\)/g)].map((m) => m[1]);
}

export function seoChecks(t: Translation, faqCount: number, otherTitles: string[]): Check[] {
    const kw = t.focus_keyword.trim();
    const seoTitle = (t.seo_title || t.title).trim();
    const desc = effectiveDescription(t);
    const firstParagraph = t.body
        .split(/\n\s*\n/)
        .filter((b) => b.trim() && !b.trim().startsWith('#'))
        .slice(0, 1)
        .join(' ');
    const h2 = (t.body.match(/^##\s+\S/gm) || []).length;
    const links = internalLinks(t.body).length;
    const images = [...t.body.matchAll(/!\[([^\]]*)\]\(/g)];
    const words = wordCount(t.body);
    const match = (text: string) => keywordMatch(text, kw);
    const kwCheck = (id: string, label: string, text: string): Check => {
        const m = kw ? match(text) : 'none';
        return {
            id,
            label,
            ok: m !== 'none',
            warn: m === 'words',
            help: m === 'words' ? 'Les mots sont présents mais pas dans cet ordre.' : undefined,
        };
    };

    const checks: Check[] = [
        { id: 'kw', label: 'Mot-clé principal choisi', ok: kw.length > 0, help: 'La recherche Google que cet article doit gagner.' },
    ];
    if (kw) {
        checks.push(
            kwCheck('kw-title', 'Mot-clé dans le titre SEO', seoTitle),
            kwCheck('kw-h1', 'Mot-clé dans le titre H1', t.title),
            { id: 'kw-slug', label: "Mot-clé dans l'URL", ok: match(t.slug.replace(/-/g, ' ')) !== 'none' },
            kwCheck('kw-intro', 'Mot-clé dans le premier paragraphe', firstParagraph),
            kwCheck('kw-meta', 'Mot-clé dans la meta description', desc),
        );
    }
    checks.push(
        {
            id: 'title-length',
            label: 'Titre SEO de 60 caractères maximum',
            ok: seoTitle.length > 0 && seoTitle.length <= 60,
            help: `${seoTitle.length} caractères.`,
        },
        {
            id: 'meta-length',
            label: 'Meta description entre 70 et 155 caractères',
            ok: desc.length >= 70 && desc.length <= 155,
            warn: desc.length > 155 && desc.length <= 200,
            help: `${desc.length} caractères${t.meta_description ? '' : ' (le résumé est utilisé)'}.`,
        },
        { id: 'h2', label: 'Au moins 2 sous-titres H2', ok: h2 >= 2, help: `${h2} trouvé(s).` },
        { id: 'links', label: 'Au moins 3 liens internes', ok: links >= 3, help: `${links} lien(s) vers d'autres pages du site.` },
        { id: 'words', label: 'Au moins 600 mots', ok: words >= 600, warn: words >= 300 && words < 600, help: `${words} mots.` },
        {
            id: 'alt',
            label: 'Images avec texte alternatif',
            ok: images.every((m) => m[1].trim().length > 0),
            help: images.length ? `${images.length} image(s) dans le texte.` : 'Aucune image dans le texte.',
        },
        { id: 'faq', label: 'FAQ (2 questions ou plus)', ok: faqCount >= 2, help: 'Affichée sur la page et envoyée à Google (FAQPage).' },
        {
            id: 'unique',
            label: 'Titre SEO unique sur le site',
            ok: seoTitle.length > 0 && !otherTitles.includes(seoTitle.toLowerCase()),
        },
    );
    if (t.noindex) {
        checks.push({ id: 'noindex', label: 'Article indexable par Google', ok: false, help: 'Le noindex est activé : Google ne le montrera pas.' });
    }
    return checks;
}

export function score(checks: Check[]) {
    const points = checks.reduce((sum, c) => sum + (c.ok ? (c.warn ? 0.5 : 1) : 0), 0);
    return Math.round((points / checks.length) * 100);
}

import { Field } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { num, pct, pos } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type QueryRow } from '@/types';
import { Check, CircleAlert, Copy, LoaderCircle, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { type Faq } from './faq-editor';
import { effectiveDescription, effectiveTitle, score, seoChecks, type Translation } from './seo-checks';

type GscLocale = { path: string; clicks: number; impressions: number; queries: QueryRow[] };

const csrf = () => decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '');

export function SeoPanel({
    locale,
    t,
    setField,
    faqs,
    onAddFaq,
    onAppendBody,
    otherTitles,
    siteUrl,
    path,
    gsc,
    gscPeriod,
    aiEnabled,
    postId,
    errors,
}: {
    locale: string;
    t: Translation;
    setField: (field: keyof Translation, value: string | boolean | number | null) => void;
    faqs: Faq[];
    onAddFaq: (items: Faq[]) => void;
    onAppendBody: (markdown: string) => void;
    otherTitles: string[];
    siteUrl: string;
    path: string;
    gsc?: GscLocale;
    gscPeriod?: string;
    aiEnabled: boolean;
    postId?: number;
    errors: Record<string, string>;
}) {
    const checks = useMemo(() => seoChecks(t, faqs.filter((f) => f.question && f.answer).length, otherTitles), [t, faqs, otherTitles]);
    const value = score(checks);
    const title = effectiveTitle(t);
    const description = effectiveDescription(t);
    const e = (f: string) => errors[`translations.${locale}.${f}`];

    return (
        <div className="space-y-5">
            {/* Score */}
            <div className="flex items-center gap-3">
                <div
                    className={cn(
                        'flex size-12 items-center justify-center rounded-full text-sm font-semibold',
                        value >= 80 ? 'bg-emerald-100 text-emerald-800' : value >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800',
                    )}
                >
                    {value}
                </div>
                <div className="text-sm">
                    <p className="font-medium">{value >= 80 ? 'Bien optimisé' : value >= 50 ? 'À améliorer' : 'Peu optimisé'}</p>
                    <p className="text-muted-foreground text-xs">Score SEO de la version {locale.toUpperCase()}</p>
                </div>
            </div>

            <Field
                label="Mot-clé principal"
                htmlFor={`kw-${locale}`}
                help="La recherche Google que cet article doit gagner (un mot-clé = une page)."
                error={e('focus_keyword')}
            >
                <Input
                    id={`kw-${locale}`}
                    value={t.focus_keyword}
                    placeholder="ex. création site web maroc"
                    onChange={(ev) => setField('focus_keyword', ev.target.value)}
                />
            </Field>

            <ul className="space-y-1.5">
                {checks.map((c) => (
                    <li key={c.id} className="flex gap-2 text-sm">
                        {c.ok && !c.warn ? (
                            <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                        ) : c.ok && c.warn ? (
                            <CircleAlert className="mt-0.5 size-4 shrink-0 text-amber-500" />
                        ) : (
                            <X className="mt-0.5 size-4 shrink-0 text-red-500" />
                        )}
                        <span>
                            {c.label}
                            {c.help && <span className="text-muted-foreground block text-xs">{c.help}</span>}
                        </span>
                    </li>
                ))}
            </ul>

            <Field
                label="Titre SEO (balise title)"
                htmlFor={`st-${locale}`}
                count={t.seo_title.length}
                ideal={60}
                error={e('seo_title')}
                help="Vide = le titre H1 est utilisé."
            >
                <Input
                    id={`st-${locale}`}
                    value={t.seo_title}
                    maxLength={70}
                    onChange={(ev) => setField('seo_title', ev.target.value)}
                    placeholder={t.title}
                />
            </Field>
            <Field
                label="Meta description"
                htmlFor={`md-${locale}`}
                count={t.meta_description.length}
                ideal={155}
                error={e('meta_description')}
                help="Vide = le résumé est utilisé."
            >
                <Textarea
                    id={`md-${locale}`}
                    rows={3}
                    value={t.meta_description}
                    maxLength={300}
                    onChange={(ev) => setField('meta_description', ev.target.value)}
                    placeholder={t.excerpt}
                />
            </Field>

            {/* Google preview */}
            <div className="rounded-lg border bg-white p-3 dark:bg-zinc-950">
                <p className="text-muted-foreground mb-1 text-[11px] tracking-wide uppercase">Aperçu Google</p>
                <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">
                    {siteUrl.replace(/^https?:\/\//, '')} › {path.split('/').filter(Boolean).join(' › ')}
                </p>
                <p className="mt-0.5 line-clamp-1 text-[17px] leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">{title || 'Titre de l’article'}</p>
                <p className="mt-0.5 line-clamp-2 text-[13px] text-zinc-700 dark:text-zinc-300">
                    {description.length > 158 ? description.slice(0, 155) + '…' : description || 'Meta description…'}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <Field label="Temps de lecture (min)" htmlFor={`rt-${locale}`}>
                    <Input
                        id={`rt-${locale}`}
                        type="number"
                        min={1}
                        max={120}
                        value={t.read_time_minutes ?? ''}
                        placeholder="auto"
                        onChange={(ev) => setField('read_time_minutes', ev.target.value ? Number(ev.target.value) : null)}
                    />
                </Field>
                <div className="flex items-end gap-2 pb-2">
                    <Checkbox id={`ni-${locale}`} checked={t.noindex} onCheckedChange={(v) => setField('noindex', v === true)} />
                    <Label htmlFor={`ni-${locale}`} className="text-sm font-normal">
                        Masquer à Google (noindex)
                    </Label>
                </div>
            </div>

            {gsc && <GoogleData gsc={gsc} period={gscPeriod} onUseKeyword={(q) => setField('focus_keyword', q)} />}

            <LinkSuggestions locale={locale} terms={t.focus_keyword || t.title} postId={postId} />

            {aiEnabled && (
                <AiSuggestions
                    locale={locale}
                    t={t}
                    queries={gsc?.queries.map((q) => q.query!).filter(Boolean) ?? []}
                    setField={setField}
                    onAddFaq={onAddFaq}
                    onAppendBody={onAppendBody}
                />
            )}
        </div>
    );
}

function GoogleData({ gsc, period, onUseKeyword }: { gsc: GscLocale; period?: string; onUseKeyword: (q: string) => void }) {
    return (
        <div className="space-y-2">
            <p className="text-sm font-medium">Google (28 jours{period ? ` : ${period}` : ''})</p>
            <p className="text-muted-foreground text-xs">
                {num(gsc.clicks)} clics · {num(gsc.impressions)} impressions
            </p>
            {gsc.queries.length === 0 ? (
                <p className="text-muted-foreground text-xs">Pas encore de requêtes pour cette page.</p>
            ) : (
                <div className="max-h-64 overflow-y-auto rounded-md border">
                    <table className="w-full text-xs">
                        <thead className="bg-muted/50 text-muted-foreground sticky top-0">
                            <tr>
                                <th className="px-2 py-1 text-left font-medium">Requête</th>
                                <th className="px-2 py-1 text-right font-medium">Clics</th>
                                <th className="px-2 py-1 text-right font-medium">Impr.</th>
                                <th className="px-2 py-1 text-right font-medium">Pos.</th>
                            </tr>
                        </thead>
                        <tbody>
                            {gsc.queries.map((q) => (
                                <tr key={q.query} className="border-t">
                                    <td className="px-2 py-1">
                                        <button
                                            type="button"
                                            className="text-left hover:underline"
                                            title="Utiliser comme mot-clé principal"
                                            onClick={() => onUseKeyword(q.query!)}
                                        >
                                            {q.query}
                                        </button>
                                    </td>
                                    <td className="px-2 py-1 text-right tabular-nums">{num(q.clicks)}</td>
                                    <td className="px-2 py-1 text-right tabular-nums">{num(q.impressions)}</td>
                                    <td className="px-2 py-1 text-right tabular-nums">{pos(q.position)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <p className="text-muted-foreground text-[11px]">
                Reprenez ces mots exacts dans vos sous-titres et votre FAQ. CTR moyen : {pct(gsc.impressions ? gsc.clicks / gsc.impressions : 0)}.
            </p>
        </div>
    );
}

function LinkSuggestions({ locale, terms, postId }: { locale: string; terms: string; postId?: number }) {
    const [items, setItems] = useState<{ title: string; path: string; type: string }[]>([]);
    const [copied, setCopied] = useState<string | null>(null);

    useEffect(() => {
        if (terms.trim().length < 3) return setItems([]);
        const ctrl = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(`/posts/link-suggestions?locale=${locale}&q=${encodeURIComponent(terms)}&exclude=${postId ?? ''}`, {
                    headers: { Accept: 'application/json' },
                    signal: ctrl.signal,
                });
                setItems(await res.json());
            } catch {
                /* typing again cancels the request */
            }
        }, 500);
        return () => {
            clearTimeout(timer);
            ctrl.abort();
        };
    }, [locale, terms, postId]);

    if (!items.length) return null;

    return (
        <div className="space-y-2">
            <p className="text-sm font-medium">Liens internes suggérés</p>
            <ul className="space-y-1">
                {items.map((item) => {
                    const markdown = `[${item.title}](${item.path.replace(/^\/en(?=\/)/, '')})`;
                    return (
                        <li key={item.path} className="flex items-center gap-2 text-xs">
                            <span className="text-muted-foreground w-14 shrink-0">
                                {item.type === 'article' ? 'Article' : item.type === 'service' ? 'Service' : 'Page'}
                            </span>
                            <span className="flex-1 truncate" title={item.path}>
                                {item.title}
                            </span>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2"
                                onClick={() => {
                                    navigator.clipboard.writeText(markdown);
                                    setCopied(item.path);
                                    setTimeout(() => setCopied(null), 1500);
                                }}
                            >
                                {copied === item.path ? <Check /> : <Copy />}
                            </Button>
                        </li>
                    );
                })}
            </ul>
            <p className="text-muted-foreground text-[11px]">
                Copie le lien en Markdown, à coller dans le texte. Le préfixe /en est ajouté par le site.
            </p>
        </div>
    );
}

type AiTask = 'titles' | 'meta' | 'outline' | 'faq';
type AiResult = {
    titles?: string[];
    metas?: string[];
    h1?: string;
    sections?: { h2: string; h3?: string[]; note?: string }[];
    faq?: { q: string; a: string }[];
};

function AiSuggestions({
    locale,
    t,
    queries,
    setField,
    onAddFaq,
    onAppendBody,
}: {
    locale: string;
    t: Translation;
    queries: string[];
    setField: (field: keyof Translation, value: string) => void;
    onAddFaq: (items: Faq[]) => void;
    onAppendBody: (markdown: string) => void;
}) {
    const [loading, setLoading] = useState<AiTask | null>(null);
    const [result, setResult] = useState<AiResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const run = async (task: AiTask) => {
        setLoading(task);
        setError(null);
        setResult(null);
        const res = await fetch('/posts/suggest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': csrf() },
            body: JSON.stringify({
                task,
                locale,
                keyword: t.focus_keyword,
                title: t.title,
                excerpt: t.excerpt,
                body: t.body.slice(0, 6000),
                queries: queries.slice(0, 20),
            }),
        });
        const data = await res.json().catch(() => ({ message: 'Réponse illisible.' }));
        setLoading(null);
        if (!res.ok) return setError(data.message ?? 'Erreur.');
        setResult(data);
    };

    return (
        <div className="space-y-2 rounded-lg border border-dashed p-3">
            <p className="flex items-center gap-1.5 text-sm font-medium">
                <Sparkles className="size-4" /> Assistant IA
            </p>
            <p className="text-muted-foreground text-[11px]">Des propositions à relire et réécrire : rien n'est enregistré sans vous.</p>
            <div className="flex flex-wrap gap-1.5">
                {(
                    [
                        ['titles', 'Titres SEO'],
                        ['meta', 'Meta descriptions'],
                        ['outline', 'Plan'],
                        ['faq', 'FAQ'],
                    ] as [AiTask, string][]
                ).map(([task, label]) => (
                    <Button
                        key={task}
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={loading !== null || !t.focus_keyword}
                        onClick={() => run(task)}
                    >
                        {loading === task && <LoaderCircle className="animate-spin" />}
                        {label}
                    </Button>
                ))}
            </div>
            {!t.focus_keyword && <p className="text-muted-foreground text-xs">Choisissez d'abord un mot-clé principal.</p>}
            {error && <p className="text-xs text-red-600">{error}</p>}
            {result?.titles && <Proposals items={result.titles} onUse={(v) => setField('seo_title', v.slice(0, 70))} />}
            {result?.metas && <Proposals items={result.metas} onUse={(v) => setField('meta_description', v.slice(0, 300))} />}
            {result?.sections && (
                <div className="space-y-1 text-xs">
                    {result.h1 && <p className="font-medium">H1 : {result.h1}</p>}
                    {result.sections.map((s, i) => (
                        <div key={i}>
                            <p className="font-medium">## {s.h2}</p>
                            {s.h3?.map((h) => (
                                <p key={h} className="pl-3">
                                    ### {h}
                                </p>
                            ))}
                            {s.note && <p className="text-muted-foreground pl-3">{s.note}</p>}
                        </div>
                    ))}
                    <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                            onAppendBody(result.sections!.map((s) => `## ${s.h2}\n\n${(s.h3 ?? []).map((h) => `### ${h}\n\n`).join('')}`).join(''))
                        }
                    >
                        Ajouter ce plan à la fin du texte
                    </Button>
                </div>
            )}
            {result?.faq && (
                <div className="space-y-1.5 text-xs">
                    {result.faq.map((f, i) => (
                        <div key={i}>
                            <p className="font-medium">{f.q}</p>
                            <p className="text-muted-foreground">{f.a}</p>
                        </div>
                    ))}
                    <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => onAddFaq(result.faq!.map((f) => ({ question: f.q, answer: f.a })))}
                    >
                        Ajouter à la FAQ
                    </Button>
                </div>
            )}
        </div>
    );
}

function Proposals({ items, onUse }: { items: string[]; onUse: (v: string) => void }) {
    return (
        <ul className="space-y-1.5">
            {items.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs">
                    <span className="flex-1">
                        {item} <span className="text-muted-foreground">({item.length})</span>
                    </span>
                    <Button type="button" size="sm" variant="ghost" className="h-6 px-2" onClick={() => onUse(item)}>
                        Utiliser
                    </Button>
                </li>
            ))}
        </ul>
    );
}

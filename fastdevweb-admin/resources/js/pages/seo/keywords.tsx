import { Page, PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { num, pos } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { AlertTriangle, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

type Keyword = {
    id: number;
    keyword: string;
    locale: string;
    market: string;
    intent: string;
    priority: number;
    status: string;
    notes: string | null;
    target_post_id: number | null;
    target_path: string | null;
    target: string | null;
    target_title: string | null;
    clicks: number | null;
    impressions: number | null;
    position: number | null;
    ranking_pages: string[];
    shared_target: boolean;
};

type Props = {
    keywords: Keyword[];
    posts: { id: number; title: string }[];
    markets: { code: string; label: string }[];
    intents: string[];
    statuses: string[];
    period: string;
};

const INTENT_LABELS: Record<string, string> = {
    informational: 'Informationnelle',
    commercial: 'Commerciale',
    transactional: 'Transactionnelle (devis)',
    local: 'Local',
};
const STATUS_LABELS: Record<string, string> = { idea: 'Idée', planned: 'Prévu', in_progress: 'En rédaction', published: 'Publié' };

export default function Keywords({ keywords, posts, markets, intents, statuses, period }: Props) {
    const [editing, setEditing] = useState<Partial<Keyword> | null>(null);
    const [market, setMarket] = useState<string>('');
    const list = useMemo(() => keywords.filter((k) => !market || k.market === market), [keywords, market]);

    return (
        <AppLayout breadcrumbs={[{ title: 'Mots-clés', href: '/seo/keywords' }]}>
            <Head title="Plan de mots-clés" />
            <Page>
                <PageHeader
                    title="Plan de mots-clés"
                    description={`Un mot-clé = une page cible : c'est ce qui évite que vos pages se concurrencent sur Google. Position et clics : Search Console, ${period}, pour la requête exacte dans le marché choisi.`}
                    actions={
                        <Button onClick={() => setEditing({ locale: 'fr', market: 'MA', intent: 'commercial', priority: 3, status: 'idea' })}>
                            <Plus /> Ajouter un mot-clé
                        </Button>
                    }
                />
                <div className="flex gap-2">
                    {[{ code: '', label: 'Tous' }, ...markets].map((m) => (
                        <button
                            key={m.code}
                            onClick={() => setMarket(m.code)}
                            className={cn(
                                'rounded-md px-3 py-1.5 text-sm',
                                market === m.code ? 'bg-primary text-primary-foreground' : 'hover:bg-accent text-muted-foreground',
                            )}
                        >
                            {m.label}
                        </button>
                    ))}
                </div>
                <div className="border-sidebar-border/70 overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-muted-foreground text-left text-xs">
                            <tr>
                                <th className="px-4 py-2.5 font-medium">Mot-clé</th>
                                <th className="px-4 py-2.5 font-medium">Marché</th>
                                <th className="px-4 py-2.5 font-medium">Intention</th>
                                <th className="px-4 py-2.5 font-medium">Page cible</th>
                                <th className="px-4 py-2.5 text-right font-medium">Position</th>
                                <th className="px-4 py-2.5 text-right font-medium">Clics</th>
                                <th className="px-4 py-2.5 font-medium">Statut</th>
                                <th className="px-4 py-2.5" />
                            </tr>
                        </thead>
                        <tbody>
                            {list.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="text-muted-foreground px-4 py-6 text-center">
                                        Aucun mot-clé. Ajoutez ceux que vos clients tapent sur Google.
                                    </td>
                                </tr>
                            )}
                            {list.map((k) => {
                                const wrongPage = k.target && k.ranking_pages.length > 0 && !k.ranking_pages.includes(k.target);
                                return (
                                    <tr key={k.id} className="border-t align-top">
                                        <td className="px-4 py-2.5">
                                            <span className="font-medium">{k.keyword}</span>
                                            <span className="text-muted-foreground ml-1 text-xs">P{k.priority}</span>
                                        </td>
                                        <td className="px-4 py-2.5">
                                            {k.market} · {k.locale.toUpperCase()}
                                        </td>
                                        <td className="text-muted-foreground px-4 py-2.5">{INTENT_LABELS[k.intent]}</td>
                                        <td className="max-w-xs px-4 py-2.5">
                                            {k.target_post_id ? (
                                                <Link href={route('posts.edit', k.target_post_id)} className="hover:underline">
                                                    {k.target_title ?? k.target}
                                                </Link>
                                            ) : (
                                                <span className="font-mono text-xs">{k.target ?? '—'}</span>
                                            )}
                                            {k.shared_target && (
                                                <p className="mt-1 flex items-center gap-1 text-xs text-amber-700">
                                                    <AlertTriangle className="size-3" /> Plusieurs mots-clés principaux visent cette page.
                                                </p>
                                            )}
                                            {wrongPage && (
                                                <p className="mt-1 flex items-center gap-1 text-xs text-amber-700">
                                                    <AlertTriangle className="size-3" /> Google montre plutôt : {k.ranking_pages[0]}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-4 py-2.5 text-right tabular-nums">{pos(k.position)}</td>
                                        <td className="px-4 py-2.5 text-right tabular-nums">
                                            {num(k.clicks)}
                                            {k.impressions !== null && (
                                                <span className="text-muted-foreground block text-xs">{num(k.impressions)} impr.</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-2.5">{STATUS_LABELS[k.status]}</td>
                                        <td className="px-4 py-2.5 text-right whitespace-nowrap">
                                            <Button size="icon" variant="ghost" aria-label="Modifier" onClick={() => setEditing(k)}>
                                                <Pencil />
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                aria-label="Supprimer"
                                                onClick={() =>
                                                    confirm(`Retirer « ${k.keyword} » du plan ?`) &&
                                                    router.delete(route('seo.keywords.destroy', k.id), { preserveScroll: true })
                                                }
                                            >
                                                <Trash2 />
                                            </Button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </Page>
            {editing && (
                <KeywordDialog
                    keyword={editing}
                    posts={posts}
                    markets={markets}
                    intents={intents}
                    statuses={statuses}
                    onClose={() => setEditing(null)}
                />
            )}
        </AppLayout>
    );
}

function KeywordDialog({
    keyword,
    posts,
    markets,
    intents,
    statuses,
    onClose,
}: {
    keyword: Partial<Keyword>;
    posts: { id: number; title: string }[];
    markets: { code: string; label: string }[];
    intents: string[];
    statuses: string[];
    onClose: () => void;
}) {
    const form = useForm({
        keyword: keyword.keyword ?? '',
        locale: keyword.locale ?? 'fr',
        market: keyword.market ?? 'MA',
        intent: keyword.intent ?? 'commercial',
        target_post_id: keyword.target_post_id ?? null,
        target_path: keyword.target_path ?? '',
        priority: keyword.priority ?? 3,
        status: keyword.status ?? 'idea',
        notes: keyword.notes ?? '',
    });
    const select = 'border-input bg-background h-10 w-full rounded-md border px-3 text-sm';
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: onClose };
        if (keyword.id) form.put(route('seo.keywords.update', keyword.id), options);
        else form.post(route('seo.keywords.store'), options);
    };

    return (
        <Dialog open onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{keyword.id ? 'Modifier le mot-clé' : 'Nouveau mot-clé'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-3">
                    <div className="grid gap-1.5">
                        <Label htmlFor="kw">Mot-clé (tel que tapé sur Google)</Label>
                        <Input
                            id="kw"
                            value={form.data.keyword}
                            onChange={(e) => form.setData('keyword', e.target.value)}
                            placeholder="création site web casablanca"
                        />
                        {form.errors.keyword && <p className="text-xs text-red-600">{form.errors.keyword}</p>}
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        <div className="grid gap-1.5">
                            <Label>Marché</Label>
                            <select className={select} value={form.data.market} onChange={(e) => form.setData('market', e.target.value)}>
                                {markets.map((m) => (
                                    <option key={m.code} value={m.code}>
                                        {m.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="grid gap-1.5">
                            <Label>Langue</Label>
                            <select className={select} value={form.data.locale} onChange={(e) => form.setData('locale', e.target.value)}>
                                <option value="fr">FR</option>
                                <option value="en">EN</option>
                            </select>
                        </div>
                        <div className="grid gap-1.5">
                            <Label>Priorité</Label>
                            <select className={select} value={form.data.priority} onChange={(e) => form.setData('priority', Number(e.target.value))}>
                                {[1, 2, 3, 4, 5].map((p) => (
                                    <option key={p} value={p}>
                                        {p === 1 ? '1 (haute)' : p}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="grid gap-1.5">
                            <Label>Intention</Label>
                            <select className={select} value={form.data.intent} onChange={(e) => form.setData('intent', e.target.value)}>
                                {intents.map((i) => (
                                    <option key={i} value={i}>
                                        {INTENT_LABELS[i]}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="grid gap-1.5">
                            <Label>Statut</Label>
                            <select className={select} value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                {statuses.map((s) => (
                                    <option key={s} value={s}>
                                        {STATUS_LABELS[s]}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="grid gap-1.5">
                        <Label>Page cible : un article…</Label>
                        <select
                            className={select}
                            value={form.data.target_post_id ?? ''}
                            onChange={(e) => form.setData('target_post_id', e.target.value ? Number(e.target.value) : null)}
                        >
                            <option value="">— aucun —</option>
                            {posts.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.title}
                                </option>
                            ))}
                        </select>
                    </div>
                    {!form.data.target_post_id && (
                        <div className="grid gap-1.5">
                            <Label>… ou une autre page du site</Label>
                            <Input
                                value={form.data.target_path}
                                onChange={(e) => form.setData('target_path', e.target.value)}
                                placeholder="/tarifs/ ou /services/seo/"
                            />
                            {form.errors.target_path && <p className="text-xs text-red-600">{form.errors.target_path}</p>}
                        </div>
                    )}
                    <div className="grid gap-1.5">
                        <Label>Notes</Label>
                        <Textarea rows={2} value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} />
                    </div>
                    <Button type="submit" disabled={form.processing} className="justify-self-start">
                        Enregistrer
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}

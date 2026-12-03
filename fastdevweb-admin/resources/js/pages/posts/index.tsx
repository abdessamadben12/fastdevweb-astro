import { EmptyState, Page, PageHeader } from '@/components/admin/page-header';
import { Pagination } from '@/components/admin/pagination';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { date, num } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type Paginated } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ExternalLink, FileText, Plus, Star } from 'lucide-react';
import { useState } from 'react';

type Row = {
    id: number;
    title: string;
    status: string;
    is_live: boolean;
    is_featured: boolean;
    published_at: string | null;
    updated_at: string | null;
    deleted_at: string | null;
    category: string | null;
    author: string | null;
    locales: Record<string, boolean>;
    focus_keyword: string | null;
    clicks_28d: number;
    impressions_28d: number;
    url: string | null;
};

type Props = {
    posts: Paginated<Row>;
    filters: { status: string; q: string; category: string | null };
    categories: { id: number; name: string }[];
    counts: Record<string, number>;
    hasGsc: boolean;
};

const STATUS_TABS = [
    ['', 'Tous', 'all'],
    ['draft', 'Brouillons', 'draft'],
    ['scheduled', 'Planifiés', 'scheduled'],
    ['published', 'Publiés', 'published'],
    ['trash', 'Corbeille', 'trash'],
] as const;

export default function PostsIndex({ posts, filters, categories, counts, hasGsc }: Props) {
    const [q, setQ] = useState(filters.q ?? '');
    const go = (params: Record<string, string | null>) =>
        router.get(route('posts.index'), { ...filters, ...params }, { preserveState: true, preserveScroll: true, replace: true });

    return (
        <AppLayout breadcrumbs={[{ title: 'Articles', href: '/posts' }]}>
            <Head title="Articles" />
            <Page>
                <PageHeader
                    title="Articles"
                    description="Chaque article existe en français et en anglais. Une publication reconstruit le site en environ 2 minutes."
                    actions={
                        <Button asChild>
                            <Link href={route('posts.create')}>
                                <Plus /> Nouvel article
                            </Link>
                        </Button>
                    }
                />

                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap gap-1">
                        {STATUS_TABS.map(([value, label, key]) => (
                            <button
                                key={key}
                                onClick={() => go({ status: value, page: null })}
                                className={cn(
                                    'rounded-md px-3 py-1.5 text-sm',
                                    (filters.status ?? '') === value ? 'bg-primary text-primary-foreground' : 'hover:bg-accent text-muted-foreground',
                                )}
                            >
                                {label} <span className="opacity-70">({counts[key] ?? 0})</span>
                            </button>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <select
                            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                            value={filters.category ?? ''}
                            onChange={(e) => go({ category: e.target.value || null, page: null })}
                            aria-label="Catégorie"
                        >
                            <option value="">Toutes les catégories</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                go({ q, page: null });
                            }}
                        >
                            <Input placeholder="Rechercher un titre ou une URL…" value={q} onChange={(e) => setQ(e.target.value)} className="w-64" />
                        </form>
                    </div>
                </div>

                {posts.data.length === 0 ? (
                    <EmptyState icon={FileText} title="Aucun article">
                        {filters.q || filters.status
                            ? 'Aucun résultat pour ces filtres.'
                            : 'Créez votre premier article ou importez les articles existants (php artisan blog:import).'}
                    </EmptyState>
                ) : (
                    <div className="border-sidebar-border/70 overflow-x-auto rounded-xl border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-muted-foreground text-left text-xs">
                                <tr>
                                    <th className="px-4 py-2.5 font-medium">Titre</th>
                                    <th className="px-4 py-2.5 font-medium">Statut</th>
                                    <th className="px-4 py-2.5 font-medium">Langues</th>
                                    <th className="px-4 py-2.5 font-medium">Catégorie</th>
                                    <th className="px-4 py-2.5 font-medium">Date</th>
                                    {hasGsc && <th className="px-4 py-2.5 text-right font-medium">Clics Google (28 j)</th>}
                                    <th className="px-4 py-2.5" />
                                </tr>
                            </thead>
                            <tbody>
                                {posts.data.map((p) => (
                                    <tr key={p.id} className="hover:bg-muted/30 border-t">
                                        <td className="max-w-md px-4 py-3">
                                            {p.deleted_at ? (
                                                <span className="font-medium">{p.title}</span>
                                            ) : (
                                                <Link href={route('posts.edit', p.id)} className="font-medium hover:underline">
                                                    {p.is_featured && <Star className="mr-1 inline size-3.5 fill-amber-400 text-amber-400" />}
                                                    {p.title}
                                                </Link>
                                            )}
                                            {p.focus_keyword && (
                                                <p className="text-muted-foreground mt-0.5 truncate text-xs">Mot-clé : {p.focus_keyword}</p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={p.deleted_at ? 'archived' : p.status} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-1">
                                                {Object.entries(p.locales).map(([l, ok]) => (
                                                    <span
                                                        key={l}
                                                        className={cn(
                                                            'rounded px-1.5 py-0.5 text-[11px] font-medium',
                                                            ok ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-100 text-zinc-400 line-through',
                                                        )}
                                                    >
                                                        {l.toUpperCase()}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="text-muted-foreground px-4 py-3">{p.category ?? '—'}</td>
                                        <td className="text-muted-foreground px-4 py-3 whitespace-nowrap">{date(p.published_at ?? p.updated_at)}</td>
                                        {hasGsc && (
                                            <td className="px-4 py-3 text-right tabular-nums">
                                                {num(p.clicks_28d)}
                                                <span className="text-muted-foreground block text-xs">{num(p.impressions_28d)} impr.</span>
                                            </td>
                                        )}
                                        <td className="px-4 py-3 text-right">
                                            {p.deleted_at ? (
                                                <Button size="sm" variant="outline" onClick={() => router.post(route('posts.restore', p.id))}>
                                                    Restaurer
                                                </Button>
                                            ) : (
                                                p.url && (
                                                    <a
                                                        href={p.url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="text-muted-foreground hover:text-foreground"
                                                        title="Voir sur le site"
                                                    >
                                                        <ExternalLink className="size-4" />
                                                    </a>
                                                )
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pagination links={posts.links} />
            </Page>
        </AppLayout>
    );
}

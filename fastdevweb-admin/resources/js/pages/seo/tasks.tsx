import { EmptyState, Page, PageHeader } from '@/components/admin/page-header';
import { Pagination } from '@/components/admin/pagination';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { date, num, pct, pos } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type Paginated } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ChevronDown, ExternalLink, ListChecks, TrendingUp } from 'lucide-react';
import { useState } from 'react';

type Task = {
    id: number;
    type: string;
    type_label: string;
    title: string;
    post: { id: number; title: string } | null;
    page_path: string | null;
    query: string | null;
    market: string | null;
    evidence: Record<string, unknown>;
    recommendation: string;
    estimated_gain_clicks: number | null;
    priority_score: number;
    status: string;
    assignee: string | null;
    done_at: string | null;
    created_at: string;
    baseline: number | null;
    result: number | null;
    measured_at: string | null;
    stale: boolean;
};

type Props = {
    tasks: Paginated<Task>;
    filters: { status: string; type: string | null; market: string | null };
    types: Record<string, string>;
    markets: string[];
    counts: { todo: number; done: number; dismissed: number };
    impact: { measured: number; gain: number };
    siteUrl: string;
};

const TYPE_COLORS: Record<string, string> = {
    striking_distance: 'bg-violet-100 text-violet-800',
    low_ctr: 'bg-sky-100 text-sky-800',
    decay: 'bg-orange-100 text-orange-800',
    cannibalization: 'bg-pink-100 text-pink-800',
    content_gap: 'bg-lime-100 text-lime-800',
    not_indexed: 'bg-red-100 text-red-800',
    technical: 'bg-zinc-200 text-zinc-800',
    internal_links: 'bg-teal-100 text-teal-800',
};

export default function Tasks({ tasks, filters, types, markets, counts, impact, siteUrl }: Props) {
    const go = (params: Record<string, string | null>) =>
        router.get(route('seo.tasks'), { ...filters, ...params, page: null }, { preserveState: true, preserveScroll: true, replace: true });

    return (
        <AppLayout breadcrumbs={[{ title: 'Tâches SEO', href: '/seo/tasks' }]}>
            <Head title="Tâches SEO" />
            <Page>
                <PageHeader
                    title="Tâches SEO"
                    description="Créées chaque lundi à partir de vos données Google, classées par gain estimé. Faites les premières de la liste : 1 à 2 heures par semaine suffisent. Une tâche marquée « faite » est mesurée 28 jours plus tard."
                />
                {impact.measured > 0 && (
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                        <TrendingUp className="size-5" />
                        {impact.measured} tâche{impact.measured > 1 ? 's' : ''} mesurée{impact.measured > 1 ? 's' : ''} :{' '}
                        {impact.gain >= 0 ? '+' : ''}
                        {num(impact.gain)} clics sur 28 jours par rapport à avant.
                    </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                    {(
                        [
                            ['todo', `À faire (${counts.todo})`],
                            ['done', `Faites (${counts.done})`],
                            ['dismissed', `Ignorées (${counts.dismissed})`],
                        ] as const
                    ).map(([value, label]) => (
                        <button
                            key={value}
                            onClick={() => go({ status: value })}
                            className={cn(
                                'rounded-md px-3 py-1.5 text-sm',
                                filters.status === value ? 'bg-primary text-primary-foreground' : 'hover:bg-accent text-muted-foreground',
                            )}
                        >
                            {label}
                        </button>
                    ))}
                    <select
                        className="border-input bg-background ml-auto h-9 rounded-md border px-2 text-sm"
                        value={filters.type ?? ''}
                        onChange={(e) => go({ type: e.target.value || null })}
                        aria-label="Type"
                    >
                        <option value="">Tous les types</option>
                        {Object.entries(types).map(([k, v]) => (
                            <option key={k} value={k}>
                                {v}
                            </option>
                        ))}
                    </select>
                    <select
                        className="border-input bg-background h-9 rounded-md border px-2 text-sm"
                        value={filters.market ?? ''}
                        onChange={(e) => go({ market: e.target.value || null })}
                        aria-label="Marché"
                    >
                        <option value="">Tous les marchés</option>
                        {markets.map((m) => (
                            <option key={m} value={m}>
                                {m === 'MA' ? 'Maroc' : m === 'FR' ? 'France' : m}
                            </option>
                        ))}
                    </select>
                </div>

                {tasks.data.length === 0 ? (
                    <EmptyState icon={ListChecks} title="Aucune tâche ici">
                        Les tâches apparaissent après l'import Search Console et l'analyse du lundi (ou « Recalculer les tâches » sur la page Trafic
                        Google).
                    </EmptyState>
                ) : (
                    <div className="space-y-3">
                        {tasks.data.map((t) => (
                            <TaskCard key={t.id} task={t} siteUrl={siteUrl} />
                        ))}
                    </div>
                )}
                <Pagination links={tasks.links} />
            </Page>
        </AppLayout>
    );
}

function TaskCard({ task, siteUrl }: { task: Task; siteUrl: string }) {
    const [open, setOpen] = useState(false);
    const setStatus = (status: string) => router.patch(route('seo.tasks.update', task.id), { status }, { preserveScroll: true });
    const ev = task.evidence as Record<string, number | string | string[] | Record<string, unknown>[] | undefined>;
    const measuredDiff = task.result !== null && task.baseline !== null ? task.result - task.baseline : null;

    return (
        <div className={cn('rounded-xl border p-4', task.status === 'in_progress' && 'border-sky-300')}>
            <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', TYPE_COLORS[task.type])}>{task.type_label}</span>
                        {task.market && <span className="text-muted-foreground text-xs">{task.market === 'MA' ? 'Maroc' : 'France'}</span>}
                        <StatusBadge status={task.status} />
                        {task.stale && <span className="text-muted-foreground text-xs">Plus détectée à la dernière analyse</span>}
                    </div>
                    <p className="font-medium">{task.title}</p>
                    <p className="text-muted-foreground text-sm">{task.recommendation}</p>
                </div>
                <div className="text-right">
                    {task.estimated_gain_clicks ? (
                        <p className="text-sm font-semibold text-emerald-700">+{num(task.estimated_gain_clicks)} clics/mois</p>
                    ) : null}
                    <p className="text-muted-foreground text-xs">créée le {date(task.created_at)}</p>
                </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
                {task.status !== 'in_progress' && task.status !== 'done' && (
                    <Button size="sm" variant="outline" onClick={() => setStatus('in_progress')}>
                        Commencer
                    </Button>
                )}
                {task.status !== 'done' && (
                    <Button size="sm" onClick={() => setStatus('done')}>
                        Marquer comme faite
                    </Button>
                )}
                {(task.status === 'open' || task.status === 'in_progress') && (
                    <Button size="sm" variant="ghost" onClick={() => setStatus('dismissed')}>
                        Ignorer
                    </Button>
                )}
                {(task.status === 'done' || task.status === 'dismissed') && (
                    <Button size="sm" variant="ghost" onClick={() => setStatus('open')}>
                        Rouvrir
                    </Button>
                )}
                {task.post && (
                    <Button size="sm" variant="outline" asChild>
                        <Link href={route('posts.edit', task.post.id)}>Ouvrir l'article</Link>
                    </Button>
                )}
                {task.page_path && (
                    <a
                        href={`${siteUrl}${task.page_path}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-muted-foreground inline-flex items-center gap-1 text-xs hover:underline"
                    >
                        {task.page_path} <ExternalLink className="size-3" />
                    </a>
                )}
                <button type="button" className="text-muted-foreground ml-auto inline-flex items-center gap-1 text-xs" onClick={() => setOpen(!open)}>
                    Données <ChevronDown className={cn('size-3 transition-transform', open && 'rotate-180')} />
                </button>
            </div>

            {task.status === 'done' && (
                <p className="mt-2 text-xs">
                    {task.measured_at ? (
                        <span className={cn(measuredDiff! >= 0 ? 'text-emerald-700' : 'text-red-700')}>
                            Résultat : {num(task.baseline)} → {num(task.result)} clics sur 28 jours ({measuredDiff! >= 0 ? '+' : ''}
                            {num(measuredDiff)}).
                        </span>
                    ) : (
                        <span className="text-muted-foreground">
                            Faite le {date(task.done_at)} · {num(task.baseline)} clics les 28 jours d'avant · mesure automatique dans 28 jours.
                        </span>
                    )}
                </p>
            )}

            {open && (
                <div className="bg-muted/40 mt-3 rounded-lg p-3 text-xs">
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-4">
                        {ev.impressions !== undefined && <Item label="Impressions" value={num(ev.impressions as number)} />}
                        {ev.clicks !== undefined && <Item label="Clics" value={num(ev.clicks as number)} />}
                        {ev.ctr !== undefined && <Item label="CTR" value={pct(ev.ctr as number)} />}
                        {ev.expected_ctr !== undefined && <Item label="CTR attendu" value={pct(ev.expected_ctr as number)} />}
                        {ev.position !== undefined && <Item label="Position" value={pos(ev.position as number)} />}
                        {ev.best_position !== undefined && <Item label="Meilleure position" value={pos(ev.best_position as number)} />}
                        {ev.previous_clicks !== undefined && <Item label="Clics avant" value={num(ev.previous_clicks as number)} />}
                        {ev.current_clicks !== undefined && <Item label="Clics maintenant" value={num(ev.current_clicks as number)} />}
                        {ev.index_status !== undefined && <Item label="État Google" value={String(ev.index_status)} />}
                        {ev.period !== undefined && <Item label="Période" value={String(ev.period)} />}
                    </dl>
                    {Array.isArray(ev.top_queries) && ev.top_queries.length > 0 && (
                        <p className="mt-2">Requêtes principales : {(ev.top_queries as string[]).join(', ')}</p>
                    )}
                    {Array.isArray(ev.pages) && (
                        <ul className="mt-2 space-y-0.5">
                            {(ev.pages as { page_path: string; impressions: number; position: number }[]).map((p) => (
                                <li key={p.page_path}>
                                    {p.page_path} : {num(p.impressions)} impressions, position {pos(p.position)}
                                </li>
                            ))}
                        </ul>
                    )}
                    {Array.isArray(ev.suggested_sources) && (
                        <ul className="mt-2 space-y-0.5">
                            {(ev.suggested_sources as { post_id: number; title: string }[]).map((s) => (
                                <li key={s.post_id}>
                                    Lien à ajouter depuis :{' '}
                                    <Link href={route('posts.edit', s.post_id)} className="underline">
                                        {s.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                    {Array.isArray(ev.issues) && <p className="mt-2">Codes : {(ev.issues as string[]).join(', ')}</p>}
                </div>
            )}
        </div>
    );
}

function Item({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
        </div>
    );
}

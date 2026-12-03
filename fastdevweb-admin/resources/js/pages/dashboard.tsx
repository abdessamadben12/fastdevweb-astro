import { TrafficChart } from '@/components/admin/line-chart';
import { Page, PageHeader } from '@/components/admin/page-header';
import { StatCard } from '@/components/admin/stat-card';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { date, num, pos, relative } from '@/lib/format';
import { type SharedData, type Totals } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Plus } from 'lucide-react';

type PostRow = { id: number; title: string; status: string; published_at: string | null; updated_at: string | null };

type Props = {
    traffic: {
        period: string;
        markets: { code: string; label: string; current: Totals; previous: Totals }[];
        daily: { date: string; clicks: number; impressions: number }[];
    } | null;
    gscConfigured: boolean;
    tasks: { id: number; type: string; title: string; estimated_gain_clicks: number | null; market: string | null; status: string }[];
    openTasks: number;
    recent: PostRow[];
    drafts: PostRow[];
    scheduled: PostRow[];
    lastDeploy: {
        id: number;
        status: string;
        reason: string;
        created_at: string;
        finished_at: string | null;
        github_run_url: string | null;
        error: string | null;
    } | null;
    activity: { id: number; action: string; description: string | null; user: string | null; created_at: string }[];
    counts: { published: number; drafts: number; scheduled: number };
};

const ACTIONS: Record<string, string> = {
    'post.created': 'a créé',
    'post.updated': 'a modifié',
    'post.published': 'a publié',
    'post.unpublished': 'a dépublié',
    'post.deleted': 'a supprimé',
    'post.revision_restored': 'a restauré une version de',
    'user.login': "s'est connecté",
    'seo_task.done': 'a terminé la tâche',
    'seo_task.in_progress': 'a commencé la tâche',
    'seo_task.dismissed': 'a ignoré la tâche',
    'settings.updated': 'a modifié les paramètres',
};

export default function Dashboard(props: Props) {
    const { auth } = usePage<SharedData>().props;
    const { traffic } = props;

    return (
        <AppLayout breadcrumbs={[{ title: 'Tableau de bord', href: '/dashboard' }]}>
            <Head title="Tableau de bord" />
            <Page>
                <PageHeader
                    title={`Bonjour ${auth.user.name.split(' ')[0]}`}
                    description={`${props.counts.published} articles publiés · ${props.counts.drafts} brouillons · ${props.counts.scheduled} planifiés`}
                    actions={
                        <Button asChild>
                            <Link href={route('posts.create')}>
                                <Plus /> Nouvel article
                            </Link>
                        </Button>
                    }
                />

                {traffic ? (
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-base">Trafic Google · 7 derniers jours ({traffic.period})</CardTitle>
                            <Link href={route('seo.index')} className="text-muted-foreground text-sm hover:underline">
                                Détails
                            </Link>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-3 sm:grid-cols-3">
                                {traffic.markets.map((m) => (
                                    <StatCard
                                        key={m.code}
                                        label={`${m.label} · clics`}
                                        value={num(m.current.clicks)}
                                        current={m.current.clicks}
                                        previous={m.previous.clicks}
                                        hint={`${num(m.current.impressions)} impressions · position ${pos(m.current.position)}`}
                                    />
                                ))}
                            </div>
                            <TrafficChart data={traffic.daily} height={150} />
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardContent className="flex flex-col gap-2 py-6 text-sm">
                            <p className="font-medium">Branchez Google Search Console pour voir votre trafic et recevoir vos tâches SEO.</p>
                            <p className="text-muted-foreground">
                                {props.gscConfigured
                                    ? 'La connexion est prête : lancez le premier import depuis la page Trafic Google.'
                                    : 'Ajoutez la clé du compte de service dans Paramètres, puis lancez le premier import.'}
                            </p>
                            <div>
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={props.gscConfigured ? route('seo.index') : '/parametres'}>
                                        {props.gscConfigured ? 'Trafic Google' : 'Paramètres'}
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-base">À faire cette semaine pour gagner du trafic</CardTitle>
                            <Link href={route('seo.tasks')} className="text-muted-foreground text-sm hover:underline">
                                {props.openTasks} tâche{props.openTasks > 1 ? 's' : ''}
                            </Link>
                        </CardHeader>
                        <CardContent>
                            {props.tasks.length === 0 ? (
                                <p className="text-muted-foreground text-sm">
                                    Aucune tâche ouverte. Les tâches sont créées chaque lundi à partir de vos données Google.
                                </p>
                            ) : (
                                <ul className="divide-y">
                                    {props.tasks.map((t) => (
                                        <li key={t.id} className="flex items-center gap-3 py-2.5 text-sm">
                                            <span className="flex-1">{t.title}</span>
                                            {t.estimated_gain_clicks ? (
                                                <span className="text-xs whitespace-nowrap text-emerald-700">
                                                    +{num(t.estimated_gain_clicks)} clics/mois
                                                </span>
                                            ) : null}
                                            {t.market && <span className="text-muted-foreground text-xs">{t.market}</span>}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Articles</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <PostList title="Planifiés" posts={props.scheduled} empty="Aucun article planifié." />
                            <PostList title="Brouillons" posts={props.drafts} empty="Aucun brouillon." />
                            <PostList title="Derniers publiés" posts={props.recent} empty="Aucun article publié." />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-base">Dernière mise à jour du site</CardTitle>
                            {auth.user.role === 'admin' && (
                                <Link href={route('deploys.index')} className="text-muted-foreground text-sm hover:underline">
                                    Historique
                                </Link>
                            )}
                        </CardHeader>
                        <CardContent className="text-sm">
                            {props.lastDeploy ? (
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2">
                                        <StatusBadge status={props.lastDeploy.status} />
                                        <span className="text-muted-foreground">{relative(props.lastDeploy.created_at)}</span>
                                    </div>
                                    <p>{props.lastDeploy.reason}</p>
                                    {props.lastDeploy.error && <p className="text-red-600">{props.lastDeploy.error}</p>}
                                    {props.lastDeploy.github_run_url && (
                                        <a
                                            href={props.lastDeploy.github_run_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-muted-foreground underline"
                                        >
                                            Voir sur GitHub
                                        </a>
                                    )}
                                </div>
                            ) : (
                                <p className="text-muted-foreground">Pas encore de reconstruction depuis l'admin.</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Activité récente</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2 text-sm">
                                {props.activity.map((a) => (
                                    <li key={a.id} className="flex gap-2">
                                        <span className="text-muted-foreground w-24 shrink-0 text-xs">{relative(a.created_at)}</span>
                                        <span>
                                            <span className="font-medium">{a.user ?? 'Système'}</span> {ACTIONS[a.action] ?? a.action}
                                            {a.description && !a.action.startsWith('user.') ? ` « ${a.description} »` : ''}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </Page>
        </AppLayout>
    );
}

function PostList({ title, posts, empty }: { title: string; posts: PostRow[]; empty: string }) {
    return (
        <div>
            <p className="text-muted-foreground mb-1 text-xs font-medium uppercase">{title}</p>
            {posts.length === 0 ? (
                <p className="text-muted-foreground">{empty}</p>
            ) : (
                <ul className="space-y-1">
                    {posts.map((p) => (
                        <li key={p.id} className="flex items-center gap-2">
                            <Link href={route('posts.edit', p.id)} className="flex-1 truncate hover:underline">
                                {p.title}
                            </Link>
                            <span className="text-muted-foreground text-xs whitespace-nowrap">{date(p.published_at ?? p.updated_at)}</span>
                            <ArrowRight className="text-muted-foreground size-3" />
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

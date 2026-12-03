import { TrafficChart } from '@/components/admin/line-chart';
import { EmptyState, Page, PageHeader } from '@/components/admin/page-header';
import { StatCard } from '@/components/admin/stat-card';
import { Tabs } from '@/components/admin/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { date, num, pct, pos } from '@/lib/format';
import { type QueryRow, type SharedData, type Totals } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Download, LoaderCircle, Search } from 'lucide-react';

type Step = { running: boolean; last: { at: string; ok: boolean; output: string } | null };

type Props = {
    market: string;
    markets: { code: string; label: string }[];
    data: {
        period: string;
        markets: { code: string; label: string; current: Totals; previous: Totals }[];
        daily: { date: string; clicks: number; impressions: number }[];
        topQueries: QueryRow[];
        topPages: QueryRow[];
        newQueries: QueryRow[];
    } | null;
    configured: boolean;
    lastDate: string | null;
    steps: Record<'import' | 'audit' | 'opportunities', Step>;
};

export default function SeoIndex({ market, markets, data, configured, lastDate, steps }: Props) {
    const { auth, siteUrl } = usePage<SharedData>().props;
    const isAdmin = auth.user.role === 'admin';
    const run = (step: string, initial = false) => router.post(route('seo.run'), { step, initial }, { preserveScroll: true });

    return (
        <AppLayout breadcrumbs={[{ title: 'Trafic Google', href: '/seo' }]}>
            <Head title="Trafic Google" />
            <Page>
                <PageHeader
                    title="Trafic Google"
                    description={
                        lastDate
                            ? `Données Search Console jusqu'au ${date(lastDate)} (Google publie ses chiffres avec 2 à 3 jours de retard). Import automatique chaque jour à 6 h.`
                            : 'Les données de Google Search Console apparaîtront ici après le premier import.'
                    }
                    actions={
                        isAdmin && (
                            <>
                                <Button variant="outline" disabled={!configured || steps.import.running} onClick={() => run('import', !lastDate)}>
                                    {steps.import.running ? <LoaderCircle className="animate-spin" /> : <Download />}
                                    {lastDate ? 'Importer maintenant' : 'Premier import (16 mois)'}
                                </Button>
                                <Button variant="outline" disabled={!lastDate || steps.opportunities.running} onClick={() => run('opportunities')}>
                                    {steps.opportunities.running && <LoaderCircle className="animate-spin" />}
                                    Recalculer les tâches
                                </Button>
                            </>
                        )
                    }
                />
                {steps.import.last && !steps.import.last.ok && (
                    <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                        Dernier import en erreur : {steps.import.last.output}
                    </p>
                )}

                {!data ? (
                    <EmptyState icon={Search} title={configured ? 'Lancez le premier import' : 'Search Console n’est pas encore connecté'}>
                        {configured ? (
                            'Le premier import récupère les 16 derniers mois (quelques minutes).'
                        ) : (
                            <>
                                Ajoutez la clé du compte de service dans{' '}
                                <Link href="/parametres" className="underline">
                                    Paramètres
                                </Link>
                                .
                            </>
                        )}
                    </EmptyState>
                ) : (
                    <>
                        <div className="grid gap-3 md:grid-cols-3">
                            {data.markets.map((m) => (
                                <Card key={m.code}>
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm">{m.label} · 28 jours</CardTitle>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-2 gap-2">
                                        <StatCard
                                            label="Clics"
                                            value={num(m.current.clicks)}
                                            current={m.current.clicks}
                                            previous={m.previous.clicks}
                                        />
                                        <StatCard
                                            label="Impressions"
                                            value={num(m.current.impressions)}
                                            current={m.current.impressions}
                                            previous={m.previous.impressions}
                                        />
                                        <StatCard label="CTR" value={pct(m.current.ctr)} current={m.current.ctr} previous={m.previous.ctr} />
                                        <StatCard
                                            label="Position"
                                            value={pos(m.current.position)}
                                            current={m.current.position}
                                            previous={m.previous.position}
                                            lowerIsBetter
                                        />
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                        <p className="text-muted-foreground -mt-3 text-xs">Période : {data.period}, comparée aux 28 jours précédents.</p>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between gap-3 pb-2">
                                <CardTitle className="text-base">90 derniers jours</CardTitle>
                                <Tabs
                                    value={market}
                                    onChange={(m) => router.get(route('seo.index'), { market: m }, { preserveScroll: true, preserveState: true })}
                                    items={[{ value: 'ALL', label: 'Tous pays' }, ...markets.map((m) => ({ value: m.code, label: m.label }))]}
                                />
                            </CardHeader>
                            <CardContent>
                                <TrafficChart data={data.daily} />
                            </CardContent>
                        </Card>

                        <div className="grid gap-6 xl:grid-cols-2">
                            <QueryTable title="Meilleures requêtes (28 jours)" rows={data.topQueries} kind="query" />
                            <QueryTable title="Meilleures pages (28 jours)" rows={data.topPages} kind="page" siteUrl={siteUrl} />
                            <QueryTable title="Nouvelles requêtes ce mois-ci" rows={data.newQueries} kind="query" empty="Aucune nouvelle requête." />
                        </div>
                    </>
                )}
            </Page>
        </AppLayout>
    );
}

function QueryTable({
    title,
    rows,
    kind,
    siteUrl,
    empty,
}: {
    title: string;
    rows: QueryRow[];
    kind: 'query' | 'page';
    siteUrl?: string;
    empty?: string;
}) {
    return (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-base">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                {rows.length === 0 ? (
                    <p className="text-muted-foreground text-sm">{empty ?? 'Pas de données.'}</p>
                ) : (
                    <table className="w-full text-sm">
                        <thead className="text-muted-foreground text-xs">
                            <tr>
                                <th className="py-1.5 text-left font-medium">{kind === 'query' ? 'Requête' : 'Page'}</th>
                                <th className="py-1.5 text-right font-medium">Clics</th>
                                <th className="py-1.5 text-right font-medium">Impr.</th>
                                <th className="py-1.5 text-right font-medium">CTR</th>
                                <th className="py-1.5 text-right font-medium">Pos.</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((r) => (
                                <tr key={r.query ?? r.page_path} className="border-t">
                                    <td className="max-w-[260px] truncate py-1.5 pr-2">
                                        {kind === 'page' ? (
                                            <a href={`${siteUrl}${r.page_path}`} target="_blank" rel="noreferrer" className="hover:underline">
                                                {r.page_path}
                                            </a>
                                        ) : (
                                            r.query
                                        )}
                                    </td>
                                    <td className="py-1.5 text-right tabular-nums">{num(r.clicks)}</td>
                                    <td className="py-1.5 text-right tabular-nums">{num(r.impressions)}</td>
                                    <td className="py-1.5 text-right tabular-nums">{pct(r.ctr)}</td>
                                    <td className="py-1.5 text-right tabular-nums">{pos(r.position)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </CardContent>
        </Card>
    );
}

import { Page, PageHeader } from '@/components/admin/page-header';
import { Pagination } from '@/components/admin/pagination';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { date } from '@/lib/format';
import { type Paginated } from '@/types';
import { Head, router } from '@inertiajs/react';
import { RefreshCw } from 'lucide-react';

type Deploy = {
    id: number;
    reason: string;
    status: string;
    github_run_url: string | null;
    error: string | null;
    created_at: string;
    dispatched_at: string | null;
    finished_at: string | null;
    user: { name: string } | null;
};

export default function Deploys({ deploys }: { deploys: Paginated<Deploy> }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Déploiements', href: '/deploys' }]}>
            <Head title="Déploiements" />
            <Page>
                <PageHeader
                    title="Mises à jour du site"
                    description="Chaque publication déclenche une reconstruction de fastdevweb.com sur GitHub Actions (les enregistrements faits en moins de 2 minutes sont regroupés). Le statut se met à jour tout seul."
                    actions={
                        <Button variant="outline" onClick={() => router.post(route('deploys.store'), {}, { preserveScroll: true })}>
                            <RefreshCw /> Reconstruire maintenant
                        </Button>
                    }
                />
                <div className="border-sidebar-border/70 overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-muted-foreground text-left text-xs">
                            <tr>
                                <th className="px-4 py-2.5 font-medium">Demandé</th>
                                <th className="px-4 py-2.5 font-medium">Raison</th>
                                <th className="px-4 py-2.5 font-medium">Par</th>
                                <th className="px-4 py-2.5 font-medium">Statut</th>
                                <th className="px-4 py-2.5 font-medium">Terminé</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deploys.data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-muted-foreground px-4 py-6 text-center">
                                        Aucune reconstruction pour le moment.
                                    </td>
                                </tr>
                            )}
                            {deploys.data.map((d) => (
                                <tr key={d.id} className="border-t align-top">
                                    <td className="px-4 py-2.5 whitespace-nowrap">{date(d.created_at, true)}</td>
                                    <td className="px-4 py-2.5">
                                        {d.reason}
                                        {d.error && <p className="mt-1 text-xs text-red-600">{d.error}</p>}
                                    </td>
                                    <td className="text-muted-foreground px-4 py-2.5">{d.user?.name ?? 'Planification'}</td>
                                    <td className="px-4 py-2.5">
                                        <StatusBadge status={d.status} />
                                        {d.github_run_url && (
                                            <a
                                                href={d.github_run_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-muted-foreground ml-2 text-xs underline"
                                            >
                                                GitHub
                                            </a>
                                        )}
                                    </td>
                                    <td className="text-muted-foreground px-4 py-2.5 whitespace-nowrap">{date(d.finished_at, true)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <Pagination links={deploys.links} />
            </Page>
        </AppLayout>
    );
}

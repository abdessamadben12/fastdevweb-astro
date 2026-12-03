import { EmptyState, Page, PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { date, num } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { Gauge, LoaderCircle } from 'lucide-react';
import { useState } from 'react';

type Audit = {
    id: number;
    page_path: string;
    http_status: number;
    index_status: string | null;
    title: string | null;
    title_length: number | null;
    meta_description_length: number | null;
    h1_count: number | null;
    word_count: number | null;
    internal_links_out: number | null;
    internal_links_in: number | null;
    broken_links: number | null;
    lcp_ms: number | null;
    inp_ms: number | null;
    cls: number | null;
    performance_score: number | null;
    issues: string[];
    duplicate_title: boolean;
};

const ISSUE_LABELS: Record<string, string> = {
    http_error: 'Erreur HTTP',
    missing_title: 'Titre absent',
    title_too_long: 'Titre trop long',
    missing_meta: 'Meta absente',
    meta_too_long: 'Meta trop longue',
    meta_too_short: 'Meta trop courte',
    h1_missing: 'H1 absent',
    h1_multiple: 'Plusieurs H1',
    canonical_mismatch: 'Canonical différent',
    noindex_in_sitemap: 'Noindex dans le sitemap',
    thin_content: 'Contenu court',
    broken_links: 'Liens cassés',
    slow_lcp: 'Lent (LCP)',
    layout_shift: 'Mise en page instable',
    missing_hreflang: 'Hreflang absent',
};

export default function AuditPage({
    checkedAt,
    pages,
    summary,
    running,
}: {
    checkedAt: string | null;
    pages: Audit[];
    summary: { pages: number; with_issues: number; not_indexed: number; slow: number; orphans: number };
    running: boolean;
}) {
    const { auth, siteUrl } = usePage<SharedData>().props;
    const [onlyIssues, setOnlyIssues] = useState(true);
    const list = onlyIssues ? pages.filter((p) => p.issues.length || p.duplicate_title || (p.index_status && p.index_status !== 'PASS')) : pages;

    return (
        <AppLayout breadcrumbs={[{ title: 'Audit technique', href: '/seo/audit' }]}>
            <Head title="Audit technique" />
            <Page>
                <PageHeader
                    title="Audit technique"
                    description={
                        checkedAt
                            ? `Dernier audit : ${date(checkedAt, true)}. Chaque lundi à 7 h, toutes les pages du sitemap sont vérifiées (balises, liens, vitesse mobile, indexation Google).`
                            : 'Chaque lundi à 7 h, toutes les pages du sitemap sont vérifiées.'
                    }
                    actions={
                        auth.user.role === 'admin' && (
                            <Button
                                variant="outline"
                                disabled={running}
                                onClick={() => router.post(route('seo.run'), { step: 'audit' }, { preserveScroll: true })}
                            >
                                {running && <LoaderCircle className="animate-spin" />}
                                {running ? 'Audit en cours…' : 'Lancer un audit'}
                            </Button>
                        )
                    }
                />
                {!checkedAt ? (
                    <EmptyState icon={Gauge} title="Pas encore d'audit">
                        Lancez le premier audit : il prend quelques minutes (PageSpeed analyse les pages une par une).
                    </EmptyState>
                ) : (
                    <>
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                            {[
                                ['Pages vérifiées', summary.pages],
                                ['Avec un problème', summary.with_issues],
                                ['Non indexées', summary.not_indexed],
                                ['Lentes sur mobile', summary.slow],
                                ['Sans lien entrant', summary.orphans],
                            ].map(([label, value]) => (
                                <div key={label} className="rounded-xl border p-4">
                                    <p className="text-muted-foreground text-xs uppercase">{label}</p>
                                    <p className="mt-1 text-2xl font-semibold tabular-nums">{num(value as number)}</p>
                                </div>
                            ))}
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={onlyIssues} onChange={(e) => setOnlyIssues(e.target.checked)} /> Seulement les pages à
                            corriger
                        </label>
                        <div className="border-sidebar-border/70 overflow-x-auto rounded-xl border">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50 text-muted-foreground text-left text-xs">
                                    <tr>
                                        <th className="px-3 py-2.5 font-medium">Page</th>
                                        <th className="px-3 py-2.5 font-medium">Google</th>
                                        <th className="px-3 py-2.5 text-right font-medium">Titre</th>
                                        <th className="px-3 py-2.5 text-right font-medium">Meta</th>
                                        <th className="px-3 py-2.5 text-right font-medium">Mots</th>
                                        <th className="px-3 py-2.5 text-right font-medium">Liens in/out</th>
                                        <th className="px-3 py-2.5 text-right font-medium">LCP</th>
                                        <th className="px-3 py-2.5 text-right font-medium">Score</th>
                                        <th className="px-3 py-2.5 font-medium">À corriger</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {list.map((p) => (
                                        <tr key={p.id} className="border-t align-top">
                                            <td className="max-w-xs px-3 py-2">
                                                <a
                                                    href={`${siteUrl}${p.page_path}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="font-mono text-xs hover:underline"
                                                >
                                                    {p.page_path}
                                                </a>
                                                {p.http_status !== 200 && <span className="ml-1 text-xs text-red-600">HTTP {p.http_status}</span>}
                                            </td>
                                            <td className="px-3 py-2 text-xs">
                                                {p.index_status === null ? (
                                                    '—'
                                                ) : p.index_status === 'PASS' ? (
                                                    <span className="text-emerald-700">Indexée</span>
                                                ) : (
                                                    <span className="text-red-700">{p.index_status}</span>
                                                )}
                                            </td>
                                            <td className={cn('px-3 py-2 text-right tabular-nums', (p.title_length ?? 0) > 65 && 'text-amber-600')}>
                                                {p.title_length ?? '—'}
                                            </td>
                                            <td
                                                className={cn(
                                                    'px-3 py-2 text-right tabular-nums',
                                                    ((p.meta_description_length ?? 0) > 160 || (p.meta_description_length ?? 0) < 70) &&
                                                        'text-amber-600',
                                                )}
                                            >
                                                {p.meta_description_length ?? '—'}
                                            </td>
                                            <td className="px-3 py-2 text-right tabular-nums">{num(p.word_count)}</td>
                                            <td className={cn('px-3 py-2 text-right tabular-nums', p.internal_links_in === 0 && 'text-amber-600')}>
                                                {p.internal_links_in ?? '—'} / {p.internal_links_out ?? '—'}
                                            </td>
                                            <td className={cn('px-3 py-2 text-right tabular-nums', (p.lcp_ms ?? 0) > 2500 && 'text-red-600')}>
                                                {p.lcp_ms ? `${(p.lcp_ms / 1000).toFixed(1)} s` : '—'}
                                            </td>
                                            <td className="px-3 py-2 text-right tabular-nums">{p.performance_score ?? '—'}</td>
                                            <td className="px-3 py-2">
                                                <div className="flex flex-wrap gap-1">
                                                    {p.duplicate_title && (
                                                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] text-amber-900">
                                                            Titre en double
                                                        </span>
                                                    )}
                                                    {p.issues.map((i) => (
                                                        <span key={i} className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] text-amber-900">
                                                            {ISSUE_LABELS[i] ?? i}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </Page>
        </AppLayout>
    );
}

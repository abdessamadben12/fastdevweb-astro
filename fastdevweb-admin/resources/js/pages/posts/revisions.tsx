import { Page, PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { date } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Head, Link, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';

type Revision = { id: number; locale: string; title: string; body: string; created_at: string; user: string | null };

/** Line by line comparison (enough for Markdown articles) */
function diffLines(a: string, b: string) {
    const x = a.split('\n');
    const y = b.split('\n');
    const m = x.length;
    const n = y.length;
    const lcs: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--)
        for (let j = n - 1; j >= 0; j--) lcs[i][j] = x[i] === y[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    const out: { type: 'same' | 'del' | 'add'; text: string }[] = [];
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
        if (x[i] === y[j]) out.push({ type: 'same', text: x[i++] }), j++;
        else if (lcs[i + 1][j] >= lcs[i][j + 1]) out.push({ type: 'del', text: x[i++] });
        else out.push({ type: 'add', text: y[j++] });
    }
    while (i < m) out.push({ type: 'del', text: x[i++] });
    while (j < n) out.push({ type: 'add', text: y[j++] });
    return out;
}

export default function Revisions({
    post,
    current,
    revisions,
}: {
    post: { id: number; title: string };
    current: Record<string, { title: string; body: string }>;
    revisions: Revision[];
}) {
    const [selected, setSelected] = useState<Revision | null>(revisions[0] ?? null);
    const diff = useMemo(
        () => (selected && current[selected.locale] ? diffLines(current[selected.locale].body, selected.body) : []),
        [selected, current],
    );

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Articles', href: '/posts' },
                { title: post.title, href: route('posts.edit', post.id) },
                { title: 'Historique', href: '#' },
            ]}
        >
            <Head title={`Historique : ${post.title}`} />
            <Page>
                <PageHeader
                    title="Historique des versions"
                    description="Une version est gardée à chaque modification du titre ou du texte (30 par langue). Restaurer une version : en vert ce qui revient, en rouge ce qui disparaît."
                    actions={
                        <Button variant="outline" asChild>
                            <Link href={route('posts.edit', post.id)}>Retour à l'article</Link>
                        </Button>
                    }
                />
                {revisions.length === 0 ? (
                    <p className="text-muted-foreground text-sm">Aucune version précédente pour le moment.</p>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
                        <ul className="space-y-1">
                            {revisions.map((r) => (
                                <li key={r.id}>
                                    <button
                                        type="button"
                                        onClick={() => setSelected(r)}
                                        className={cn(
                                            'w-full rounded-md px-3 py-2 text-left text-sm',
                                            selected?.id === r.id ? 'bg-accent' : 'hover:bg-accent/50',
                                        )}
                                    >
                                        <span className="font-medium">{date(r.created_at, true)}</span>
                                        <span className="text-muted-foreground block text-xs">
                                            {r.locale.toUpperCase()} · {r.user ?? 'système'}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                        {selected && (
                            <div className="min-w-0 space-y-3">
                                <div className="flex items-center justify-between gap-3">
                                    <p className="text-sm">
                                        <span className="text-muted-foreground">Titre de cette version :</span> {selected.title}
                                    </p>
                                    <Button
                                        onClick={() =>
                                            confirm('Rétablir cette version ? La version actuelle sera gardée dans l’historique.') &&
                                            router.post(route('revisions.restore', selected.id))
                                        }
                                    >
                                        Restaurer cette version
                                    </Button>
                                </div>
                                <pre className="max-h-[70vh] overflow-auto rounded-lg border text-xs leading-relaxed">
                                    {diff.map((line, i) => (
                                        <div
                                            key={i}
                                            className={cn(
                                                'px-3 whitespace-pre-wrap',
                                                line.type === 'del' && 'bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-200',
                                                line.type === 'add' && 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
                                            )}
                                        >
                                            {line.type === 'del' ? '− ' : line.type === 'add' ? '+ ' : '  '}
                                            {line.text || ' '}
                                        </div>
                                    ))}
                                </pre>
                            </div>
                        )}
                    </div>
                )}
            </Page>
        </AppLayout>
    );
}

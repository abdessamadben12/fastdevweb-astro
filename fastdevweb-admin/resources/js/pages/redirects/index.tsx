import { Page, PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { date } from '@/lib/format';
import { Head, router, useForm } from '@inertiajs/react';
import { ArrowRight, Trash2 } from 'lucide-react';

type Redirect = { id: number; from_path: string; to_path: string; status_code: number; updated_at: string };

export default function Redirects({ redirects }: { redirects: Redirect[] }) {
    const form = useForm({ from_path: '', to_path: '' });

    return (
        <AppLayout breadcrumbs={[{ title: 'Redirections', href: '/redirects' }]}>
            <Head title="Redirections" />
            <Page>
                <PageHeader
                    title="Redirections 301"
                    description="Quand l'adresse d'un article publié change, la redirection est créée automatiquement. Ajoutez ici les autres (page supprimée, articles fusionnés) : Google transfère la popularité de l'ancienne adresse."
                />
                <form
                    className="flex flex-col gap-2 md:flex-row md:items-start"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post(route('redirects.store'), { preserveScroll: true, onSuccess: () => form.reset() });
                    }}
                >
                    <div className="flex-1">
                        <Input
                            placeholder="Ancienne adresse : /blog/ancien-article/"
                            value={form.data.from_path}
                            onChange={(e) => form.setData('from_path', e.target.value)}
                        />
                        {form.errors.from_path && <p className="mt-1 text-xs text-red-600">{form.errors.from_path}</p>}
                    </div>
                    <ArrowRight className="text-muted-foreground mt-3 hidden md:block" />
                    <div className="flex-1">
                        <Input
                            placeholder="Nouvelle adresse : /blog/nouvel-article/"
                            value={form.data.to_path}
                            onChange={(e) => form.setData('to_path', e.target.value)}
                        />
                        {form.errors.to_path && <p className="mt-1 text-xs text-red-600">{form.errors.to_path}</p>}
                    </div>
                    <Button type="submit" disabled={form.processing}>
                        Ajouter
                    </Button>
                </form>
                <div className="border-sidebar-border/70 overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-muted-foreground text-left text-xs">
                            <tr>
                                <th className="px-4 py-2.5 font-medium">Ancienne adresse</th>
                                <th className="px-4 py-2.5 font-medium">Nouvelle adresse</th>
                                <th className="px-4 py-2.5 font-medium">Modifiée</th>
                                <th className="px-4 py-2.5" />
                            </tr>
                        </thead>
                        <tbody>
                            {redirects.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="text-muted-foreground px-4 py-6 text-center">
                                        Aucune redirection.
                                    </td>
                                </tr>
                            )}
                            {redirects.map((r) => (
                                <tr key={r.id} className="border-t">
                                    <td className="px-4 py-2.5 font-mono text-xs">{r.from_path}</td>
                                    <td className="px-4 py-2.5 font-mono text-xs">{r.to_path}</td>
                                    <td className="text-muted-foreground px-4 py-2.5">{date(r.updated_at)}</td>
                                    <td className="px-4 py-2.5 text-right">
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            aria-label="Supprimer"
                                            onClick={() =>
                                                confirm(`Supprimer la redirection ${r.from_path} ?`) &&
                                                router.delete(route('redirects.destroy', r.id), { preserveScroll: true })
                                            }
                                        >
                                            <Trash2 />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Page>
        </AppLayout>
    );
}

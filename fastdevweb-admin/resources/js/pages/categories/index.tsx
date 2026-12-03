import { Page, PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';

type Cat = { id: number; position: number; posts_count: number; translations: Record<string, { name: string; slug: string }> };

export default function Categories({ categories, locales }: { categories: Cat[]; locales: string[] }) {
    const empty = Object.fromEntries(locales.map((l) => [l, { name: '', slug: '' }]));
    const create = useForm<{ translations: Record<string, { name: string; slug: string }> }>({ translations: empty });

    return (
        <AppLayout breadcrumbs={[{ title: 'Catégories', href: '/categories' }]}>
            <Head title="Catégories" />
            <Page>
                <PageHeader title="Catégories" description="Affichées sur les cartes du blog et en haut des articles, en français et en anglais." />
                <div className="border-sidebar-border/70 overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-muted-foreground text-left text-xs">
                            <tr>
                                {locales.map((l) => (
                                    <th key={l} className="px-4 py-2.5 font-medium">
                                        Nom {l.toUpperCase()}
                                    </th>
                                ))}
                                <th className="px-4 py-2.5 font-medium">Articles</th>
                                <th className="px-4 py-2.5" />
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map((c) => (
                                <CategoryRow key={c.id} category={c} locales={locales} />
                            ))}
                            <tr className="bg-muted/20 border-t">
                                {locales.map((l) => (
                                    <td key={l} className="px-4 py-3">
                                        <Input
                                            placeholder={`Nouvelle catégorie (${l.toUpperCase()})`}
                                            value={create.data.translations[l].name}
                                            onChange={(e) =>
                                                create.setData('translations', {
                                                    ...create.data.translations,
                                                    [l]: { name: e.target.value, slug: '' },
                                                })
                                            }
                                        />
                                        {(create.errors as Record<string, string>)[`translations.${l}.name`] && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {(create.errors as Record<string, string>)[`translations.${l}.name`]}
                                            </p>
                                        )}
                                    </td>
                                ))}
                                <td />
                                <td className="px-4 py-3 text-right">
                                    <Button
                                        size="sm"
                                        disabled={create.processing}
                                        onClick={() =>
                                            create.post(route('categories.store'), { preserveScroll: true, onSuccess: () => create.reset() })
                                        }
                                    >
                                        Ajouter
                                    </Button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </Page>
        </AppLayout>
    );
}

function CategoryRow({ category, locales }: { category: Cat; locales: string[] }) {
    const form = useForm({ position: category.position, translations: category.translations });
    return (
        <tr className="border-t">
            {locales.map((l) => (
                <td key={l} className="px-4 py-3">
                    <Input
                        value={form.data.translations[l]?.name ?? ''}
                        onChange={(e) =>
                            form.setData('translations', { ...form.data.translations, [l]: { ...form.data.translations[l], name: e.target.value } })
                        }
                    />
                </td>
            ))}
            <td className="text-muted-foreground px-4 py-3">{category.posts_count}</td>
            <td className="space-x-1 px-4 py-3 text-right whitespace-nowrap">
                <Button
                    size="sm"
                    variant="outline"
                    disabled={!form.isDirty || form.processing}
                    onClick={() => form.put(route('categories.update', category.id), { preserveScroll: true })}
                >
                    Enregistrer
                </Button>
                <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Supprimer"
                    disabled={category.posts_count > 0}
                    onClick={() =>
                        confirm('Supprimer cette catégorie ?') && router.delete(route('categories.destroy', category.id), { preserveScroll: true })
                    }
                >
                    <Trash2 />
                </Button>
            </td>
        </tr>
    );
}

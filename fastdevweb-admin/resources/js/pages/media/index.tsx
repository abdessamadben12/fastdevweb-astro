import { EmptyState, Page, PageHeader } from '@/components/admin/page-header';
import { Pagination } from '@/components/admin/pagination';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type Paginated } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Copy, ImageIcon, LoaderCircle, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';

type Media = {
    id: number;
    url: string;
    original_name: string;
    width: number | null;
    height: number | null;
    size_bytes: number;
    alt_fr: string | null;
    alt_en: string | null;
    created_at: string;
};

export default function MediaIndex({ media, filters }: { media: Paginated<Media>; filters: { q: string | null } }) {
    const fileRef = useRef<HTMLInputElement>(null);
    const [editing, setEditing] = useState<Media | null>(null);
    const [q, setQ] = useState(filters.q ?? '');
    const upload = useForm<{ files: File[] }>({ files: [] });

    const send = (files: FileList | null) => {
        if (!files?.length) return;
        upload.transform(() => ({ files: Array.from(files) }));
        upload.post(route('media.store'), { forceFormData: true, preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Médiathèque', href: '/media' }]}>
            <Head title="Médiathèque" />
            <Page>
                <PageHeader
                    title="Médiathèque"
                    description="Images des articles. Elles sont redimensionnées (1600 px max) et converties en WebP pour des pages rapides. Pensez au texte alternatif : il compte pour Google Images et l'accessibilité."
                    actions={
                        <>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    router.get(route('media.index'), { q }, { preserveState: true });
                                }}
                            >
                                <Input placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} className="w-56" />
                            </form>
                            <Button onClick={() => fileRef.current?.click()} disabled={upload.processing}>
                                {upload.processing ? <LoaderCircle className="animate-spin" /> : <Upload />}
                                Envoyer des images
                            </Button>
                            <input
                                ref={fileRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                multiple
                                hidden
                                onChange={(e) => send(e.target.files)}
                            />
                        </>
                    }
                />
                {Object.values(upload.errors).length > 0 && <p className="text-sm text-red-600">{Object.values(upload.errors).join(' ')}</p>}

                {media.data.length === 0 ? (
                    <EmptyState icon={ImageIcon} title="Aucune image" />
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
                        {media.data.map((m) => (
                            <button
                                key={m.id}
                                type="button"
                                onClick={() => setEditing(m)}
                                className="overflow-hidden rounded-xl border text-left hover:ring-2 hover:ring-[#B9FF66]"
                            >
                                <div className="bg-muted flex aspect-square items-center justify-center p-2">
                                    <img src={m.url} alt={m.alt_fr ?? ''} className="max-h-full max-w-full object-contain" loading="lazy" />
                                </div>
                                <div className="space-y-0.5 p-2">
                                    <p className="truncate text-xs font-medium">{m.original_name}</p>
                                    <p className="text-muted-foreground text-[11px]">
                                        {m.width}×{m.height} · {Math.round(m.size_bytes / 1024)} Ko
                                    </p>
                                    {!m.alt_fr && <p className="text-[11px] text-amber-600">Texte alternatif manquant</p>}
                                </div>
                            </button>
                        ))}
                    </div>
                )}
                <Pagination links={media.links} />
            </Page>
            {editing && <EditMedia media={editing} onClose={() => setEditing(null)} />}
        </AppLayout>
    );
}

function EditMedia({ media, onClose }: { media: Media; onClose: () => void }) {
    const form = useForm({ alt_fr: media.alt_fr ?? '', alt_en: media.alt_en ?? '' });
    const markdown = `![${media.alt_fr ?? ''}](${media.url})`;

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="truncate">{media.original_name}</DialogTitle>
                </DialogHeader>
                <div className="bg-muted flex max-h-64 items-center justify-center rounded-lg p-2">
                    <img src={media.url} alt="" className="max-h-60 max-w-full object-contain" />
                </div>
                <form
                    className="space-y-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.put(route('media.update', media.id), { preserveScroll: true, onSuccess: onClose });
                    }}
                >
                    <div className="grid gap-1.5">
                        <Label htmlFor="alt_fr">Texte alternatif (FR)</Label>
                        <Input
                            id="alt_fr"
                            value={form.data.alt_fr}
                            onChange={(e) => form.setData('alt_fr', e.target.value)}
                            placeholder="Décrivez ce que montre l'image"
                        />
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="alt_en">Texte alternatif (EN)</Label>
                        <Input id="alt_en" value={form.data.alt_en} onChange={(e) => form.setData('alt_en', e.target.value)} />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button type="submit" disabled={form.processing}>
                            Enregistrer
                        </Button>
                        <Button type="button" variant="outline" onClick={() => navigator.clipboard.writeText(markdown)}>
                            <Copy /> Copier le Markdown
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            className="ml-auto text-red-600"
                            onClick={() =>
                                confirm('Supprimer définitivement cette image ?') &&
                                router.delete(route('media.destroy', media.id), { onSuccess: onClose })
                            }
                        >
                            <Trash2 /> Supprimer
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

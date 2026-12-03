import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { ImagePlus, LoaderCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export type MediaItem = {
    id: number;
    url: string;
    original_name: string;
    width: number | null;
    height: number | null;
    alt_fr: string | null;
    alt_en: string | null;
};

const csrf = () => decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '');

/** Choose an image from the media library, or upload one (converted to WebP by the server) */
export function MediaPicker({
    open,
    onOpenChange,
    onSelect,
}: {
    open: boolean;
    onOpenChange: (v: boolean) => void;
    onSelect: (m: MediaItem) => void;
}) {
    const [items, setItems] = useState<MediaItem[]>([]);
    const [q, setQ] = useState('');
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    const load = async (search = q) => {
        setLoading(true);
        const res = await fetch(`/media/picker?q=${encodeURIComponent(search)}`, { headers: { Accept: 'application/json' } });
        setItems(await res.json());
        setLoading(false);
    };

    useEffect(() => {
        if (open) load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const upload = async (files: FileList | null) => {
        if (!files?.length) return;
        setUploading(true);
        setError(null);
        const body = new FormData();
        Array.from(files).forEach((f) => body.append('files[]', f));
        const res = await fetch('/media', { method: 'POST', body, headers: { Accept: 'application/json', 'X-XSRF-TOKEN': csrf() } });
        setUploading(false);
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            setError(data.message ?? "L'envoi a échoué.");
            return;
        }
        const created: MediaItem[] = await res.json();
        setItems((list) => [...created, ...list]);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Médiathèque</DialogTitle>
                    <DialogDescription>Les images envoyées sont redimensionnées et converties en WebP.</DialogDescription>
                </DialogHeader>
                <div className="flex gap-2">
                    <Input
                        placeholder="Rechercher…"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), load())}
                    />
                    <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
                        {uploading ? <LoaderCircle className="animate-spin" /> : <ImagePlus />}
                        Envoyer
                    </Button>
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        multiple
                        hidden
                        onChange={(e) => upload(e.target.files)}
                    />
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                {loading ? (
                    <p className="text-muted-foreground py-8 text-center text-sm">Chargement…</p>
                ) : items.length === 0 ? (
                    <p className="text-muted-foreground py-8 text-center text-sm">Aucune image. Envoyez-en une.</p>
                ) : (
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                        {items.map((m) => (
                            <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                    onSelect(m);
                                    onOpenChange(false);
                                }}
                                className={cn('group overflow-hidden rounded-lg border text-left hover:ring-2 hover:ring-[#B9FF66]')}
                            >
                                <div className="bg-muted flex aspect-video items-center justify-center">
                                    <img src={m.url} alt={m.alt_fr ?? ''} className="max-h-full max-w-full object-contain" loading="lazy" />
                                </div>
                                <p className="truncate px-2 py-1 text-xs">{m.original_name}</p>
                            </button>
                        ))}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

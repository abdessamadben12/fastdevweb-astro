import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';

export function Pagination({ links }: { links: { url: string | null; label: string; active: boolean }[] }) {
    if (links.length <= 3) return null;
    const clean = (label: string) => label.replace('&laquo;', '«').replace('&raquo;', '»');

    return (
        <nav className="flex flex-wrap gap-1" aria-label="Pagination">
            {links.map((link, i) =>
                link.url ? (
                    <Link
                        key={i}
                        href={link.url}
                        preserveScroll
                        className={cn(
                            'rounded-md border px-3 py-1.5 text-sm',
                            link.active ? 'bg-primary text-primary-foreground' : 'hover:bg-accent',
                        )}
                    >
                        {clean(link.label)}
                    </Link>
                ) : (
                    <span key={i} className="text-muted-foreground rounded-md border px-3 py-1.5 text-sm opacity-50">
                        {clean(link.label)}
                    </span>
                ),
            )}
        </nav>
    );
}

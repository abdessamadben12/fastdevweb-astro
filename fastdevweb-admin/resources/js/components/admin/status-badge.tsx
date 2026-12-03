import { STATUS_LABELS } from '@/lib/format';
import { cn } from '@/lib/utils';

const COLORS: Record<string, string> = {
    draft: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
    scheduled: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
    published: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    archived: 'bg-zinc-100 text-zinc-500',
    queued: 'bg-zinc-100 text-zinc-700',
    running: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
    success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    failed: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200',
    open: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
    in_progress: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
    done: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    dismissed: 'bg-zinc-100 text-zinc-500',
};

const LABELS: Record<string, string> = {
    ...STATUS_LABELS,
    queued: 'En attente',
    running: 'En cours',
    success: 'Réussi',
    failed: 'Échec',
    open: 'À faire',
    in_progress: 'En cours',
    done: 'Faite',
    dismissed: 'Ignorée',
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
    return (
        <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap', COLORS[status], className)}>
            {LABELS[status] ?? status}
        </span>
    );
}

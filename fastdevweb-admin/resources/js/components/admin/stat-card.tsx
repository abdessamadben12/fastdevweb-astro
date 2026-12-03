import { delta } from '@/lib/format';
import { cn } from '@/lib/utils';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

/** A figure and its change against the previous period. lowerIsBetter for positions. */
export function StatCard({
    label,
    value,
    current,
    previous,
    lowerIsBetter = false,
    hint,
}: {
    label: string;
    value: string;
    current?: number | null;
    previous?: number | null;
    lowerIsBetter?: boolean;
    hint?: string;
}) {
    const d = current !== null && current !== undefined && previous ? delta(current, previous) : null;
    const good = d === null ? null : lowerIsBetter ? d < 0 : d > 0;

    return (
        <div className="border-sidebar-border/70 rounded-xl border p-4">
            <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
            <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tabular-nums">{value}</span>
                {d !== null && d !== 0 && (
                    <span className={cn('inline-flex items-center text-xs font-medium', good ? 'text-emerald-600' : 'text-red-600')}>
                        {d > 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                        {Math.abs(d)} %
                    </span>
                )}
            </div>
            {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
        </div>
    );
}

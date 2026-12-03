import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

/** Label + input + help text + error + optional character counter */
export function Field({
    label,
    htmlFor,
    error,
    help,
    count,
    max,
    ideal,
    children,
    className,
}: {
    label: ReactNode;
    htmlFor?: string;
    error?: string;
    help?: ReactNode;
    count?: number;
    max?: number;
    ideal?: number;
    children: ReactNode;
    className?: string;
}) {
    const over = ideal !== undefined && count !== undefined && count > ideal;
    return (
        <div className={cn('grid gap-1.5', className)}>
            <div className="flex items-center justify-between gap-2">
                <Label htmlFor={htmlFor}>{label}</Label>
                {count !== undefined && (
                    <span className={cn('text-xs tabular-nums', over ? 'text-amber-600' : 'text-muted-foreground')}>
                        {count}
                        {ideal ? ` / ${ideal}` : max ? ` / ${max}` : ''}
                    </span>
                )}
            </div>
            {children}
            {help && <p className="text-muted-foreground text-xs">{help}</p>}
            <InputError message={error} />
        </div>
    );
}

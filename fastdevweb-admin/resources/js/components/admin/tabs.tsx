import { cn } from '@/lib/utils';

export function Tabs<T extends string>({
    value,
    onChange,
    items,
    className,
}: {
    value: T;
    onChange: (v: T) => void;
    items: { value: T; label: React.ReactNode }[];
    className?: string;
}) {
    return (
        <div role="tablist" className={cn('bg-muted inline-flex rounded-lg p-1', className)}>
            {items.map((item) => (
                <button
                    key={item.value}
                    type="button"
                    role="tab"
                    aria-selected={value === item.value}
                    onClick={() => onChange(item.value)}
                    className={cn(
                        'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                        value === item.value ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    {item.label}
                </button>
            ))}
        </div>
    );
}

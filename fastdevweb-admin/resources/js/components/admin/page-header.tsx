import { ReactNode } from 'react';

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                {description && <p className="text-muted-foreground max-w-3xl text-sm">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
    );
}

export function Page({ children }: { children: ReactNode }) {
    return <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">{children}</div>;
}

export function EmptyState({ icon: Icon, title, children }: { icon?: React.ElementType; title: string; children?: ReactNode }) {
    return (
        <div className="border-sidebar-border/70 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-6 py-12 text-center">
            {Icon && <Icon className="text-muted-foreground size-8" />}
            <p className="font-medium">{title}</p>
            {children && <div className="text-muted-foreground max-w-md text-sm">{children}</div>}
        </div>
    );
}

import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { CircleAlert, CircleCheck, TriangleAlert, X } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Messages sent by the server after an action (saved, published, error…) */
export function FlashMessages() {
    const { flash } = usePage<SharedData>().props;
    const [hidden, setHidden] = useState<string[]>([]);

    useEffect(() => setHidden([]), [flash]);

    const items = [
        {
            key: 'success',
            text: flash?.success,
            icon: CircleCheck,
            cls: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100',
        },
        {
            key: 'warning',
            text: flash?.warning,
            icon: TriangleAlert,
            cls: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100',
        },
        {
            key: 'error',
            text: flash?.error,
            icon: CircleAlert,
            cls: 'border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100',
        },
    ].filter((i) => i.text && !hidden.includes(i.key));

    if (!items.length) return null;

    return (
        <div className="space-y-2 px-4 pt-4" role="status">
            {items.map((item) => (
                <div key={item.key} className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${item.cls}`}>
                    <item.icon className="mt-0.5 size-4 shrink-0" />
                    <p className="flex-1">{item.text}</p>
                    <button type="button" onClick={() => setHidden((h) => [...h, item.key])} aria-label="Fermer">
                        <X className="size-4 opacity-60 hover:opacity-100" />
                    </button>
                </div>
            ))}
        </div>
    );
}

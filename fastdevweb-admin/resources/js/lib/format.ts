const nf = new Intl.NumberFormat('fr-FR');

export const num = (n: number | null | undefined) => (n === null || n === undefined ? '—' : nf.format(n));

export const pct = (ratio: number | null | undefined, digits = 1) =>
    ratio === null || ratio === undefined ? '—' : `${(ratio * 100).toLocaleString('fr-FR', { maximumFractionDigits: digits })} %`;

export const pos = (p: number | null | undefined) => (p === null || p === undefined ? '—' : p.toLocaleString('fr-FR', { maximumFractionDigits: 1 }));

export const date = (iso: string | null | undefined, withTime = false) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    });
};

export const relative = (iso: string | null | undefined) => {
    if (!iso) return '—';
    const diff = (Date.now() - new Date(iso).getTime()) / 1000;
    const rtf = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });
    if (Math.abs(diff) < 60) return "à l'instant";
    if (Math.abs(diff) < 3600) return rtf.format(-Math.round(diff / 60), 'minute');
    if (Math.abs(diff) < 86400) return rtf.format(-Math.round(diff / 3600), 'hour');
    return rtf.format(-Math.round(diff / 86400), 'day');
};

/** Change between two periods, e.g. "+12 %" (null when there is nothing to compare) */
export const delta = (current: number, previous: number) => {
    if (!previous) return null;
    return Math.round(((current - previous) / previous) * 100);
};

export const STATUS_LABELS: Record<string, string> = {
    draft: 'Brouillon',
    scheduled: 'Planifié',
    published: 'Publié',
    archived: 'Archivé',
};

export const slugify = (text: string) =>
    text
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/œ/g, 'oe')
        .replace(/æ/g, 'ae')
        .replace(/['’]/g, '-')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 160)
        .replace(/-+$/g, '');

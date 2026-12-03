import { num } from '@/lib/format';
import { useState } from 'react';

type Point = { date: string; clicks: number; impressions: number };

/** Clicks (bars) and impressions (line) per day, plain SVG */
export function TrafficChart({ data, height = 180 }: { data: Point[]; height?: number }) {
    const [hover, setHover] = useState<number | null>(null);
    if (!data.length) return null;

    const width = 800;
    const pad = { top: 10, right: 8, bottom: 22, left: 8 };
    const innerW = width - pad.left - pad.right;
    const innerH = height - pad.top - pad.bottom;
    const maxClicks = Math.max(1, ...data.map((d) => d.clicks));
    const maxImpr = Math.max(1, ...data.map((d) => d.impressions));
    const step = innerW / data.length;
    const x = (i: number) => pad.left + i * step + step / 2;
    const line = data
        .map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${(pad.top + innerH - (d.impressions / maxImpr) * innerH).toFixed(1)}`)
        .join(' ');
    const labelEvery = Math.ceil(data.length / 8);
    const h = hover !== null ? data[hover] : null;

    return (
        <div className="relative">
            <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Clics et impressions par jour">
                {data.map((d, i) => {
                    const bh = (d.clicks / maxClicks) * innerH;
                    return (
                        <g key={d.date} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                            <rect x={x(i) - step / 2} y={pad.top} width={step} height={innerH} fill="transparent" />
                            <rect
                                x={x(i) - Math.max(1, step * 0.35)}
                                y={pad.top + innerH - bh}
                                width={Math.max(2, step * 0.7)}
                                height={bh}
                                rx={1.5}
                                className={hover === i ? 'fill-[#191A23] dark:fill-[#B9FF66]' : 'fill-[#191A23]/70 dark:fill-[#B9FF66]/70'}
                            />
                            {i % labelEvery === 0 && (
                                <text x={x(i)} y={height - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                                    {new Date(d.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}
                                </text>
                            )}
                        </g>
                    );
                })}
                <path d={line} fill="none" strokeWidth={1.5} className="pointer-events-none stroke-emerald-500" />
            </svg>
            <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block size-2.5 rounded-sm bg-[#191A23] dark:bg-[#B9FF66]" /> Clics
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-0.5 w-3 bg-emerald-500" /> Impressions
                </span>
                {h && (
                    <span className="text-foreground ml-auto">
                        {new Date(h.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })} : {num(h.clicks)} clics ·{' '}
                        {num(h.impressions)} impressions
                    </span>
                )}
            </div>
        </div>
    );
}

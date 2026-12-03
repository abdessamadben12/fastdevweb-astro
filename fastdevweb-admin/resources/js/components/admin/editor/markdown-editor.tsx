import { Tabs } from '@/components/admin/tabs';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Bold, Heading2, Heading3, ImageIcon, Italic, Link2, List, ListOrdered, Quote } from 'lucide-react';
import { marked } from 'marked';
import { useMemo, useRef, useState } from 'react';
import { wordCount } from './seo-checks';

marked.setOptions({ gfm: true, breaks: false });

type Mode = 'write' | 'split' | 'preview';

/**
 * Markdown editor with toolbar and preview. Same syntax as the site:
 * "## Sous-titre", "- liste", "**gras**", "[texte](/services/seo)" (the /en prefix is added by the site).
 */
export function MarkdownEditor({
    value,
    onChange,
    onRequestImage,
    error,
    id,
}: {
    value: string;
    onChange: (v: string) => void;
    onRequestImage: (insert: (markdown: string) => void) => void;
    error?: string;
    id?: string;
}) {
    const ref = useRef<HTMLTextAreaElement>(null);
    const [mode, setMode] = useState<Mode>('write');
    const html = useMemo(() => (mode === 'write' ? '' : (marked.parse(value) as string)), [value, mode]);

    const replaceSelection = (fn: (selected: string) => { text: string; select?: [number, number] }) => {
        const el = ref.current;
        if (!el) return;
        const start = el.selectionStart;
        const end = el.selectionEnd;
        const { text, select } = fn(value.slice(start, end));
        const next = value.slice(0, start) + text + value.slice(end);
        onChange(next);
        requestAnimationFrame(() => {
            el.focus();
            const [a, b] = select ?? [start + text.length, start + text.length];
            el.setSelectionRange(start + a, start + b);
        });
    };

    const wrap = (before: string, after = before, placeholder = 'texte') =>
        replaceSelection((sel) => {
            const inner = sel || placeholder;
            return { text: before + inner + after, select: [before.length, before.length + inner.length] };
        });

    const prefixLines = (prefix: string | ((i: number) => string)) =>
        replaceSelection((sel) => {
            const lines = (sel || 'élément').split('\n');
            const text = lines
                .map((l, i) => (typeof prefix === 'function' ? prefix(i) : prefix) + l.replace(/^(#{1,6} |- |\d+\. |> )/, ''))
                .join('\n');
            return { text, select: [0, text.length] };
        });

    const block = (prefix: string) =>
        replaceSelection((sel) => {
            const el = ref.current!;
            const needsBreak = el.selectionStart > 0 && value[el.selectionStart - 1] !== '\n' ? '\n\n' : '';
            const inner = sel || 'Sous-titre';
            return {
                text: `${needsBreak}${prefix}${inner}\n\n`,
                select: [needsBreak.length + prefix.length, needsBreak.length + prefix.length + inner.length],
            };
        });

    const link = () => {
        const url = window.prompt('Adresse du lien (ex. /services/seo ou https://…)', '/');
        if (url) wrap('[', `](${url})`, 'texte du lien');
    };

    const tools = [
        { icon: Heading2, label: 'Sous-titre H2', run: () => block('## ') },
        { icon: Heading3, label: 'Sous-titre H3', run: () => block('### ') },
        { icon: Bold, label: 'Gras', run: () => wrap('**') },
        { icon: Italic, label: 'Italique', run: () => wrap('*') },
        { icon: List, label: 'Liste à puces', run: () => prefixLines('- ') },
        { icon: ListOrdered, label: 'Liste numérotée', run: () => prefixLines((i) => `${i + 1}. `) },
        { icon: Quote, label: 'Citation', run: () => prefixLines('> ') },
        { icon: Link2, label: 'Lien', run: link },
        {
            icon: ImageIcon,
            label: 'Image',
            run: () => onRequestImage((markdown) => replaceSelection(() => ({ text: `\n\n${markdown}\n\n` }))),
        },
    ];

    const words = wordCount(value);

    return (
        <div className="rounded-lg border">
            <div className="flex flex-wrap items-center gap-1 border-b p-1.5">
                {tools.map((t) => (
                    <Button
                        key={t.label}
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        title={t.label}
                        aria-label={t.label}
                        onClick={t.run}
                        disabled={mode === 'preview'}
                    >
                        <t.icon />
                    </Button>
                ))}
                <div className="ml-auto flex items-center gap-3">
                    <span className="text-muted-foreground text-xs tabular-nums">
                        {words} mots · {Math.max(1, Math.ceil(words / 200))} min
                    </span>
                    <Tabs<Mode>
                        value={mode}
                        onChange={setMode}
                        items={[
                            { value: 'write', label: 'Écrire' },
                            { value: 'split', label: 'Côte à côte' },
                            { value: 'preview', label: 'Aperçu' },
                        ]}
                    />
                </div>
            </div>
            <div className={mode === 'split' ? 'grid md:grid-cols-2' : ''}>
                {mode !== 'preview' && (
                    <Textarea
                        id={id}
                        ref={ref}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="min-h-[520px] resize-y rounded-none border-0 font-mono text-[13px] leading-relaxed focus-visible:ring-0 focus-visible:ring-offset-0"
                        placeholder={
                            'Introduction qui contient le mot-clé…\n\n## Premier sous-titre\n\nParagraphe avec un [lien interne](/services/seo).\n\n- point 1\n- point 2'
                        }
                    />
                )}
                {mode !== 'write' && (
                    <div
                        className="prose-preview max-h-[720px] min-h-[520px] overflow-y-auto border-l p-5"
                        // Preview of the author's own Markdown, shown only in the admin
                        dangerouslySetInnerHTML={{ __html: html }}
                    />
                )}
            </div>
            {error && <p className="border-t px-3 py-2 text-sm text-red-600">{error}</p>}
        </div>
    );
}

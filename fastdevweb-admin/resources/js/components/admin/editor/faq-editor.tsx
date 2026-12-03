import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';

export type Faq = { question: string; answer: string };

export function FaqEditor({ items, onChange, errors }: { items: Faq[]; onChange: (items: Faq[]) => void; errors?: Record<string, string> }) {
    const update = (i: number, patch: Partial<Faq>) => onChange(items.map((f, j) => (j === i ? { ...f, ...patch } : f)));
    const move = (i: number, dir: -1 | 1) => {
        const next = [...items];
        [next[i], next[i + dir]] = [next[i + dir], next[i]];
        onChange(next);
    };

    return (
        <div className="space-y-3">
            {items.map((faq, i) => (
                <div key={i} className="space-y-2 rounded-lg border p-3">
                    <div className="flex gap-2">
                        <Input
                            value={faq.question}
                            placeholder="Question posée par vos clients"
                            onChange={(e) => update(i, { question: e.target.value })}
                        />
                        <Button type="button" variant="ghost" size="icon" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Monter">
                            <ArrowUp />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={i === items.length - 1}
                            onClick={() => move(i, 1)}
                            aria-label="Descendre"
                        >
                            <ArrowDown />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => onChange(items.filter((_, j) => j !== i))}
                            aria-label="Supprimer"
                        >
                            <Trash2 />
                        </Button>
                    </div>
                    <Textarea
                        value={faq.answer}
                        rows={3}
                        placeholder="Réponse claire en 2 ou 3 phrases"
                        onChange={(e) => update(i, { answer: e.target.value })}
                    />
                    {errors?.[`${i}.question`] && <p className="text-sm text-red-600">{errors[`${i}.question`]}</p>}
                </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, { question: '', answer: '' }])}>
                <Plus /> Ajouter une question
            </Button>
        </div>
    );
}

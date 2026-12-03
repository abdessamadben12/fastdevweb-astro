<?php

namespace App\Services\Seo;

use App\Models\Setting;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Optional suggestions with the Claude API: SEO titles, meta descriptions, outlines, FAQ.
 * Nothing is saved automatically: the editor copies what is useful and rewrites it.
 */
class AiAssistant
{
    public const TASKS = ['titles', 'meta', 'outline', 'faq'];

    public function isConfigured(): bool
    {
        return Setting::has('anthropic_api_key');
    }

    /**
     * @param  array{locale: string, keyword?: string|null, title?: string|null, excerpt?: string|null, body?: string|null, queries?: list<string>}  $context
     * @return array<string, mixed>
     */
    public function suggest(string $task, array $context): array
    {
        $key = Setting::get('anthropic_api_key') ?? throw new RuntimeException('Clé API Claude manquante (page Paramètres).');
        $language = $context['locale'] === 'en' ? 'English' : 'French (as written in Morocco and France)';
        $market = 'FastDevWeb is a web agency in Casablanca, Morocco, building websites for businesses in Morocco and France.';

        $instructions = match ($task) {
            'titles' => 'Propose 5 SEO <title> tags of 60 characters maximum each. Put the focus keyword near the start, add a concrete benefit. No clickbait, no claim like "N°1" or "best".',
            'meta' => 'Propose 3 meta descriptions of 140 to 155 characters each, including the focus keyword and a reason to click. No unverifiable claim.',
            'outline' => 'Propose an article outline: an H1 and 5 to 8 H2 sections (with optional H3), each with one sentence saying what the section must answer. The outline must match the search intent of the keyword and the real queries.',
            'faq' => 'Propose 5 FAQ questions people really ask about this keyword, each with a factual answer of 2 to 3 sentences. Do not invent prices, figures or legal facts: write [à vérifier] where a figure is needed.',
            default => throw new RuntimeException('Type de suggestion inconnu.'),
        };
        $schema = match ($task) {
            'titles' => '{"titles": ["..."]}',
            'meta' => '{"metas": ["..."]}',
            'outline' => '{"h1": "...", "sections": [{"h2": "...", "h3": ["..."], "note": "..."}]}',
            'faq' => '{"faq": [{"q": "...", "a": "..."}]}',
        };

        $prompt = "Write in $language. $market\n\n".
            'Focus keyword: '.(($context['keyword'] ?? null) ?: '(none)')."\n".
            'Current title: '.(($context['title'] ?? null) ?: '(none)')."\n".
            'Current excerpt: '.(($context['excerpt'] ?? null) ?: '(none)')."\n".
            'Real Google queries leading to this article: '.(($context['queries'] ?? []) ? implode(' | ', $context['queries']) : '(none yet)')."\n".
            "Beginning of the article:\n".mb_substr($context['body'] ?? '', 0, 4000)."\n\n".
            "Task: $instructions\nAnswer with JSON only, exactly this shape: $schema";

        $response = Http::withHeaders([
            'x-api-key' => $key,
            'anthropic-version' => '2023-06-01',
        ])->timeout(90)->post('https://api.anthropic.com/v1/messages', [
            'model' => Setting::get('anthropic_model') ?: 'claude-sonnet-5-5',
            'max_tokens' => 1500,
            'system' => 'You are an SEO editor. You help a human write; your proposals will be reviewed and rewritten. You never invent facts, prices or statistics.',
            'messages' => [['role' => 'user', 'content' => $prompt]],
        ]);
        if (! $response->successful()) {
            throw new RuntimeException('API Claude ('.$response->status().') : '.($response->json('error.message') ?? 'erreur'));
        }
        $text = collect($response->json('content') ?? [])->where('type', 'text')->pluck('text')->implode('');
        if (! preg_match('/\{.*\}/s', $text, $m) || ! is_array($data = json_decode($m[0], true))) {
            throw new RuntimeException('Réponse de l\'IA illisible, réessayez.');
        }

        return $data;
    }
}

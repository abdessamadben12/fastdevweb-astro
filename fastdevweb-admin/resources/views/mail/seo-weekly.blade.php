<x-mail::message>
# Rapport SEO de la semaine

Semaine du {{ $r['period'] }} (données Search Console).

<x-mail::table>
| Marché | Clics | Évolution | Impressions | Position moy. |
|:-------|------:|----------:|------------:|--------------:|
@foreach ($r['markets'] as $m)
| {{ $m['label'] }} | {{ $m['clicks'] }} | {{ $m['delta'] }} | {{ $m['impressions'] }} | {{ $m['position'] ?? '—' }} |
@endforeach
</x-mail::table>

## Les 5 tâches de la semaine

@forelse ($r['tasks'] as $i => $t)
{{ $i + 1 }}. **{{ $t['title'] }}**@if($t['gain']) — environ +{{ $t['gain'] }} clics/mois @endif

@empty
Aucune tâche ouverte. Lancez une analyse depuis le tableau de bord SEO.
@endforelse

@if (count($r['risers']))
## Pages en hausse
@foreach ($r['risers'] as $p)
- {{ $p['page_path'] }} : {{ $p['previous'] }} → {{ $p['current'] }} clics
@endforeach
@endif

@if (count($r['fallers']))
## Pages en baisse
@foreach ($r['fallers'] as $p)
- {{ $p['page_path'] }} : {{ $p['previous'] }} → {{ $p['current'] }} clics
@endforeach
@endif

@if ($r['technical'] > 0)
**{{ $r['technical'] }} problème(s) technique(s)** détecté(s) par l'audit de la semaine.
@endif

<x-mail::button :url="$r['url']">
Ouvrir les tâches SEO
</x-mail::button>

FastDevWeb Admin
</x-mail::message>

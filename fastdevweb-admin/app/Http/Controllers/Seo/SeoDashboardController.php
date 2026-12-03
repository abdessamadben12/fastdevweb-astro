<?php

namespace App\Http\Controllers\Seo;

use App\Http\Controllers\Controller;
use App\Jobs\RunSeoPipeline;
use App\Services\Seo\GoogleApi;
use App\Services\Seo\GscStats;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SeoDashboardController extends Controller
{
    public function index(Request $request, GscStats $stats, GoogleApi $google): Response
    {
        $market = $request->input('market', 'ALL');
        $country = $market === 'ALL' ? null : GscStats::countryOf($market);
        $hasData = DB::table('gsc_page_daily')->exists();

        $data = null;
        if ($hasData) {
            [$from, $to] = GscStats::window(28);
            [$prevFrom, $prevTo] = GscStats::window(28, 28);
            $data = [
                'period' => $from->format('d/m/Y').' – '.$to->format('d/m/Y'),
                'markets' => collect(['ALL' => ['label' => 'Tous pays', 'country' => null]] + config('fastdevweb.seo.markets'))
                    ->map(fn ($m, $code) => [
                        'code' => $code, 'label' => $m['label'],
                        'current' => $stats->totals($from, $to, $m['country']),
                        'previous' => $stats->totals($prevFrom, $prevTo, $m['country']),
                    ])->values(),
                'daily' => $stats->daily($to->copy()->subDays(89), $to, $country),
                'topQueries' => $stats->topQueries($from, $to, $country, 20),
                'topPages' => $stats->topPages($from, $to, $country, 15),
                'newQueries' => $stats->newQueries($country, 10),
            ];
        }

        $steps = collect(array_keys(RunSeoPipeline::STEPS))->mapWithKeys(fn ($s) => [$s => [
            'running' => Cache::has("seo.running.$s"),
            'last' => Cache::get("seo.last.$s"),
        ]]);

        return Inertia::render('seo/index', [
            'market' => $market,
            'markets' => collect(config('fastdevweb.seo.markets'))->map(fn ($m, $code) => ['code' => $code, 'label' => $m['label']])->values(),
            'data' => $data,
            'configured' => $google->isConfigured(),
            'lastDate' => $hasData ? GscStats::latestDate()->toDateString() : null,
            'steps' => $steps,
        ]);
    }

    public function run(Request $request): RedirectResponse
    {
        $step = $request->validate(['step' => ['required', 'in:import,audit,opportunities'], 'initial' => ['boolean']]);
        $options = $step['step'] === 'import' && $request->boolean('initial') ? ['--initial' => true] : [];
        RunSeoPipeline::dispatch($step['step'], $options);
        $labels = ['import' => 'Import Search Console', 'audit' => 'Audit technique', 'opportunities' => 'Analyse des opportunités'];

        return back()->with('success', $labels[$step['step']].' lancé en arrière-plan. Rechargez la page dans quelques minutes.');
    }
}

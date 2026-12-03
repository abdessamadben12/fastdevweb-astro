<?php

namespace App\Services\Blog;

use App\Jobs\TriggerSiteBuild;
use App\Models\Deploy;
use App\Models\Setting;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Http;

/**
 * Rebuild of the public site: GitHub Actions receives a repository_dispatch event,
 * downloads the articles from the export API, runs "astro build" and deploys.
 * Several saves within the debounce delay give a single build.
 */
class SiteBuilder
{
    public static function request(string $reason, ?User $user = null, bool $immediate = false): Deploy
    {
        $deploy = Deploy::where('status', 'queued')->whereNull('dispatched_at')->latest('id')->first();
        if ($deploy) {
            if (! str_contains($deploy->reason, $reason)) {
                $deploy->update(['reason' => mb_substr($deploy->reason.' · '.$reason, 0, 200)]);
            }
            if ($immediate) {
                TriggerSiteBuild::dispatch($deploy->id);
            }

            return $deploy;
        }

        $deploy = Deploy::create([
            'triggered_by' => $user?->id ?? auth()->id(),
            'reason' => mb_substr($reason, 0, 200),
            'status' => 'queued',
        ]);
        $delay = $immediate ? 0 : config('fastdevweb.publish.debounce_seconds');
        TriggerSiteBuild::dispatch($deploy->id)->delay(now()->addSeconds($delay));

        return $deploy;
    }

    /** Sends the repository_dispatch event to GitHub */
    public function dispatch(Deploy $deploy): void
    {
        $repo = Setting::get('github_repo');
        $token = Setting::get('github_token');
        if (! $repo || ! $token) {
            $deploy->update(['status' => 'failed', 'error' => 'Dépôt ou jeton GitHub manquant (page Paramètres).', 'finished_at' => now()]);

            return;
        }

        $response = Http::withToken($token)
            ->acceptJson()
            ->withHeaders(['X-GitHub-Api-Version' => '2022-11-28'])
            ->timeout(20)
            ->post("https://api.github.com/repos/{$repo}/dispatches", [
                'event_type' => Setting::get('github_event_type') ?: 'cms-publish',
                'client_payload' => ['deploy_id' => $deploy->id, 'reason' => $deploy->reason],
            ]);

        if ($response->successful()) {
            $deploy->update(['status' => 'running', 'dispatched_at' => now(), 'started_at' => now(), 'error' => null]);
        } else {
            $deploy->update([
                'status' => 'failed',
                'finished_at' => now(),
                'error' => mb_substr('GitHub '.$response->status().' : '.($response->json('message') ?? $response->body()), 0, 500),
            ]);
        }
    }

    /** Links running deploys to their GitHub Actions run and copies the result */
    public function syncStatuses(): int
    {
        $running = Deploy::where('status', 'running')->whereNotNull('dispatched_at')->orderBy('id')->get();
        if ($running->isEmpty()) {
            return 0;
        }
        $repo = Setting::get('github_repo');
        $token = Setting::get('github_token');
        if (! $repo || ! $token) {
            return 0;
        }

        $runs = collect(Http::withToken($token)->acceptJson()->timeout(20)
            ->get("https://api.github.com/repos/{$repo}/actions/runs", ['event' => 'repository_dispatch', 'per_page' => 20])
            ->json('workflow_runs') ?? [])->sortBy('created_at')->values();

        $taken = Deploy::whereNotNull('github_run_id')->pluck('github_run_id')->all();
        $updated = 0;
        foreach ($running as $deploy) {
            $run = $deploy->github_run_id
                ? $runs->firstWhere('id', $deploy->github_run_id)
                : $runs->first(fn ($r) => ! in_array($r['id'], $taken, true)
                    && strtotime($r['created_at']) >= $deploy->dispatched_at->getTimestamp() - 30);

            if (! $run) {
                if ($deploy->dispatched_at->lt(now()->subHour())) {
                    $deploy->update(['status' => 'failed', 'finished_at' => now(), 'error' => 'Aucune exécution GitHub Actions trouvée après 1 heure.']);
                    $updated++;
                }

                continue;
            }
            $taken[] = $run['id'];
            $data = ['github_run_id' => $run['id'], 'github_run_url' => $run['html_url'] ?? null];
            if (($run['status'] ?? null) === 'completed') {
                $data['status'] = ($run['conclusion'] ?? null) === 'success' ? 'success' : 'failed';
                $data['finished_at'] = isset($run['updated_at']) ? Carbon::parse($run['updated_at'])->setTimezone(config('app.timezone')) : now();
                if ($data['status'] === 'failed') {
                    $data['error'] = 'Résultat GitHub : '.($run['conclusion'] ?? 'inconnu');
                }
            }
            $deploy->update($data);
            $updated++;
        }

        return $updated;
    }
}

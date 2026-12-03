<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PostTranslation;
use App\Models\Redirect;
use App\Services\Blog\SiteBuilder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RedirectController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('redirects/index', [
            'redirects' => Redirect::orderByDesc('updated_at')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'from_path' => ['required', 'string', 'max:255', 'starts_with:/'],
            'to_path' => ['required', 'string', 'max:255'],
        ], [], ['from_path' => 'ancienne URL', 'to_path' => 'nouvelle URL']);

        $from = Redirect::normalize($data['from_path']);
        $to = str_starts_with($data['to_path'], 'http') ? $data['to_path'] : Redirect::normalize($data['to_path']);
        if ($from === $to) {
            return back()->withErrors(['to_path' => 'L\'ancienne et la nouvelle URL sont identiques.']);
        }
        // A live article cannot be hidden behind a redirect
        foreach (config('fastdevweb.locales') as $locale) {
            $live = PostTranslation::whereHas('post', fn ($q) => $q->live())->where('locale', $locale)->get()
                ->first(fn ($t) => $t->publicPath() === $from);
            if ($live) {
                return back()->withErrors(['from_path' => 'Cette URL est celle d\'un article publié.']);
            }
        }

        Redirect::point($from, $to);
        SiteBuilder::request("Redirection $from", $request->user());

        return back()->with('success', 'Redirection 301 enregistrée. Elle sera active après la reconstruction du site.');
    }

    public function destroy(Request $request, Redirect $redirect): RedirectResponse
    {
        $redirect->delete();
        SiteBuilder::request("Suppression redirection {$redirect->from_path}", $request->user());

        return back()->with('success', 'Redirection supprimée.');
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Deploy;
use App\Services\Blog\SiteBuilder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DeployController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('deploys/index', [
            'deploys' => Deploy::with('user:id,name')->latest('id')->paginate(30),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        SiteBuilder::request('Reconstruction manuelle', $request->user(), immediate: true);

        return back()->with('success', 'Reconstruction du site demandée.');
    }
}

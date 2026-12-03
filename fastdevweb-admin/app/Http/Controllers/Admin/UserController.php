<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('users/index', [
            'users' => User::orderBy('name')->get(['id', 'name', 'email', 'role', 'two_factor_confirmed_at', 'two_factor_secret', 'last_login_at', 'created_at'])
                ->map(fn (User $u) => [
                    'id' => $u->id, 'name' => $u->name, 'email' => $u->email, 'role' => $u->role,
                    'two_factor' => $u->hasTwoFactorEnabled(), 'last_login_at' => $u->last_login_at?->toIso8601String(),
                ]),
            'activity' => ActivityLog::with('user:id,name')->latest('id')->limit(40)->get()
                ->map(fn ($a) => ['id' => $a->id, 'action' => $a->action, 'description' => $a->description, 'user' => $a->user?->name,
                    'ip' => $a->ip, 'created_at' => $a->created_at?->toIso8601String()]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', 'unique:users,email'],
            'role' => ['required', Rule::in(User::ROLES)],
            'password' => ['required', Password::min(12)->letters()->numbers()],
        ]);
        $user = User::create($data);
        $user->forceFill(['email_verified_at' => now()])->save();
        ActivityLog::record('user.created', $user, $user->email);

        return back()->with('success', "Compte créé pour {$user->email}. Transmettez-lui son mot de passe temporaire.");
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'role' => ['required', Rule::in(User::ROLES)],
            'password' => ['nullable', Password::min(12)->letters()->numbers()],
            'reset_two_factor' => ['boolean'],
        ]);
        if ($user->is($request->user()) && $data['role'] !== 'admin') {
            return back()->with('error', 'Vous ne pouvez pas retirer votre propre rôle administrateur.');
        }
        $user->fill(['name' => $data['name'], 'role' => $data['role']]);
        if (! empty($data['password'])) {
            $user->password = $data['password'];
        }
        if ($request->boolean('reset_two_factor')) {
            $user->forceFill(['two_factor_secret' => null, 'two_factor_confirmed_at' => null, 'two_factor_recovery_codes' => null]);
        }
        $user->save();
        ActivityLog::record('user.updated', $user, $user->email);

        return back()->with('success', 'Compte mis à jour.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($user->is($request->user())) {
            return back()->with('error', 'Vous ne pouvez pas supprimer votre propre compte.');
        }
        ActivityLog::record('user.deleted', $user, $user->email);
        $user->tokens()->delete();
        $user->delete();

        return back()->with('success', 'Compte supprimé.');
    }
}

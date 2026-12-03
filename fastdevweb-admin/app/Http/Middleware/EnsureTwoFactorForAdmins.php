<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Admins must turn on two-factor authentication before using the dashboard */
class EnsureTwoFactorForAdmins
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if ($user && $user->isAdmin() && config('fastdevweb.require_admin_2fa') && ! $user->hasTwoFactorEnabled()
            && ! $request->routeIs('two-factor.*', 'logout', 'password.confirm')) {
            return redirect()->route('two-factor.show')
                ->with('warning', 'Activez la double authentification pour accéder au tableau de bord.');
        }

        return $next($request);
    }
}

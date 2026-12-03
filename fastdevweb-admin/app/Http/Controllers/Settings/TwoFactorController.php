<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Support\TwoFactor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TwoFactorController extends Controller
{
    public function show(Request $request, TwoFactor $twoFactor): Response
    {
        $user = $request->user();
        $pending = $user->two_factor_secret && ! $user->two_factor_confirmed_at;

        return Inertia::render('settings/two-factor', [
            'enabled' => $user->hasTwoFactorEnabled(),
            'pending' => $pending,
            'qrCode' => $pending ? $twoFactor->qrCodeSvg($user, $user->two_factor_secret) : null,
            'secret' => $pending ? $user->two_factor_secret : null,
            'recoveryCodes' => $request->session()->get('recoveryCodes'),
            'required' => $user->isAdmin() && config('fastdevweb.require_admin_2fa'),
        ]);
    }

    /** Step 1: create a secret, shown as a QR code */
    public function enable(Request $request, TwoFactor $twoFactor): RedirectResponse
    {
        $request->user()->forceFill([
            'two_factor_secret' => $twoFactor->generateSecret(),
            'two_factor_confirmed_at' => null,
            'two_factor_recovery_codes' => null,
        ])->save();

        return back();
    }

    /** Step 2: a first code from the app confirms the setup */
    public function confirm(Request $request, TwoFactor $twoFactor): RedirectResponse
    {
        $request->validate(['code' => ['required', 'string']]);
        $user = $request->user();
        if (! $user->two_factor_secret || ! $twoFactor->verify($user->two_factor_secret, $request->string('code'), $user->id)) {
            throw ValidationException::withMessages(['code' => 'Code invalide. Vérifiez l\'heure de votre téléphone et réessayez.']);
        }
        $codes = $twoFactor->generateRecoveryCodes();
        $user->forceFill(['two_factor_confirmed_at' => now(), 'two_factor_recovery_codes' => $codes])->save();
        ActivityLog::record('user.2fa_enabled', $user);

        return back()->with('recoveryCodes', $codes)->with('success', 'Double authentification activée.');
    }

    public function regenerateCodes(Request $request, TwoFactor $twoFactor): RedirectResponse
    {
        $request->validate(['password' => ['required', 'current_password']]);
        $codes = $twoFactor->generateRecoveryCodes();
        $request->user()->forceFill(['two_factor_recovery_codes' => $codes])->save();

        return back()->with('recoveryCodes', $codes);
    }

    public function disable(Request $request): RedirectResponse
    {
        $request->validate(['password' => ['required', 'current_password']]);
        $request->user()->forceFill([
            'two_factor_secret' => null,
            'two_factor_confirmed_at' => null,
            'two_factor_recovery_codes' => null,
        ])->save();
        ActivityLog::record('user.2fa_disabled', $request->user());

        return back()->with('success', 'Double authentification désactivée.');
    }
}

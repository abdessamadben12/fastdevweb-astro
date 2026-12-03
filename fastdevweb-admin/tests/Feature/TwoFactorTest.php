<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class TwoFactorTest extends TestCase
{
    use RefreshDatabase;

    public function test_admins_must_enable_two_factor_when_required(): void
    {
        config(['fastdevweb.require_admin_2fa' => true]);
        $this->actingAs($this->admin())->get('/dashboard')->assertRedirect(route('two-factor.show'));
        $this->actingAs(User::factory()->create())->get('/dashboard')->assertOk();   // editors are not forced
    }

    public function test_enable_confirm_and_login_with_a_code(): void
    {
        $user = User::factory()->create(['password' => 'mot-de-passe-solide-1']);
        $this->actingAs($user)->post(route('two-factor.enable'));
        $secret = $user->fresh()->two_factor_secret;
        $this->assertNotNull($secret);

        $engine = new Google2FA;
        $this->post(route('two-factor.confirm'), ['code' => '000000'])->assertSessionHasErrors('code');
        $this->post(route('two-factor.confirm'), ['code' => $engine->getCurrentOtp($secret)])->assertSessionHas('recoveryCodes');
        $this->assertTrue($user->fresh()->hasTwoFactorEnabled());

        // Login: password, then code
        auth()->logout();
        $this->post('/login', ['email' => $user->email, 'password' => 'mot-de-passe-solide-1'])->assertRedirect(route('two-factor.login'));
        $this->assertGuest();
        $codes = $user->fresh()->two_factor_recovery_codes;
        $this->post('/two-factor-challenge', ['recovery_code' => $codes[0]])->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($user);
        $this->assertCount(7, $user->fresh()->two_factor_recovery_codes);   // a recovery code works once
    }

    public function test_wrong_codes_are_rate_limited(): void
    {
        $user = User::factory()->create(['password' => 'mot-de-passe-solide-1']);
        $user->forceFill(['two_factor_secret' => (new Google2FA)->generateSecretKey(), 'two_factor_confirmed_at' => now()])->save();
        $this->post('/login', ['email' => $user->email, 'password' => 'mot-de-passe-solide-1']);
        for ($i = 0; $i < 5; $i++) {
            $this->post('/two-factor-challenge', ['code' => '123456']);
        }
        $this->post('/two-factor-challenge', ['code' => '123456'])->assertSessionHasErrors(['code' => 'Trop de tentatives. Réessayez dans 300 secondes.']);
    }
}

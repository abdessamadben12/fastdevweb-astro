<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class CreateAdmin extends Command
{
    protected $signature = 'admin:create {email} {--name=Admin} {--role=admin}';

    protected $description = 'Creates (or resets the password of) an admin account';

    public function handle(): int
    {
        $password = $this->secret('Mot de passe (12 caractères minimum)');
        $validator = Validator::make(
            ['email' => $this->argument('email'), 'password' => $password, 'role' => $this->option('role')],
            ['email' => ['required', 'email'], 'password' => ['required', Password::min(12)->letters()->numbers()], 'role' => ['in:admin,editor']]
        );
        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }
        $user = User::updateOrCreate(
            ['email' => $this->argument('email')],
            ['name' => $this->option('name'), 'password' => $password, 'role' => $this->option('role')]
        );
        $user->forceFill(['email_verified_at' => now()])->save();
        $this->info("Compte {$user->email} ({$user->role}) prêt. Connectez-vous puis activez la double authentification.");

        return self::SUCCESS;
    }
}

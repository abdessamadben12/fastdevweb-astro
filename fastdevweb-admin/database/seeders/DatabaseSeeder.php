<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * First install: php artisan migrate --seed (after php artisan blog:import).
     * Accounts are created with: php artisan admin:create email@domaine.com --name="Nom"
     */
    public function run(): void
    {
        $this->call(SeoKeywordSeeder::class);
    }
}

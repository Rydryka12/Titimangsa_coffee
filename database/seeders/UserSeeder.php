<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@titimangsa.id'],
            [
                'name' => 'Admin Titimangsa',
                'password' => Hash::make('password'),
                'role' => UserRole::Admin,
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );

        User::query()->updateOrCreate(
            ['email' => 'kasir1@titimangsa.id'],
            [
                'name' => 'Raka Pratama',
                'password' => Hash::make('password'),
                'role' => UserRole::Kasir,
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );

        User::query()->updateOrCreate(
            ['email' => 'kasir2@titimangsa.id'],
            [
                'name' => 'Siti Aisyah',
                'password' => Hash::make('password'),
                'role' => UserRole::Kasir,
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );
    }
}

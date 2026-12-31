<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('redirects guests from home to login', function () {
    $this->get('/')
        ->assertRedirect(route('login'));
});

it('redirects admin to admin dashboard after login (FR-01)', function () {
    $admin = User::factory()->admin()->create([
        'email' => 'admin@titimangsa.id',
        'password' => 'password',
    ]);

    $this->post('/login', [
        'email' => $admin->email,
        'password' => 'password',
    ])->assertRedirect(route('admin.dashboard'));

    $this->assertAuthenticatedAs($admin);
});

it('redirects kasir to kasir POS after login (FR-01)', function () {
    $kasir = User::factory()->kasir()->create([
        'email' => 'kasir1@titimangsa.id',
        'password' => 'password',
    ]);

    $this->post('/login', [
        'email' => $kasir->email,
        'password' => 'password',
    ])->assertRedirect(route('kasir.pos'));

    $this->assertAuthenticatedAs($kasir);
});

it('redirects authenticated users from home according to role (FR-01)', function () {
    $admin = User::factory()->admin()->create();
    $kasir = User::factory()->kasir()->create();

    $this->actingAs($admin)->get('/')->assertRedirect(route('admin.dashboard'));
    $this->actingAs($kasir)->get('/')->assertRedirect(route('kasir.pos'));
});

it('rejects invalid credentials on login', function () {
    $user = User::factory()->kasir()->create([
        'password' => 'password',
    ]);

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
});

it('disables public registration routes (FR-02)', function () {
    $this->get('/register')->assertNotFound();
    $this->post('/register', [
        'name' => 'Public User',
        'email' => 'public@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ])->assertNotFound();
});

it('rejects login for inactive user accounts (FR-02)', function () {
    $inactive = User::factory()->kasir()->inactive()->create([
        'password' => 'password',
    ]);

    $this->post('/login', [
        'email' => $inactive->email,
        'password' => 'password',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
});

it('logs out and rejects an active session when the user is deactivated (FR-02)', function () {
    $kasir = User::factory()->kasir()->create();

    $this->actingAs($kasir)
        ->get(route('kasir.pos'))
        ->assertOk();

    $kasir->update(['is_active' => false]);

    $this->get(route('kasir.pos'))
        ->assertRedirect(route('login'))
        ->assertSessionHas('error');

    $this->assertGuest();
});

it('forbids kasir from accessing admin routes (403)', function () {
    $kasir = User::factory()->kasir()->create();

    $this->actingAs($kasir)
        ->get(route('admin.dashboard'))
        ->assertForbidden();
});

it('forbids admin from accessing kasir routes (403)', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('kasir.pos'))
        ->assertForbidden();
});

it('hides demo buttons outside the local environment (FR-03)', function () {
    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/login')
            ->where('showDemoButtons', false)
        );
});

it('shows demo buttons in the local environment (FR-03)', function () {
    app()->detectEnvironment(fn () => 'local');

    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/login')
            ->where('showDemoButtons', true)
        );
});

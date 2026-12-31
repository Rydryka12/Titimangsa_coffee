<?php

use App\Enums\UserRole;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

it('allows admin to create and toggle kasir accounts (FR-14)', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('admin.cashiers.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/cashiers/index')
        );

    $this->actingAs($admin)
        ->post(route('admin.cashiers.store'), [
            'name' => 'Kasir Baru',
            'email' => 'BARU@Titimangsa.id',
            'password' => 'password123',
        ])
        ->assertRedirect(route('admin.cashiers.index'));

    $cashier = User::query()->where('email', 'baru@titimangsa.id')->firstOrFail();

    expect($cashier->role)->toBe(UserRole::Kasir)
        ->and($cashier->is_active)->toBeTrue()
        ->and(Hash::check('password123', $cashier->password))->toBeTrue();

    $this->actingAs($admin)
        ->patch(route('admin.cashiers.toggle', $cashier))
        ->assertRedirect(route('admin.cashiers.index'));

    expect($cashier->refresh()->is_active)->toBeFalse();

    $this->actingAs($admin)
        ->patch(route('admin.cashiers.toggle', $cashier))
        ->assertRedirect(route('admin.cashiers.index'));

    expect($cashier->refresh()->is_active)->toBeTrue();
});

it('rejects kasir password shorter than 8 characters (FR-14)', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->post(route('admin.cashiers.store'), [
            'name' => 'Pendek',
            'email' => 'pendek@titimangsa.id',
            'password' => '1234567',
        ])
        ->assertSessionHasErrors('password');
});

it('forbids toggling an admin account through cashier toggle route', function () {
    $admin = User::factory()->admin()->create();
    $otherAdmin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->patch(route('admin.cashiers.toggle', $otherAdmin))
        ->assertNotFound();
});

it('forbids kasir from accessing cashier management', function () {
    $kasir = User::factory()->kasir()->create();

    $this->actingAs($kasir)
        ->get(route('admin.cashiers.index'))
        ->assertForbidden();
});

it('deletes an unused kasir account and blocks deleting one with transactions', function () {
    $admin = User::factory()->admin()->create();
    $unusedKasir = User::factory()->kasir()->create();
    $usedKasir = User::factory()->kasir()->create();
    Transaction::factory()->for($usedKasir)->create();

    $this->actingAs($admin)
        ->delete(route('admin.cashiers.destroy', $unusedKasir))
        ->assertRedirect(route('admin.cashiers.index'))
        ->assertSessionHas('success');

    expect(User::query()->whereKey($unusedKasir->id)->exists())->toBeFalse();

    $this->actingAs($admin)
        ->delete(route('admin.cashiers.destroy', $usedKasir))
        ->assertRedirect(route('admin.cashiers.index'))
        ->assertSessionHas('error');

    expect(User::query()->whereKey($usedKasir->id)->exists())->toBeTrue();
});

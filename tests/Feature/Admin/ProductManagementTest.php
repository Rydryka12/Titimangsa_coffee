<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\TransactionItem;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('allows admin to view, create, update, and toggle products (FR-13)', function () {
    $admin = User::factory()->admin()->create();
    $category = Category::factory()->create(['name' => 'Coffee Base']);

    $this->actingAs($admin)
        ->get(route('admin.products.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/index')
            ->has('categories', 1)
        );

    $this->actingAs($admin)
        ->post(route('admin.products.store'), [
            'category_id' => $category->id,
            'name' => 'Kopi Susu Gula Aren',
            'description' => 'Espresso dengan susu segar dan gula aren.',
            'sell_price' => 18000,
            'cost_price' => 9000,
        ])
        ->assertRedirect(route('admin.products.index'));

    $product = Product::query()->where('name', 'Kopi Susu Gula Aren')->firstOrFail();

    expect($product->sell_price)->toBe(18000)
        ->and($product->cost_price)->toBe(9000)
        ->and($product->description)->toBe('Espresso dengan susu segar dan gula aren.')
        ->and($product->is_active)->toBeTrue();

    $this->actingAs($admin)
        ->put(route('admin.products.update', $product), [
            'category_id' => $category->id,
            'name' => 'Kopi Susu Aren Spesial',
            'sell_price' => 20000,
            'cost_price' => 10000,
        ])
        ->assertRedirect(route('admin.products.index'));

    $product->refresh();

    expect($product->name)->toBe('Kopi Susu Aren Spesial')
        ->and($product->sell_price)->toBe(20000);

    $this->actingAs($admin)
        ->patch(route('admin.products.toggle', $product))
        ->assertRedirect(route('admin.products.index'));

    expect($product->refresh()->is_active)->toBeFalse();
});

it('forbids kasir from managing products', function () {
    $kasir = User::factory()->kasir()->create();
    $category = Category::factory()->create();

    $this->actingAs($kasir)
        ->get(route('admin.products.index'))
        ->assertForbidden();

    $this->actingAs($kasir)
        ->post(route('admin.products.store'), [
            'category_id' => $category->id,
            'name' => 'Unauthorized',
            'sell_price' => 10000,
            'cost_price' => 5000,
            'stock' => 10,
        ])
        ->assertForbidden();
});

it('validates product price rules', function () {
    $admin = User::factory()->admin()->create();
    $category = Category::factory()->create();

    $this->actingAs($admin)
        ->post(route('admin.products.store'), [
            'category_id' => $category->id,
            'name' => '',
            'sell_price' => -100,
            'cost_price' => -50,
        ])
        ->assertSessionHasErrors(['name', 'sell_price', 'cost_price']);
});

it('deletes an unused product and blocks deleting a product used in transactions', function () {
    $admin = User::factory()->admin()->create();
    $unused = Product::factory()->create(['name' => 'Menu Uji Hapus']);
    $used = Product::factory()->create(['name' => 'Menu Sudah Terjual']);
    TransactionItem::factory()->for($used)->create();

    $this->actingAs($admin)
        ->delete(route('admin.products.destroy', $unused))
        ->assertRedirect(route('admin.products.index'))
        ->assertSessionHas('success');

    expect(Product::query()->whereKey($unused->id)->exists())->toBeFalse();

    $this->actingAs($admin)
        ->delete(route('admin.products.destroy', $used))
        ->assertRedirect(route('admin.products.index'))
        ->assertSessionHas('error');

    expect(Product::query()->whereKey($used->id)->exists())->toBeTrue();
});

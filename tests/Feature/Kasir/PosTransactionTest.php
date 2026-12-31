<?php

use App\Enums\OrderType;
use App\Enums\PaymentMethod;
use App\Enums\TransactionStatus;
use App\Models\Category;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('shows only active products on the POS page without stock field', function () {
    $kasir = User::factory()->kasir()->create();
    $category = Category::factory()->create(['name' => 'Coffee Base']);
    Product::factory()->for($category)->create(['name' => 'Active Coffee', 'is_active' => true]);
    Product::factory()->for($category)->inactive()->create(['name' => 'Hidden Coffee']);

    $this->actingAs($kasir)
        ->get(route('kasir.pos'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('kasir/pos')
            ->has('products', 1)
            ->where('products.0.name', 'Active Coffee')
            ->has('products.0.is_best_seller')
            ->has('products.0.is_recommended')
            ->missing('products.0.stock')
        );
});

it('creates cash transaction, calculates total on server, ignores stock, and snapshots items', function () {
    $kasir = User::factory()->kasir()->create();
    $product = Product::factory()->create([
        'name' => 'Kopi Susu Titimangsa',
        'sell_price' => 18000,
        'cost_price' => 9000,
        'stock' => 0,
    ]);

    $this->actingAs($kasir)
        ->post(route('kasir.transactions.store'), [
            'order_type' => OrderType::DineIn->value,
            'payment_method' => PaymentMethod::Tunai->value,
            'cash_received' => 50000,
            'total' => 1,
            'items' => [
                ['product_id' => $product->id, 'qty' => 2, 'sell_price' => 1],
            ],
        ])
        ->assertRedirect(route('kasir.pos'))
        ->assertSessionHas('receipt');

    $transaction = Transaction::query()->with('items')->firstOrFail();

    expect($transaction->invoice_no)->toBe(Transaction::formatInvoiceNumber($transaction->id))
        ->and($transaction->total)->toBe(36000)
        ->and($transaction->cash_received)->toBe(50000)
        ->and($transaction->change_amount)->toBe(14000)
        ->and($transaction->status)->toBe(TransactionStatus::Selesai)
        ->and($transaction->items)->toHaveCount(1)
        ->and($transaction->items->first()->product_name)->toBe('Kopi Susu Titimangsa')
        ->and($transaction->items->first()->sell_price)->toBe(18000)
        ->and($transaction->items->first()->cost_price)->toBe(9000)
        ->and($transaction->items->first()->subtotal)->toBe(36000);

    $product->update(['sell_price' => 25000]);

    expect($transaction->items()->first()->sell_price)->toBe(18000);
});

it('stores null cash_received and change_amount for QRIS and Transfer', function () {
    $kasir = User::factory()->kasir()->create();
    $product = Product::factory()->create(['sell_price' => 20000]);

    $this->actingAs($kasir)
        ->post(route('kasir.transactions.store'), [
            'order_type' => OrderType::TakeAway->value,
            'payment_method' => PaymentMethod::Qris->value,
            'cash_received' => 50000,
            'items' => [
                ['product_id' => $product->id, 'qty' => 1],
            ],
        ])
        ->assertRedirect(route('kasir.pos'));

    $transaction = Transaction::query()->firstOrFail();

    expect($transaction->payment_method)->toBe(PaymentMethod::Qris)
        ->and($transaction->cash_received)->toBeNull()
        ->and($transaction->change_amount)->toBeNull();
});

it('rejects cash transaction when cash received is insufficient', function () {
    $kasir = User::factory()->kasir()->create();
    $product = Product::factory()->create(['sell_price' => 20000]);

    $this->actingAs($kasir)
        ->post(route('kasir.transactions.store'), [
            'order_type' => OrderType::DineIn->value,
            'payment_method' => PaymentMethod::Tunai->value,
            'cash_received' => 10000,
            'items' => [
                ['product_id' => $product->id, 'qty' => 1],
            ],
        ])
        ->assertSessionHasErrors('cash_received');

    expect(Transaction::query()->count())->toBe(0);
});

<?php

use App\Enums\OrderType;
use App\Enums\PaymentMethod;
use App\Enums\TransactionStatus;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;

it('configures timezone to Asia/Jakarta', function () {
    expect(config('app.timezone'))->toBe('Asia/Jakarta');
});

it('seeds 1 admin, 2 kasir, 3 categories, and products idempotently', function () {
    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);

    expect(User::query()->where('role', UserRole::Admin)->count())->toBe(1)
        ->and(User::query()->where('role', UserRole::Kasir)->count())->toBe(2)
        ->and(Category::query()->count())->toBe(3)
        ->and(Product::query()->count())->toBe(22);

    $admin = User::query()->where('email', 'admin@titimangsa.id')->firstOrFail();
    expect($admin->isAdmin())->toBeTrue()
        ->and($admin->is_active)->toBeTrue();

    expect(Category::query()->pluck('name')->all())
        ->toEqualCanonicalizing(['Coffee Base', 'Non Coffee', 'Meals/Snack']);

    expect(Product::query()->lowStock()->count())->toBe(4);
});

it('casts enums and integers properly across models and relationships', function () {
    $admin = User::factory()->admin()->create();
    $kasir = User::factory()->kasir()->create();
    $category = Category::factory()->create(['name' => 'Coffee Base']);
    $product = Product::factory()->for($category)->create([
        'name' => 'Kopi Susu Titimangsa',
        'sell_price' => 18000,
        'cost_price' => 9000,
        'stock' => 20,
    ]);

    $transaction = Transaction::factory()->for($kasir)->create([
        'invoice_no' => Transaction::formatInvoiceNumber(1),
        'order_type' => OrderType::DineIn,
        'payment_method' => PaymentMethod::Tunai,
        'total' => 36000,
        'cash_received' => 50000,
        'change_amount' => 14000,
    ]);

    $item = TransactionItem::factory()
        ->for($transaction)
        ->for($product)
        ->create([
            'product_name' => $product->name,
            'sell_price' => $product->sell_price,
            'cost_price' => $product->cost_price,
            'qty' => 2,
            'subtotal' => 36000,
        ]);

    $voided = Transaction::factory()->for($kasir)->voided($admin, 'Salah pesanan')->create();

    expect($transaction->invoice_no)->toBe('KL-000001')
        ->and($transaction->order_type)->toBe(OrderType::DineIn)
        ->and($transaction->payment_method)->toBe(PaymentMethod::Tunai)
        ->and($transaction->status)->toBe(TransactionStatus::Selesai)
        ->and($transaction->user->is($kasir))->toBeTrue()
        ->and($transaction->items)->toHaveCount(1)
        ->and($item->product->is($product))->toBeTrue()
        ->and($voided->isVoided())->toBeTrue()
        ->and($voided->voidedBy->is($admin))->toBeTrue()
        ->and(Transaction::query()->completed()->count())->toBe(1)
        ->and($kasir->transactions)->toHaveCount(2)
        ->and($admin->voidedTransactions)->toHaveCount(1);
});

it('keeps transaction item snapshot unchanged when product price changes', function () {
    $product = Product::factory()->create([
        'name' => 'Aren Latte',
        'sell_price' => 22000,
        'cost_price' => 11000,
    ]);

    $item = TransactionItem::factory()->for($product)->create([
        'product_name' => $product->name,
        'sell_price' => $product->sell_price,
        'cost_price' => $product->cost_price,
        'qty' => 1,
        'subtotal' => 22000,
    ]);

    $product->update([
        'name' => 'Aren Latte Baru',
        'sell_price' => 25000,
        'cost_price' => 13000,
    ]);

    $item->refresh();

    expect($item->product_name)->toBe('Aren Latte')
        ->and($item->sell_price)->toBe(22000)
        ->and($item->cost_price)->toBe(11000)
        ->and($item->subtotal)->toBe(22000);
});

it('filters active and low stock products correctly', function () {
    Product::factory()->create(['stock' => 10, 'is_active' => true]);
    Product::factory()->create(['stock' => 11, 'is_active' => true]);
    Product::factory()->inactive()->create(['stock' => 2]);

    expect(Product::query()->active()->count())->toBe(2)
        ->and(Product::query()->lowStock()->count())->toBe(1);
});

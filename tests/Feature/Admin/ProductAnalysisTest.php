<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('ranks sold products from highest to lowest and includes daily recap', function () {
    $admin = User::factory()->admin()->create();
    $kasir = User::factory()->kasir()->create();
    $category = Category::factory()->create(['name' => 'Coffee Base']);
    $today = now('Asia/Jakarta')->toDateString();

    $pTop = Product::factory()->for($category)->create(['name' => 'Aren Latte']);
    $pLow = Product::factory()->for($category)->create(['name' => 'Espresso']);
    $pZero = Product::factory()->for($category)->create(['name' => 'Americano']);

    $tx = Transaction::factory()->for($kasir)->create(['total' => 100000]);
    TransactionItem::factory()->for($tx)->for($pTop)->create([
        'product_name' => 'Aren Latte',
        'qty' => 4,
        'subtotal' => 88000,
    ]);
    TransactionItem::factory()->for($tx)->for($pLow)->create([
        'product_name' => 'Espresso',
        'qty' => 1,
        'subtotal' => 12000,
    ]);

    $voided = Transaction::factory()->for($kasir)->voided($admin)->create(['total' => 50000]);
    TransactionItem::factory()->for($voided)->for($pZero)->create([
        'product_name' => 'Americano',
        'qty' => 5,
        'subtotal' => 50000,
    ]);

    $this->actingAs($admin)
        ->get(route('admin.analysis.index', [
            'start_date' => $today,
            'end_date' => $today,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/analysis/index')
            ->where('summary.total_items_sold', 5)
            ->where('summary.total_revenue', 100000)
            ->where('summary.top_product_name', 'Aren Latte')
            ->where('summary.top_product_qty', 4)
            ->where('summary.unsold_product_count', 1)
            ->has('productRanking', 3)
            ->where('productRanking.0.name', 'Aren Latte')
            ->where('productRanking.1.name', 'Espresso')
            ->where('productRanking.2.name', 'Americano')
            ->where('productRanking.2.qty_sold', 0)
            ->has('dailyRecap', 1)
            ->where('dailyRecap.0.total_qty', 5)
            ->has('recommendations.highlights', 3)
            ->where('recommendations.highlights.0.type', 'top')
        );
});

it('forbids kasir from accessing product analysis page', function () {
    $kasir = User::factory()->kasir()->create();

    $this->actingAs($kasir)
        ->get(route('admin.analysis.index'))
        ->assertForbidden();
});

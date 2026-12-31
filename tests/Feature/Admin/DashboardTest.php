<?php

use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('shows revenue summary, 7-day chart, cashier breakdown, and top products on dashboard without stock card', function () {
    $admin = User::factory()->admin()->create();
    $kasir = User::factory()->kasir()->create(['name' => 'Raka Pratama']);
    $product = Product::factory()->create(['name' => 'Kopi Susu']);

    $completed = Transaction::factory()->for($kasir)->create(['total' => 54000]);
    TransactionItem::factory()->for($completed)->for($product)->create([
        'product_name' => 'Kopi Susu',
        'qty' => 3,
        'subtotal' => 54000,
    ]);

    $voided = Transaction::factory()->for($kasir)->voided($admin)->create(['total' => 99000]);
    TransactionItem::factory()->for($voided)->for($product)->create([
        'product_name' => 'Kopi Susu',
        'qty' => 5,
        'subtotal' => 99000,
    ]);

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('summary.revenue_today', 54000)
            ->where('summary.revenue_week', 54000)
            ->where('summary.revenue_month', 54000)
            ->has('chart7Days', 7)
            ->has('revenueByCashier', 1)
            ->where('revenueByCashier.0.cashier_name', 'Raka Pratama')
            ->where('revenueByCashier.0.revenue', 54000)
            ->has('topProducts', 1)
            ->where('topProducts.0.qty_sold', 3)
            ->missing('lowStockProducts')
        );
});

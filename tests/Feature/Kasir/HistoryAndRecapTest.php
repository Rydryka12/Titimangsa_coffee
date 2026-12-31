<?php

use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('shows only the authenticated kasir own transactions in history (FR-10)', function () {
    $kasir1 = User::factory()->kasir()->create();
    $kasir2 = User::factory()->kasir()->create();

    $ownTx = Transaction::factory()->for($kasir1)->create(['invoice_no' => 'KL-000001']);
    TransactionItem::factory()->for($ownTx)->create();

    $otherTx = Transaction::factory()->for($kasir2)->create(['invoice_no' => 'KL-000002']);
    TransactionItem::factory()->for($otherTx)->create();

    $this->actingAs($kasir1)
        ->get(route('kasir.history'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('kasir/history')
            ->has('transactions.data', 1)
            ->where('transactions.data.0.invoice_no', 'KL-000001')
        );
});

it('calculates daily recap excluding voided and other kasir transactions (FR-11)', function () {
    $kasir = User::factory()->kasir()->create();
    $otherKasir = User::factory()->kasir()->create();

    $tx = Transaction::factory()->for($kasir)->create(['total' => 36000]);
    TransactionItem::factory()->for($tx)->create(['qty' => 2, 'subtotal' => 36000]);

    $voided = Transaction::factory()->for($kasir)->voided()->create(['total' => 50000]);
    TransactionItem::factory()->for($voided)->create(['qty' => 3, 'subtotal' => 50000]);

    $other = Transaction::factory()->for($otherKasir)->create(['total' => 40000]);
    TransactionItem::factory()->for($other)->create(['qty' => 2, 'subtotal' => 40000]);

    $this->actingAs($kasir)
        ->get(route('kasir.recap', ['period' => 'harian']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('kasir/recap')
            ->where('period', 'harian')
            ->where('summary.total_revenue', 36000)
            ->where('summary.transaction_count', 1)
            ->where('summary.items_sold', 2)
            ->has('chartData', 24)
            ->has('paymentSummary', 3)
            ->where('paymentSummary.0.method', 'tunai')
            ->where('paymentSummary.0.revenue', 36000)
            ->has('dailyProducts', 1)
            ->where('dailyProducts.0.total_qty', 2)
        );
});

it('returns 7 day bars starting from Monday for weekly recap (FR-11)', function () {
    $kasir = User::factory()->kasir()->create();

    $this->actingAs($kasir)
        ->get(route('kasir.recap', ['period' => 'mingguan']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('kasir/recap')
            ->where('period', 'mingguan')
            ->has('chartData', 7)
            ->where('chartData.0.label', 'Sen')
            ->where('chartData.6.label', 'Min')
        );
});

it('returns daily bars for the current month on monthly recap', function () {
    $kasir = User::factory()->kasir()->create();
    $daysInMonth = now('Asia/Jakarta')->daysInMonth;

    $this->actingAs($kasir)
        ->get(route('kasir.recap', ['period' => 'bulanan']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('kasir/recap')
            ->where('period', 'bulanan')
            ->has('chartData', $daysInMonth)
        );
});

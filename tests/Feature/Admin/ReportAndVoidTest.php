<?php

use App\Enums\TransactionStatus;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('filters report by date range and cashier and excludes voided transactions from totals (FR-15)', function () {
    $admin = User::factory()->admin()->create();
    $kasir1 = User::factory()->kasir()->create();
    $kasir2 = User::factory()->kasir()->create();
    $today = now('Asia/Jakarta')->toDateString();

    $tx1 = Transaction::factory()->for($kasir1)->create(['total' => 40000]);
    TransactionItem::factory()->for($tx1)->create(['subtotal' => 40000]);

    $txVoid = Transaction::factory()->for($kasir1)->voided($admin)->create(['total' => 25000]);
    TransactionItem::factory()->for($txVoid)->create(['subtotal' => 25000]);

    $txOther = Transaction::factory()->for($kasir2)->create(['total' => 60000]);
    TransactionItem::factory()->for($txOther)->create(['subtotal' => 60000]);

    $this->actingAs($admin)
        ->get(route('admin.reports.index', [
            'start_date' => $today,
            'end_date' => $today,
            'cashier_id' => $kasir1->id,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/reports/index')
            ->where('summary.total_revenue', 40000)
            ->where('summary.transaction_count', 1)
            ->where('summary.average_transaction', 40000)
            ->has('transactions', 2)
            ->has('chartData', 1)
            ->where('chartGroupedByMonth', false)
            ->has('paymentSummary', 3)
            ->where('paymentSummary.0.method', 'tunai')
            ->where('paymentSummary.0.revenue', 40000)
        );
});

it('voids a transaction with required reason and prevents double voiding', function () {
    $admin = User::factory()->admin()->create();
    $kasir = User::factory()->kasir()->create();
    $product = Product::factory()->create();

    $transaction = Transaction::factory()->for($kasir)->create(['total' => 36000]);
    TransactionItem::factory()->for($transaction)->for($product)->create([
        'qty' => 2,
        'subtotal' => 36000,
    ]);

    $this->actingAs($admin)
        ->post(route('admin.transactions.void', $transaction), [
            'reason' => 'Pelanggan membatalkan pesanan',
        ])
        ->assertRedirect();

    $transaction->refresh();

    expect($transaction->status)->toBe(TransactionStatus::Dibatalkan)
        ->and($transaction->void_reason)->toBe('Pelanggan membatalkan pesanan')
        ->and($transaction->voided_by)->toBe($admin->id);

    $this->actingAs($admin)
        ->post(route('admin.transactions.void', $transaction), [
            'reason' => 'Coba batal ulang',
        ])
        ->assertSessionHasErrors('reason');
});

it('requires a reason when voiding a transaction (FR-16)', function () {
    $admin = User::factory()->admin()->create();
    $transaction = Transaction::factory()->create();

    $this->actingAs($admin)
        ->post(route('admin.transactions.void', $transaction), [
            'reason' => '',
        ])
        ->assertSessionHasErrors('reason');

    expect($transaction->refresh()->status)->toBe(TransactionStatus::Selesai);
});

it('forbids kasir from voiding transactions or viewing reports', function () {
    $kasir = User::factory()->kasir()->create();
    $transaction = Transaction::factory()->for($kasir)->create();

    $this->actingAs($kasir)
        ->get(route('admin.reports.index'))
        ->assertForbidden();

    $this->actingAs($kasir)
        ->post(route('admin.transactions.void', $transaction), [
            'reason' => 'Tidak boleh',
        ])
        ->assertForbidden();
});

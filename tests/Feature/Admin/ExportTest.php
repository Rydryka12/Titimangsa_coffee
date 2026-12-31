<?php

use App\Exports\SalesReportExport;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\User;
use App\Queries\ReportQuery;

it('exports PDF and Excel matching filtered report totals (FR-17)', function () {
    $admin = User::factory()->admin()->create();
    $kasir = User::factory()->kasir()->create();
    $today = now('Asia/Jakarta')->toDateString();

    $tx = Transaction::factory()->for($kasir)->create(['total' => 54000]);
    TransactionItem::factory()->for($tx)->create(['subtotal' => 54000, 'qty' => 3]);

    Transaction::factory()->for($kasir)->voided($admin)->create(['total' => 20000]);

    $report = (new ReportQuery)->build($today, $today, $kasir->id);
    $export = new SalesReportExport($report);
    $rows = $export->array();
    $summaryRow = end($rows);

    expect($report['summary']['total_revenue'])->toBe(54000)
        ->and($summaryRow[7])->toBe(54000)
        ->and($summaryRow[6])->toBe(1);

    $pdfResponse = $this->actingAs($admin)
        ->get(route('admin.exports.pdf', [
            'start_date' => $today,
            'end_date' => $today,
            'cashier_id' => $kasir->id,
        ]));

    $pdfResponse->assertOk();
    expect($pdfResponse->headers->get('content-type'))->toContain('application/pdf');

    $excelResponse = $this->actingAs($admin)
        ->get(route('admin.exports.excel', [
            'start_date' => $today,
            'end_date' => $today,
            'cashier_id' => $kasir->id,
        ]));

    $excelResponse->assertOk();
    expect($excelResponse->headers->get('content-disposition'))->toContain('.xlsx');
});

it('forbids kasir from downloading exports', function () {
    $kasir = User::factory()->kasir()->create();

    $this->actingAs($kasir)
        ->get(route('admin.exports.pdf'))
        ->assertForbidden();

    $this->actingAs($kasir)
        ->get(route('admin.exports.excel'))
        ->assertForbidden();
});

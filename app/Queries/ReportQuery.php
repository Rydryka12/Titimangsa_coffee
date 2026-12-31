<?php

namespace App\Queries;

use App\Enums\PaymentMethod;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;

class ReportQuery
{
    /**
     * Resolve report filters from HTTP request using Asia/Jakarta timezone.
     *
     * @return array{start_date: string, end_date: string, cashier_id: int|null}
     */
    public static function filtersFromRequest(Request $request): array
    {
        $now = CarbonImmutable::now('Asia/Jakarta');

        $startDate = is_string($request->query('start_date')) && $request->query('start_date') !== ''
            ? $request->query('start_date')
            : $now->startOfMonth()->toDateString();

        $endDate = is_string($request->query('end_date')) && $request->query('end_date') !== ''
            ? $request->query('end_date')
            : $now->toDateString();

        $cashierIdRaw = $request->query('cashier_id');
        $cashierId = is_numeric($cashierIdRaw) && (int) $cashierIdRaw > 0
            ? (int) $cashierIdRaw
            : null;

        return [
            'start_date' => $startDate,
            'end_date' => $endDate,
            'cashier_id' => $cashierId,
        ];
    }

    /**
     * Default filters for the current month (used by Dashboard export).
     *
     * @return array{start_date: string, end_date: string, cashier_id: int|null}
     */
    public static function currentMonthFilters(): array
    {
        $now = CarbonImmutable::now('Asia/Jakarta');

        return [
            'start_date' => $now->startOfMonth()->toDateString(),
            'end_date' => $now->endOfMonth()->toDateString(),
            'cashier_id' => null,
        ];
    }

    /**
     * Build report data (shared across screen, PDF, and Excel so totals always match).
     *
     * @return array{
     *     filters: array{start_date: string, end_date: string, cashier_id: int|null, cashier_name: string},
     *     summary: array{total_revenue: int, transaction_count: int, average_transaction: int},
     *     payment_summary: array<int, array{method: string, label: string, revenue: int, transaction_count: int, percentage: int}>,
     *     rows: array<int, array<string, mixed>>
     * }
     */
    public function build(string $startDate, string $endDate, ?int $cashierId = null): array
    {
        $start = CarbonImmutable::parse($startDate, 'Asia/Jakarta')->startOfDay();
        $end = CarbonImmutable::parse($endDate, 'Asia/Jakarta')->endOfDay();

        $cashierName = 'Semua Kasir';
        if ($cashierId !== null) {
            $cashierName = User::query()->where('id', $cashierId)->value('name') ?? 'Kasir Tidak Ditemukan';
        }

        $query = Transaction::query()
            ->with(['items', 'user:id,name', 'voidedBy:id,name'])
            ->whereBetween('created_at', [$start, $end])
            ->latest('id');

        if ($cashierId !== null) {
            $query->where('user_id', $cashierId);
        }

        $transactions = $query->get();

        $completed = $transactions->filter(
            static fn (Transaction $transaction): bool => ! $transaction->isVoided(),
        );

        $totalRevenue = (int) $completed->sum('total');
        $transactionCount = $completed->count();
        $averageTransaction = $transactionCount > 0
            ? (int) round($totalRevenue / $transactionCount)
            : 0;

        $paymentSummary = [];
        foreach (PaymentMethod::cases() as $method) {
            $methodTransactions = $completed->filter(
                static fn (Transaction $transaction): bool => $transaction->payment_method === $method,
            );
            $methodRevenue = (int) $methodTransactions->sum('total');
            $methodCount = $methodTransactions->count();

            $paymentSummary[] = [
                'method' => $method->value,
                'label' => $method->label(),
                'revenue' => $methodRevenue,
                'transaction_count' => $methodCount,
                'percentage' => $totalRevenue > 0
                    ? (int) round(($methodRevenue / $totalRevenue) * 100)
                    : 0,
            ];
        }

        $rows = $transactions->map(function (Transaction $transaction): array {
            $itemSummary = $transaction->items
                ->map(fn (TransactionItem $item): string => "{$item->product_name} ({$item->qty})")
                ->implode(', ');

            return [
                'id' => $transaction->id,
                'invoice_no' => $transaction->invoice_no,
                'created_at' => $transaction->created_at?->timezone('Asia/Jakarta')->toIso8601String() ?? '',
                'created_at_formatted' => $transaction->created_at?->timezone('Asia/Jakarta')->format('d/m/Y H:i') ?? '-',
                'cashier_name' => $transaction->user?->name ?? '-',
                'order_type' => $transaction->order_type->value,
                'order_type_label' => $transaction->order_type->label(),
                'payment_method' => $transaction->payment_method->value,
                'payment_method_label' => $transaction->payment_method->label(),
                'item_summary' => $itemSummary,
                'total' => $transaction->total,
                'cash_received' => $transaction->cash_received,
                'change_amount' => $transaction->change_amount,
                'status' => $transaction->status->value,
                'status_label' => $transaction->status->label(),
                'void_reason' => $transaction->void_reason,
                'voided_by_name' => $transaction->voidedBy?->name,
                'voided_at_formatted' => $transaction->voided_at?->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
                'items' => $transaction->items->map(fn (TransactionItem $item): array => [
                    'id' => $item->id,
                    'product_name' => $item->product_name,
                    'sell_price' => $item->sell_price,
                    'qty' => $item->qty,
                    'subtotal' => $item->subtotal,
                ])->values()->all(),
            ];
        })->values()->all();

        return [
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'cashier_id' => $cashierId,
                'cashier_name' => $cashierName,
            ],
            'summary' => [
                'total_revenue' => $totalRevenue,
                'transaction_count' => $transactionCount,
                'average_transaction' => $averageTransaction,
            ],
            'payment_summary' => $paymentSummary,
            'rows' => $rows,
        ];
    }
}

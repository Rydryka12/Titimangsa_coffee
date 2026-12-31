<?php

namespace App\Http\Controllers\Kasir;

use App\Enums\PaymentMethod;
use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RecapController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $periodParam = $request->query('period');
        $period = match ($periodParam) {
            'mingguan' => 'mingguan',
            'bulanan' => 'bulanan',
            default => 'harian',
        };

        $now = CarbonImmutable::now('Asia/Jakarta');

        if ($period === 'bulanan') {
            $start = $now->startOfMonth();
            $end = $now->endOfMonth();
            $periodLabel = $now->translatedFormat('F Y');
        } elseif ($period === 'mingguan') {
            $start = $now->startOfWeek(CarbonImmutable::MONDAY);
            $end = $now->endOfWeek(CarbonImmutable::SUNDAY);
            $periodLabel = $start->translatedFormat('d M').' - '.$end->translatedFormat('d M Y');
        } else {
            $start = $now->startOfDay();
            $end = $now->endOfDay();
            $periodLabel = $now->translatedFormat('l, d F Y');
        }

        $transactions = Transaction::query()
            ->where('user_id', $user->id)
            ->completed()
            ->whereBetween('created_at', [$start, $end])
            ->with('items:id,transaction_id,product_name,qty,subtotal')
            ->get();

        $totalRevenue = (int) $transactions->sum('total');
        $transactionCount = $transactions->count();
        $itemsSold = (int) $transactions->sum(
            fn (Transaction $transaction): int => (int) $transaction->items->sum('qty'),
        );

        $paymentSummary = [];
        foreach (PaymentMethod::cases() as $method) {
            $methodTransactions = $transactions->filter(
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

        $chartData = [];
        $dailyProductsMap = [];

        foreach ($transactions as $transaction) {
            $txDate = $transaction->created_at?->timezone('Asia/Jakarta');
            if ($txDate === null) {
                continue;
            }

            $dateKey = $txDate->toDateString();
            if (! isset($dailyProductsMap[$dateKey])) {
                $dailyProductsMap[$dateKey] = [
                    'date' => $dateKey,
                    'date_label' => $txDate->translatedFormat('l, d M Y'),
                    'total_qty' => 0,
                    'total_revenue' => 0,
                    'products' => [],
                ];
            }

            foreach ($transaction->items as $item) {
                $name = $item->product_name;
                $dailyProductsMap[$dateKey]['total_qty'] += $item->qty;
                $dailyProductsMap[$dateKey]['total_revenue'] += $item->subtotal;

                if (! isset($dailyProductsMap[$dateKey]['products'][$name])) {
                    $dailyProductsMap[$dateKey]['products'][$name] = [
                        'product_name' => $name,
                        'qty_sold' => 0,
                        'revenue' => 0,
                    ];
                }

                $dailyProductsMap[$dateKey]['products'][$name]['qty_sold'] += $item->qty;
                $dailyProductsMap[$dateKey]['products'][$name]['revenue'] += $item->subtotal;
            }
        }

        krsort($dailyProductsMap);
        $dailyProducts = array_values(array_map(static function (array $day): array {
            $products = array_values($day['products']);
            usort($products, static fn (array $a, array $b): int => $b['qty_sold'] <=> $a['qty_sold']);

            return [
                ...$day,
                'products' => $products,
            ];
        }, $dailyProductsMap));

        if ($period === 'bulanan') {
            $daysInMonth = $start->daysInMonth;
            $revenueByDay = [];

            for ($i = 0; $i < $daysInMonth; $i++) {
                $day = $start->addDays($i);
                $revenueByDay[$day->toDateString()] = [
                    'label' => $day->format('d'),
                    'date' => $day->toDateString(),
                    'revenue' => 0,
                ];
            }

            foreach ($transactions as $transaction) {
                $dateKey = $transaction->created_at?->timezone('Asia/Jakarta')->toDateString();
                if ($dateKey !== null && isset($revenueByDay[$dateKey])) {
                    $revenueByDay[$dateKey]['revenue'] += $transaction->total;
                }
            }

            $chartData = array_values($revenueByDay);
        } elseif ($period === 'mingguan') {
            $dayLabels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
            $revenueByDay = [];

            for ($i = 0; $i < 7; $i++) {
                $dateKey = $start->addDays($i)->toDateString();
                $revenueByDay[$dateKey] = 0;
            }

            foreach ($transactions as $transaction) {
                $dateKey = $transaction->created_at?->timezone('Asia/Jakarta')->toDateString();
                if ($dateKey !== null && array_key_exists($dateKey, $revenueByDay)) {
                    $revenueByDay[$dateKey] += $transaction->total;
                }
            }

            $index = 0;
            foreach ($revenueByDay as $dateKey => $revenue) {
                $chartData[] = [
                    'label' => $dayLabels[$index],
                    'date' => $dateKey,
                    'revenue' => $revenue,
                ];
                $index++;
            }
        } else {
            $revenueByHour = array_fill(0, 24, 0);

            foreach ($transactions as $transaction) {
                $hour = $transaction->created_at?->timezone('Asia/Jakarta')->hour;
                if ($hour !== null) {
                    $revenueByHour[$hour] += $transaction->total;
                }
            }

            foreach ($revenueByHour as $hour => $revenue) {
                $chartData[] = [
                    'label' => str_pad((string) $hour, 2, '0', STR_PAD_LEFT).':00',
                    'revenue' => $revenue,
                ];
            }
        }

        return Inertia::render('kasir/recap', [
            'period' => $period,
            'periodLabel' => $periodLabel,
            'summary' => [
                'total_revenue' => $totalRevenue,
                'transaction_count' => $transactionCount,
                'items_sold' => $itemsSold,
            ],
            'chartData' => $chartData,
            'paymentSummary' => $paymentSummary,
            'dailyProducts' => $dailyProducts,
        ]);
    }
}

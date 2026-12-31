<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Queries\ReportQuery;
use Carbon\CarbonImmutable;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $now = CarbonImmutable::now('Asia/Jakarta');

        $todayStart = $now->startOfDay();
        $todayEnd = $now->endOfDay();
        $weekStart = $now->startOfWeek(CarbonImmutable::MONDAY);
        $weekEnd = $now->endOfWeek(CarbonImmutable::SUNDAY);
        $monthStart = $now->startOfMonth();
        $monthEnd = $now->endOfMonth();

        $revenueToday = (int) Transaction::query()
            ->completed()
            ->whereBetween('created_at', [$todayStart, $todayEnd])
            ->sum('total');

        $revenueWeek = (int) Transaction::query()
            ->completed()
            ->whereBetween('created_at', [$weekStart, $weekEnd])
            ->sum('total');

        $monthTransactions = Transaction::query()
            ->completed()
            ->with('user:id,name')
            ->whereBetween('created_at', [$monthStart, $monthEnd])
            ->get();

        $revenueMonth = (int) $monthTransactions->sum('total');

        $sevenDaysStart = $now->subDays(6)->startOfDay();
        $last7DaysTransactions = Transaction::query()
            ->completed()
            ->whereBetween('created_at', [$sevenDaysStart, $todayEnd])
            ->get(['total', 'created_at']);

        $revenueByDate = [];
        for ($i = 6; $i >= 0; $i--) {
            $day = $now->subDays($i);
            $revenueByDate[$day->toDateString()] = [
                'date' => $day->toDateString(),
                'label' => $day->translatedFormat('D'),
                'full_label' => $day->translatedFormat('d M'),
                'revenue' => 0,
            ];
        }

        foreach ($last7DaysTransactions as $tx) {
            $dateKey = $tx->created_at?->timezone('Asia/Jakarta')->toDateString();
            if ($dateKey !== null && isset($revenueByDate[$dateKey])) {
                $revenueByDate[$dateKey]['revenue'] += $tx->total;
            }
        }

        $revenueByCashier = $monthTransactions
            ->groupBy('user_id')
            ->map(function ($group): array {
                $first = $group->first();
                $total = (int) $group->sum('total');

                return [
                    'cashier_name' => $first?->user?->name ?? 'Unknown',
                    'revenue' => $total,
                    'transaction_count' => $group->count(),
                ];
            })
            ->sortByDesc('revenue')
            ->values()
            ->map(fn (array $row): array => [
                ...$row,
                'percentage' => $revenueMonth > 0
                    ? (int) round(($row['revenue'] / $revenueMonth) * 100)
                    : 0,
            ])
            ->all();

        $topProducts = TransactionItem::query()
            ->whereHas('transaction', function ($query) use ($monthStart, $monthEnd): void {
                $query->completed()->whereBetween('created_at', [$monthStart, $monthEnd]);
            })
            ->selectRaw('product_name, SUM(qty) as qty_sold, SUM(subtotal) as revenue')
            ->groupBy('product_name')
            ->orderByDesc('qty_sold')
            ->limit(5)
            ->get()
            ->map(fn (TransactionItem $item): array => [
                'product_name' => $item->product_name,
                'qty_sold' => (int) $item->getAttribute('qty_sold'),
                'revenue' => (int) $item->getAttribute('revenue'),
            ])
            ->all();

        $monthFilters = ReportQuery::currentMonthFilters();

        return Inertia::render('admin/dashboard', [
            'periodLabel' => $now->translatedFormat('F Y'),
            'summary' => [
                'revenue_today' => $revenueToday,
                'revenue_week' => $revenueWeek,
                'revenue_month' => $revenueMonth,
            ],
            'chart7Days' => array_values($revenueByDate),
            'revenueByCashier' => $revenueByCashier,
            'topProducts' => $topProducts,
            'exportUrls' => [
                'pdf' => route('admin.exports.pdf', $monthFilters),
                'excel' => route('admin.exports.excel', $monthFilters),
            ],
        ]);
    }
}

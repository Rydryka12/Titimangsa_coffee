<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Queries\ReportQuery;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function index(Request $request, ReportQuery $reportQuery): Response
    {
        $filters = ReportQuery::filtersFromRequest($request);
        $report = $reportQuery->build(
            startDate: $filters['start_date'],
            endDate: $filters['end_date'],
            cashierId: $filters['cashier_id'],
        );

        $cashiers = User::query()
            ->cashiers()
            ->orderBy('name')
            ->get(['id', 'name']);

        $exportQuery = array_filter([
            'start_date' => $filters['start_date'],
            'end_date' => $filters['end_date'],
            'cashier_id' => $filters['cashier_id'],
        ], static fn ($value): bool => $value !== null);

        $start = CarbonImmutable::parse($filters['start_date'], 'Asia/Jakarta');
        $end = CarbonImmutable::parse($filters['end_date'], 'Asia/Jakarta');
        $daysDiff = $start->diffInDays($end);
        $groupByMonth = $daysDiff > 62;

        $chartMap = [];
        if ($groupByMonth) {
            $cursor = $start->startOfMonth();
            $lastMonth = $end->startOfMonth();
            while ($cursor->lessThanOrEqualTo($lastMonth)) {
                $key = $cursor->format('Y-m');
                $chartMap[$key] = [
                    'label' => $cursor->translatedFormat('M Y'),
                    'full_label' => $cursor->translatedFormat('F Y'),
                    'revenue' => 0,
                ];
                $cursor = $cursor->addMonth();
            }
        } else {
            $cursor = $start;
            while ($cursor->lessThanOrEqualTo($end)) {
                $key = $cursor->toDateString();
                $chartMap[$key] = [
                    'label' => $cursor->translatedFormat('d/m'),
                    'full_label' => $cursor->translatedFormat('l, d M Y'),
                    'revenue' => 0,
                ];
                $cursor = $cursor->addDay();
            }
        }

        foreach ($report['rows'] as $row) {
            if ($row['status'] !== 'selesai') {
                continue;
            }

            $createdAt = $row['created_at'];
            if (! is_string($createdAt) || $createdAt === '') {
                continue;
            }

            $date = CarbonImmutable::parse($createdAt)->timezone('Asia/Jakarta');
            $key = $groupByMonth ? $date->format('Y-m') : $date->toDateString();
            if (isset($chartMap[$key])) {
                $chartMap[$key]['revenue'] += (int) $row['total'];
            }
        }

        return Inertia::render('admin/reports/index', [
            'filters' => $report['filters'],
            'summary' => $report['summary'],
            'paymentSummary' => $report['payment_summary'],
            'transactions' => $report['rows'],
            'chartData' => array_values($chartMap),
            'chartGroupedByMonth' => $groupByMonth,
            'cashiers' => $cashiers,
            'exportUrls' => [
                'pdf' => route('admin.exports.pdf', $exportQuery),
                'excel' => route('admin.exports.excel', $exportQuery),
            ],
        ]);
    }
}

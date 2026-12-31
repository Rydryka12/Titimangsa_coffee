<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TransactionItem;
use App\Queries\ProductRankingQuery;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductAnalysisController extends Controller
{
    public function __invoke(Request $request, ProductRankingQuery $rankingQuery): Response
    {
        $now = CarbonImmutable::now('Asia/Jakarta');

        $startDate = is_string($request->query('start_date')) && $request->query('start_date') !== ''
            ? $request->query('start_date')
            : $now->startOfMonth()->toDateString();

        $endDate = is_string($request->query('end_date')) && $request->query('end_date') !== ''
            ? $request->query('end_date')
            : $now->toDateString();

        $start = CarbonImmutable::parse($startDate, 'Asia/Jakarta')->startOfDay();
        $end = CarbonImmutable::parse($endDate, 'Asia/Jakarta')->endOfDay();

        $soldItems = TransactionItem::query()
            ->whereHas('transaction', function ($query) use ($start, $end): void {
                $query->completed()->whereBetween('created_at', [$start, $end]);
            })
            ->with('transaction:id,created_at')
            ->get();

        $dailyMap = [];

        foreach ($soldItems as $item) {
            $txDate = $item->transaction?->created_at?->timezone('Asia/Jakarta');
            if ($txDate !== null) {
                $dateKey = $txDate->toDateString();
                if (! isset($dailyMap[$dateKey])) {
                    $dailyMap[$dateKey] = [
                        'date' => $dateKey,
                        'date_label' => $txDate->translatedFormat('l, d M Y'),
                        'short_label' => $txDate->translatedFormat('d M'),
                        'total_qty' => 0,
                        'total_revenue' => 0,
                        'products' => [],
                    ];
                }

                $dailyMap[$dateKey]['total_qty'] += $item->qty;
                $dailyMap[$dateKey]['total_revenue'] += $item->subtotal;

                $productName = $item->product_name;
                if (! isset($dailyMap[$dateKey]['products'][$productName])) {
                    $dailyMap[$dateKey]['products'][$productName] = [
                        'product_name' => $productName,
                        'qty_sold' => 0,
                        'revenue' => 0,
                    ];
                }

                $dailyMap[$dateKey]['products'][$productName]['qty_sold'] += $item->qty;
                $dailyMap[$dateKey]['products'][$productName]['revenue'] += $item->subtotal;
            }
        }

        $productRanking = $rankingQuery->execute($start, $end);

        $totalItemsSold = (int) array_sum(array_column($productRanking, 'qty_sold'));
        $totalRevenue = (int) array_sum(array_column($productRanking, 'revenue'));
        $maxQty = $productRanking[0]['qty_sold'] ?? 0;

        $productRanking = array_map(
            static fn (array $row): array => [
                ...$row,
                'share_percentage' => $totalItemsSold > 0
                    ? (int) round(($row['qty_sold'] / $totalItemsSold) * 100)
                    : 0,
                'bar_percentage' => $maxQty > 0
                    ? (int) round(($row['qty_sold'] / $maxQty) * 100)
                    : 0,
            ],
            $productRanking,
        );

        $unsoldCount = count(array_filter(
            $productRanking,
            static fn (array $row): bool => $row['qty_sold'] === 0 && $row['is_active'],
        ));

        $topProduct = $productRanking[0] ?? null;

        krsort($dailyMap);
        $dailyRecap = array_values(array_map(static function (array $day): array {
            $dayProducts = array_values($day['products']);
            usort($dayProducts, static fn (array $a, array $b): int => $b['qty_sold'] <=> $a['qty_sold']);

            return [
                ...$day,
                'products' => $dayProducts,
            ];
        }, $dailyMap));

        $dailyChart = array_reverse(array_map(
            static fn (array $day): array => [
                'label' => $day['short_label'],
                'date_label' => $day['date_label'],
                'total_qty' => $day['total_qty'],
                'total_revenue' => $day['total_revenue'],
            ],
            $dailyRecap,
        ));

        $recommendations = $this->buildRecommendations(
            start: $start,
            end: $end,
            productRanking: $productRanking,
            totalItemsSold: $totalItemsSold,
        );

        return Inertia::render('admin/analysis/index', [
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
            'summary' => [
                'total_items_sold' => $totalItemsSold,
                'total_revenue' => $totalRevenue,
                'top_product_name' => ($topProduct !== null && $topProduct['qty_sold'] > 0) ? $topProduct['name'] : '-',
                'top_product_qty' => $topProduct['qty_sold'] ?? 0,
                'unsold_product_count' => $unsoldCount,
            ],
            'recommendations' => $recommendations,
            'productRanking' => $productRanking,
            'dailyRecap' => $dailyRecap,
            'dailyChart' => $dailyChart,
        ]);
    }

    /**
     * Build rule-based analytical recommendations in Indonesian without external AI APIs.
     *
     * @param  array<int, array<string, mixed>>  $productRanking
     * @return array{
     *     period_label: string,
     *     highlights: array<int, array{type: string, title: string, message: string}>
     * }
     */
    private function buildRecommendations(
        CarbonImmutable $start,
        CarbonImmutable $end,
        array $productRanking,
        int $totalItemsSold,
    ): array {
        $days = (int) $start->diffInDays($end) + 1;
        $periodLabel = match (true) {
            $days <= 1 => '1 hari ('.$start->translatedFormat('d M Y').')',
            $days <= 8 => "{$days} hari terakhir (".$start->translatedFormat('d M').' - '.$end->translatedFormat('d M Y').')',
            $days <= 35 => '1 bulan ('.$start->translatedFormat('d M').' - '.$end->translatedFormat('d M Y').')',
            $days >= 300 => '1 tahun ('.$start->translatedFormat('M Y').' - '.$end->translatedFormat('M Y').')',
            default => "{$days} hari (".$start->translatedFormat('d M Y').' - '.$end->translatedFormat('d M Y').')',
        };

        $highlights = [];

        if ($totalItemsSold === 0) {
            $highlights[] = [
                'type' => 'info',
                'title' => 'Belum Ada Data Penjualan',
                'message' => "Berdasarkan analisis selama {$periodLabel}, belum ada transaksi selesai yang tercatat. Coba perluas rentang tanggal atau mulai catat pesanan melalui halaman Kasir untuk mendapatkan rekomendasi produk otomatis.",
            ];

            return [
                'period_label' => $periodLabel,
                'highlights' => $highlights,
            ];
        }

        $top = $productRanking[0];
        $highlights[] = [
            'type' => 'top',
            'title' => 'Rekomendasi Produk Terlaris',
            'message' => "Berdasarkan analisis selama {$periodLabel}, produk terlaris yaitu {$top['name']} dengan penjualan {$top['qty_sold']} pcs ({$top['share_percentage']}% dari total penjualan). Saya sarankan memastikan ketersediaan bahannya selalu aman, menempatkannya di urutan atas rekomendasi kasir, dan mempertimbangkan paket bundling dengan camilan agar nilai transaksi meningkat.",
        ];

        $activeLow = array_values(array_filter(
            $productRanking,
            static fn (array $row): bool => $row['is_active'] && $row['name'] !== $top['name'],
        ));

        if (! empty($activeLow)) {
            $unsold = array_values(array_filter(
                $activeLow,
                static fn (array $row): bool => $row['qty_sold'] === 0,
            ));

            if (! empty($unsold)) {
                $names = implode(', ', array_slice(array_column($unsold, 'name'), 0, 3));
                $highlights[] = [
                    'type' => 'warning',
                    'title' => 'Evaluasi Produk Kurang Peminat',
                    'message' => "Berdasarkan analisis selama {$periodLabel}, saya tidak menyarankan memprioritaskan produk {$names} karena belum ada peminat (0 terjual) pada periode ini. Anda dapat mengevaluasi harga, memperbarui deskripsi menu, atau mempromosikannya terlebih dahulu sebelum menonaktifkannya.",
                ];
            } else {
                $least = end($activeLow);
                $highlights[] = [
                    'type' => 'warning',
                    'title' => 'Evaluasi Produk Kurang Peminat',
                    'message' => "Berdasarkan analisis selama {$periodLabel}, saya tidak menyarankan menaikkan fokus stok pada produk {$least['name']} karena peminatnya paling rendah ({$least['qty_sold']} pcs). Pertimbangkan evaluasi rasa, harga, atau uji coba promo dalam 1–2 minggu ke depan.",
                ];
            }
        }

        $qtyByCategory = [];
        foreach ($productRanking as $row) {
            $cat = (string) $row['category_name'];
            if ($cat === '-') {
                continue;
            }
            $qtyByCategory[$cat] = ($qtyByCategory[$cat] ?? 0) + (int) $row['qty_sold'];
        }
        arsort($qtyByCategory);
        $topCategory = array_key_first($qtyByCategory) ?? 'Coffee Base';

        $existingNames = array_map(
            static fn (array $row): string => strtolower((string) $row['name']),
            $productRanking,
        );

        $ideasByCategory = [
            'Coffee Base' => ['Kopi Susu Pandan', 'Salted Caramel Latte', 'Es Kopi Susu Pistachio', 'Cold Brew Tonic Jeruk'],
            'Non Coffee' => ['Hojicha Latte', 'Earl Grey Milk Tea', 'Matcha Strawberry Cloud', 'Dark Chocolate Sea Salt'],
            'Meals/Snack' => ['Cinnamon Roll', 'Butter Toast Madu', 'Chicken Karage Bowl', 'Brownies Fudge Hangat'],
        ];

        $candidates = $ideasByCategory[$topCategory] ?? ['Signature Drink Titimangsa'];
        $suggestedIdea = $candidates[0];
        foreach ($candidates as $idea) {
            if (! in_array(strtolower($idea), $existingNames, true)) {
                $suggestedIdea = $idea;
                break;
            }
        }

        $highlights[] = [
            'type' => 'idea',
            'title' => 'Saran Inovasi Menu Baru',
            'message' => "Melihat kategori {$topCategory} paling banyak diminati selama {$periodLabel}, saya menyarankan Anda mencoba menjual produk baru bernama \"{$suggestedIdea}\" untuk menarik pelanggan baru sekaligus mendorong repeat order.",
        ];

        return [
            'period_label' => $periodLabel,
            'highlights' => $highlights,
        ];
    }
}

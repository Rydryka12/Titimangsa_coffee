<?php

namespace App\Queries;

use App\Models\Product;
use App\Models\TransactionItem;
use Carbon\CarbonImmutable;

class ProductRankingQuery
{
    /**
     * Rank products by completed sales quantity (then revenue, then name).
     *
     * @return array<int, array{
     *     product_id: int,
     *     category_id: int|null,
     *     name: string,
     *     description: string|null,
     *     category_name: string,
     *     sell_price: int,
     *     qty_sold: int,
     *     revenue: int,
     *     is_active: bool
     * }>
     */
    public function execute(
        ?CarbonImmutable $start = null,
        ?CarbonImmutable $end = null,
        bool $onlyActive = false,
    ): array {
        $productsQuery = Product::query()
            ->with('category:id,name')
            ->orderBy('name');

        if ($onlyActive) {
            $productsQuery->active();
        }

        $products = $productsQuery->get();

        $soldItemsQuery = TransactionItem::query()
            ->whereHas('transaction', function ($query) use ($start, $end): void {
                $query->completed();

                if ($start !== null && $end !== null) {
                    $query->whereBetween('created_at', [$start, $end]);
                }
            });

        $aggregated = $soldItemsQuery
            ->selectRaw('product_id, MAX(product_name) as product_name, SUM(qty) as qty_sold, SUM(subtotal) as revenue')
            ->groupBy('product_id')
            ->get()
            ->keyBy('product_id');

        $ranking = [];
        $seenIds = [];

        foreach ($products as $product) {
            $seenIds[$product->id] = true;
            $stat = $aggregated->get($product->id);

            $ranking[] = [
                'product_id' => $product->id,
                'category_id' => $product->category_id,
                'name' => $product->name,
                'description' => $product->description,
                'category_name' => $product->category?->name ?? '-',
                'sell_price' => $product->sell_price,
                'qty_sold' => $stat !== null ? (int) $stat->getAttribute('qty_sold') : 0,
                'revenue' => $stat !== null ? (int) $stat->getAttribute('revenue') : 0,
                'is_active' => $product->is_active,
            ];
        }

        if (! $onlyActive) {
            foreach ($aggregated as $productId => $stat) {
                if (! isset($seenIds[(int) $productId])) {
                    $ranking[] = [
                        'product_id' => (int) $productId,
                        'category_id' => null,
                        'name' => (string) $stat->getAttribute('product_name'),
                        'description' => null,
                        'category_name' => '-',
                        'sell_price' => 0,
                        'qty_sold' => (int) $stat->getAttribute('qty_sold'),
                        'revenue' => (int) $stat->getAttribute('revenue'),
                        'is_active' => false,
                    ];
                }
            }
        }

        usort($ranking, static function (array $a, array $b): int {
            if ($b['qty_sold'] !== $a['qty_sold']) {
                return $b['qty_sold'] <=> $a['qty_sold'];
            }

            if ($b['revenue'] !== $a['revenue']) {
                return $b['revenue'] <=> $a['revenue'];
            }

            return strcmp($a['name'], $b['name']);
        });

        return $ranking;
    }
}

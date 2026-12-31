<?php

namespace App\Http\Controllers\Kasir;

use App\Actions\CreateTransaction;
use App\Enums\OrderType;
use App\Enums\PaymentMethod;
use App\Http\Controllers\Controller;
use App\Http\Requests\Kasir\StoreTransactionRequest;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Queries\ProductRankingQuery;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    public function index(ProductRankingQuery $rankingQuery): Response
    {
        $categories = Category::query()
            ->orderBy('id')
            ->get(['id', 'name']);

        $ranked = $rankingQuery->execute(onlyActive: true);

        $soldProducts = array_values(array_filter(
            $ranked,
            static fn (array $row): bool => $row['qty_sold'] > 0,
        ));

        // Top 3 overall from analysis ranking.
        $topOverallIds = array_column(array_slice($soldProducts, 0, 3), 'product_id');

        // Top 1 per category from analysis ranking becomes Rekomendasi.
        $recommendedByCategoryIds = [];
        foreach ($soldProducts as $row) {
            $categoryId = $row['category_id'];
            if ($categoryId !== null && ! isset($recommendedByCategoryIds[$categoryId])) {
                $recommendedByCategoryIds[$categoryId] = $row['product_id'];
            }
        }
        $recommendedIds = array_values($recommendedByCategoryIds);

        // Best Seller includes top 3 overall AND the #1 product in each category.
        $bestSellerIds = array_values(array_unique([...$topOverallIds, ...$recommendedIds]));

        // Sort menu display by category_id then name while keeping sales ranking flags.
        usort($ranked, static function (array $a, array $b): int {
            if ($a['category_id'] !== $b['category_id']) {
                return ($a['category_id'] ?? 0) <=> ($b['category_id'] ?? 0);
            }

            return strcmp($a['name'], $b['name']);
        });

        $products = array_map(static fn (array $row): array => [
            'id' => $row['product_id'],
            'category_id' => $row['category_id'],
            'category_name' => $row['category_name'],
            'name' => $row['name'],
            'description' => $row['description'],
            'sell_price' => $row['sell_price'],
            'sold_count' => $row['qty_sold'],
            'is_best_seller' => in_array($row['product_id'], $bestSellerIds, true),
            'is_recommended' => in_array($row['product_id'], $recommendedIds, true),
        ], $ranked);

        return Inertia::render('kasir/pos', [
            'categories' => $categories,
            'products' => $products,
        ]);
    }

    public function store(StoreTransactionRequest $request, CreateTransaction $createTransaction): RedirectResponse
    {
        $cashier = $request->user();
        abort_if($cashier === null, 403);

        $orderType = OrderType::from((string) $request->validated('order_type'));
        $paymentMethod = PaymentMethod::from((string) $request->validated('payment_method'));
        $cashReceived = $request->validated('cash_received') !== null
            ? (int) $request->validated('cash_received')
            : null;

        /** @var array<int, array{product_id: int, qty: int}> $items */
        $items = $request->validated('items');

        $transaction = $createTransaction->execute(
            cashier: $cashier,
            orderType: $orderType,
            paymentMethod: $paymentMethod,
            items: $items,
            cashReceived: $cashReceived,
        );

        return redirect()
            ->route('kasir.pos')
            ->with('receipt', self::formatReceiptPayload($transaction))
            ->with('success', "Transaksi {$transaction->invoice_no} berhasil disimpan.");
    }

    /**
     * @return array<string, mixed>
     */
    public static function formatReceiptPayload(Transaction $transaction): array
    {
        return [
            'id' => $transaction->id,
            'invoice_no' => $transaction->invoice_no,
            'created_at' => $transaction->created_at?->toIso8601String(),
            'cashier_name' => $transaction->user?->name ?? '-',
            'order_type' => $transaction->order_type->value,
            'order_type_label' => $transaction->order_type->label(),
            'payment_method' => $transaction->payment_method->value,
            'payment_method_label' => $transaction->payment_method->label(),
            'total' => $transaction->total,
            'cash_received' => $transaction->cash_received,
            'change_amount' => $transaction->change_amount,
            'status' => $transaction->status->value,
            'status_label' => $transaction->status->label(),
            'void_reason' => $transaction->void_reason,
            'items' => $transaction->items->map(fn (TransactionItem $item): array => [
                'id' => $item->id,
                'product_name' => $item->product_name,
                'sell_price' => $item->sell_price,
                'qty' => $item->qty,
                'subtotal' => $item->subtotal,
            ])->values()->all(),
        ];
    }
}

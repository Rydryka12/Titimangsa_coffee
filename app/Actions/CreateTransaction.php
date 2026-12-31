<?php

namespace App\Actions;

use App\Enums\OrderType;
use App\Enums\PaymentMethod;
use App\Enums\TransactionStatus;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CreateTransaction
{
    /**
     * Execute transaction creation atomically with server-side pricing and stock locks.
     *
     * @param  array<int, array{product_id: int, qty: int}>  $items
     *
     * @throws ValidationException
     */
    public function execute(
        User $cashier,
        OrderType $orderType,
        PaymentMethod $paymentMethod,
        array $items,
        ?int $cashReceived = null,
    ): Transaction {
        return DB::transaction(function () use ($cashier, $orderType, $paymentMethod, $items, $cashReceived): Transaction {
            $productIds = array_map(
                static fn (array $item): int => (int) $item['product_id'],
                $items,
            );

            $products = Product::query()
                ->whereIn('id', $productIds)
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $total = 0;
            $preparedItems = [];

            foreach ($items as $item) {
                $productId = (int) $item['product_id'];
                $qty = (int) $item['qty'];

                /** @var Product|null $product */
                $product = $products->get($productId);

                if ($product === null || ! $product->is_active) {
                    throw ValidationException::withMessages([
                        'items' => 'Salah satu produk tidak ditemukan atau sudah dinonaktifkan.',
                    ]);
                }

                if ($qty < 1) {
                    throw ValidationException::withMessages([
                        'items' => "Jumlah pesanan untuk {$product->name} minimal 1.",
                    ]);
                }

                $subtotal = $product->sell_price * $qty;
                $total += $subtotal;

                $preparedItems[] = [
                    'product' => $product,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'sell_price' => $product->sell_price,
                    'cost_price' => $product->cost_price,
                    'qty' => $qty,
                    'subtotal' => $subtotal,
                ];
            }

            $storedCashReceived = null;
            $storedChangeAmount = null;

            if ($paymentMethod === PaymentMethod::Tunai) {
                if ($cashReceived === null || $cashReceived < $total) {
                    throw ValidationException::withMessages([
                        'cash_received' => 'Uang yang diterima kurang dari total pembayaran.',
                    ]);
                }

                $storedCashReceived = $cashReceived;
                $storedChangeAmount = $cashReceived - $total;
            }

            $transaction = Transaction::query()->create([
                'invoice_no' => 'TMP-'.Str::random(20),
                'user_id' => $cashier->id,
                'order_type' => $orderType,
                'payment_method' => $paymentMethod,
                'total' => $total,
                'cash_received' => $storedCashReceived,
                'change_amount' => $storedChangeAmount,
                'status' => TransactionStatus::Selesai,
            ]);

            $transaction->update([
                'invoice_no' => Transaction::formatInvoiceNumber($transaction->id),
            ]);

            foreach ($preparedItems as $prepared) {
                TransactionItem::query()->create([
                    'transaction_id' => $transaction->id,
                    'product_id' => $prepared['product_id'],
                    'product_name' => $prepared['product_name'],
                    'sell_price' => $prepared['sell_price'],
                    'cost_price' => $prepared['cost_price'],
                    'qty' => $prepared['qty'],
                    'subtotal' => $prepared['subtotal'],
                ]);
            }

            return $transaction->load(['items', 'user:id,name']);
        });
    }
}

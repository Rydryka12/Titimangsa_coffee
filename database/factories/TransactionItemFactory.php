<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TransactionItem>
 */
class TransactionItemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $sellPrice = 18000;
        $qty = 2;

        return [
            'transaction_id' => Transaction::factory(),
            'product_id' => Product::factory(),
            'product_name' => 'Kopi Susu Titimangsa',
            'sell_price' => $sellPrice,
            'cost_price' => 9000,
            'qty' => $qty,
            'subtotal' => $sellPrice * $qty,
        ];
    }
}

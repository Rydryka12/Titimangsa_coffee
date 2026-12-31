<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        /** @var array<string, list<array{name: string, sell_price: int, cost_price: int, stock: int}>> $menu */
        $menu = [
            'Coffee Base' => [
                ['name' => 'Kopi Susu Titimangsa', 'sell_price' => 18000, 'cost_price' => 9000, 'stock' => 45],
                ['name' => 'Palm Sugar Latte', 'sell_price' => 20000, 'cost_price' => 10000, 'stock' => 38],
                ['name' => 'Aren Latte', 'sell_price' => 22000, 'cost_price' => 11000, 'stock' => 32],
                ['name' => 'Americano', 'sell_price' => 15000, 'cost_price' => 6000, 'stock' => 50],
                ['name' => 'Cappuccino', 'sell_price' => 22000, 'cost_price' => 10000, 'stock' => 28],
                ['name' => 'Ice Caramel Macchiato', 'sell_price' => 24000, 'cost_price' => 12000, 'stock' => 8],
                ['name' => 'Butterscotch Latte', 'sell_price' => 24000, 'cost_price' => 12000, 'stock' => 25],
                ['name' => 'Cafe Mocha Latte', 'sell_price' => 24000, 'cost_price' => 12000, 'stock' => 22],
                ['name' => 'Espresso', 'sell_price' => 12000, 'cost_price' => 5000, 'stock' => 40],
                ['name' => 'Vanilla Latte', 'sell_price' => 22000, 'cost_price' => 11000, 'stock' => 30],
                ['name' => 'Hazelnut Latte', 'sell_price' => 22000, 'cost_price' => 11000, 'stock' => 9],
                ['name' => 'Kopi Hitam Tubruk', 'sell_price' => 14000, 'cost_price' => 5000, 'stock' => 35],
            ],
            'Non Coffee' => [
                ['name' => 'Hot Matcha Latte', 'sell_price' => 22000, 'cost_price' => 11000, 'stock' => 26],
                ['name' => 'Hot Red Velvet', 'sell_price' => 22000, 'cost_price' => 11000, 'stock' => 7],
                ['name' => 'Ice Chocolate', 'sell_price' => 20000, 'cost_price' => 9500, 'stock' => 34],
                ['name' => 'Lychee Tea', 'sell_price' => 18000, 'cost_price' => 7500, 'stock' => 42],
                ['name' => 'Lemon Tea', 'sell_price' => 15000, 'cost_price' => 6000, 'stock' => 48],
                ['name' => 'Taro Latte', 'sell_price' => 22000, 'cost_price' => 10500, 'stock' => 20],
            ],
            'Meals/Snack' => [
                ['name' => 'Croissant Butter', 'sell_price' => 25000, 'cost_price' => 13000, 'stock' => 6],
                ['name' => 'Pisang Krispi Coklat', 'sell_price' => 18000, 'cost_price' => 9000, 'stock' => 24],
                ['name' => 'Kentang Goreng', 'sell_price' => 15000, 'cost_price' => 7000, 'stock' => 30],
                ['name' => 'Roti Bakar Coklat Keju', 'sell_price' => 20000, 'cost_price' => 10000, 'stock' => 18],
            ],
        ];

        foreach ($menu as $categoryName => $items) {
            $category = Category::query()->firstOrCreate(['name' => $categoryName]);

            foreach ($items as $item) {
                Product::query()->updateOrCreate(
                    [
                        'category_id' => $category->id,
                        'name' => $item['name'],
                    ],
                    [
                        'sell_price' => $item['sell_price'],
                        'cost_price' => $item['cost_price'],
                        'stock' => $item['stock'],
                        'is_active' => true,
                    ],
                );
            }
        }
    }
}

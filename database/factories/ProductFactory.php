<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $sellPrice = fake()->randomElement([15000, 18000, 20000, 22000, 24000, 25000, 28000]);

        return [
            'category_id' => Category::factory(),
            'name' => fake()->unique()->words(3, true),
            'sell_price' => $sellPrice,
            'cost_price' => (int) ($sellPrice * 0.5),
            'stock' => fake()->numberBetween(15, 60),
            'is_active' => true,
        ];
    }

    /**
     * Indicate that the product has low stock (<= 10).
     */
    public function lowStock(int $stock = 5): static
    {
        return $this->state(fn (array $attributes) => [
            'stock' => $stock,
        ]);
    }

    /**
     * Indicate that the product is inactive.
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => false,
        ]);
    }
}

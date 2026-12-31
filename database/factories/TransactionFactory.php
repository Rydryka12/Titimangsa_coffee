<?php

namespace Database\Factories;

use App\Enums\OrderType;
use App\Enums\PaymentMethod;
use App\Enums\TransactionStatus;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Transaction>
 */
class TransactionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $total = 36000;
        $cashReceived = 50000;

        return [
            'invoice_no' => 'KL-'.str_pad((string) fake()->unique()->numberBetween(1, 999999), 6, '0', STR_PAD_LEFT),
            'user_id' => User::factory()->kasir(),
            'order_type' => OrderType::DineIn,
            'payment_method' => PaymentMethod::Tunai,
            'total' => $total,
            'cash_received' => $cashReceived,
            'change_amount' => $cashReceived - $total,
            'status' => TransactionStatus::Selesai,
            'void_reason' => null,
            'voided_by' => null,
            'voided_at' => null,
        ];
    }

    /**
     * Indicate that the transaction was paid with QRIS.
     */
    public function qris(): static
    {
        return $this->state(fn (array $attributes) => [
            'payment_method' => PaymentMethod::Qris,
            'cash_received' => null,
            'change_amount' => null,
        ]);
    }

    /**
     * Indicate that the transaction was paid with Transfer.
     */
    public function transfer(): static
    {
        return $this->state(fn (array $attributes) => [
            'payment_method' => PaymentMethod::Transfer,
            'cash_received' => null,
            'change_amount' => null,
        ]);
    }

    /**
     * Indicate that the transaction was voided by an admin.
     */
    public function voided(?User $admin = null, string $reason = 'Salah input pesanan'): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => TransactionStatus::Dibatalkan,
            'void_reason' => $reason,
            'voided_by' => $admin?->id ?? User::factory()->admin(),
            'voided_at' => now(),
        ]);
    }
}

<?php

namespace App\Models;

use App\Enums\OrderType;
use App\Enums\PaymentMethod;
use App\Enums\TransactionStatus;
use Database\Factories\TransactionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $invoice_no
 * @property int $user_id
 * @property OrderType $order_type
 * @property PaymentMethod $payment_method
 * @property int $total
 * @property int|null $cash_received
 * @property int|null $change_amount
 * @property TransactionStatus $status
 * @property string|null $void_reason
 * @property int|null $voided_by
 * @property Carbon|null $voided_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'invoice_no',
    'user_id',
    'order_type',
    'payment_method',
    'total',
    'cash_received',
    'change_amount',
    'status',
    'void_reason',
    'voided_by',
    'voided_at',
])]
class Transaction extends Model
{
    /** @use HasFactory<TransactionFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'order_type' => OrderType::class,
            'payment_method' => PaymentMethod::class,
            'total' => 'integer',
            'cash_received' => 'integer',
            'change_amount' => 'integer',
            'status' => TransactionStatus::class,
            'voided_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function voidedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'voided_by');
    }

    /**
     * @return HasMany<TransactionItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(TransactionItem::class);
    }

    /**
     * @param  Builder<Transaction>  $query
     * @return Builder<Transaction>
     */
    public function scopeCompleted(Builder $query): Builder
    {
        return $query->where('status', TransactionStatus::Selesai);
    }

    public static function formatInvoiceNumber(int $sequence): string
    {
        return 'KL-'.str_pad((string) $sequence, 6, '0', STR_PAD_LEFT);
    }

    public function isVoided(): bool
    {
        return $this->status === TransactionStatus::Dibatalkan;
    }
}

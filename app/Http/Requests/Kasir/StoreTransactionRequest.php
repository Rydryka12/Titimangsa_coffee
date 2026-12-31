<?php

namespace App\Http\Requests\Kasir;

use App\Enums\OrderType;
use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'order_type' => ['required', Rule::enum(OrderType::class)],
            'payment_method' => ['required', Rule::enum(PaymentMethod::class)],
            'cash_received' => ['nullable', 'integer', 'min:0'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'distinct', 'exists:products,id'],
            'items.*.qty' => ['required', 'integer', 'min:1'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'order_type.required' => 'Jenis pesanan wajib dipilih.',
            'payment_method.required' => 'Metode pembayaran wajib dipilih.',
            'cash_received.integer' => 'Uang diterima harus berupa angka bulat.',
            'cash_received.min' => 'Uang diterima tidak boleh negatif.',
            'items.required' => 'Keranjang pesanan masih kosong.',
            'items.min' => 'Tambahkan minimal satu produk ke pesanan.',
            'items.*.product_id.exists' => 'Produk tidak ditemukan.',
            'items.*.qty.min' => 'Jumlah produk minimal 1.',
        ];
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Enums\TransactionStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\VoidTransactionRequest;
use App\Models\Transaction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class VoidTransactionController extends Controller
{
    public function __invoke(VoidTransactionRequest $request, Transaction $transaction): RedirectResponse
    {
        $admin = $request->user();
        abort_if($admin === null, 403);

        DB::transaction(function () use ($request, $transaction, $admin): void {
            /** @var Transaction $lockedTransaction */
            $lockedTransaction = Transaction::query()
                ->whereKey($transaction->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedTransaction->isVoided()) {
                throw ValidationException::withMessages([
                    'reason' => 'Transaksi ini sudah dibatalkan sebelumnya.',
                ]);
            }

            $lockedTransaction->update([
                'status' => TransactionStatus::Dibatalkan,
                'void_reason' => (string) $request->validated('reason'),
                'voided_by' => $admin->id,
                'voided_at' => now(),
            ]);
        });

        return redirect()
            ->back()
            ->with('success', "Transaksi {$transaction->invoice_no} berhasil dibatalkan.");
    }
}

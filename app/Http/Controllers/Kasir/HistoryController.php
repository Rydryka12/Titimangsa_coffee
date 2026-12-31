<?php

namespace App\Http\Controllers\Kasir;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\TransactionItem;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HistoryController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $transactions = Transaction::query()
            ->where('user_id', $user->id)
            ->with(['items', 'user:id,name'])
            ->latest('id')
            ->paginate(15)
            ->through(function (Transaction $transaction): array {
                $itemSummary = $transaction->items
                    ->map(fn (TransactionItem $item): string => "{$item->product_name} ({$item->qty})")
                    ->implode(', ');

                return [
                    ...PosController::formatReceiptPayload($transaction),
                    'item_summary' => $itemSummary,
                ];
            });

        return Inertia::render('kasir/history', [
            'transactions' => $transactions,
        ]);
    }
}

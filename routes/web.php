<?php

use App\Http\Controllers\Admin\CashierController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ExportController;
use App\Http\Controllers\Admin\ProductAnalysisController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\VoidTransactionController;
use App\Http\Controllers\Kasir\HistoryController;
use App\Http\Controllers\Kasir\PosController;
use App\Http\Controllers\Kasir\RecapController;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function (Request $request): RedirectResponse {
    $user = $request->user();

    if ($user === null) {
        return redirect()->route('login');
    }

    return $user->isAdmin()
        ? redirect()->route('admin.dashboard')
        : redirect()->route('kasir.pos');
})->name('home');

Route::middleware(['auth', 'active'])->group(function (): void {
    Route::get('/dashboard', function (Request $request): RedirectResponse {
        return $request->user()?->isAdmin()
            ? redirect()->route('admin.dashboard')
            : redirect()->route('kasir.pos');
    })->name('dashboard');
});

Route::middleware(['auth', 'active', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function (): void {
        Route::redirect('/', '/admin/dashboard');
        Route::get('dashboard', DashboardController::class)->name('dashboard');
        Route::get('analisis-produk', ProductAnalysisController::class)->name('analysis.index');

        Route::get('produk', [ProductController::class, 'index'])->name('products.index');
        Route::post('produk', [ProductController::class, 'store'])->name('products.store');
        Route::put('produk/{product}', [ProductController::class, 'update'])->name('products.update');
        Route::patch('produk/{product}/toggle', [ProductController::class, 'toggleActive'])->name('products.toggle');
        Route::delete('produk/{product}', [ProductController::class, 'destroy'])->name('products.destroy');

        Route::get('kasir', [CashierController::class, 'index'])->name('cashiers.index');
        Route::post('kasir', [CashierController::class, 'store'])->name('cashiers.store');
        Route::patch('kasir/{user}/toggle', [CashierController::class, 'toggleActive'])->name('cashiers.toggle');
        Route::delete('kasir/{user}', [CashierController::class, 'destroy'])->name('cashiers.destroy');

        Route::get('laporan', [ReportController::class, 'index'])->name('reports.index');
        Route::post('transaksi/{transaction}/batal', VoidTransactionController::class)->name('transactions.void');

        Route::get('ekspor/pdf', [ExportController::class, 'pdf'])->name('exports.pdf');
        Route::get('ekspor/excel', [ExportController::class, 'excel'])->name('exports.excel');
    });

Route::middleware(['auth', 'active', 'role:kasir'])
    ->prefix('kasir')
    ->name('kasir.')
    ->group(function (): void {
        Route::get('/', [PosController::class, 'index'])->name('pos');
        Route::post('transaksi', [PosController::class, 'store'])->name('transactions.store');
        Route::get('riwayat', [HistoryController::class, 'index'])->name('history');
        Route::get('rekap', [RecapController::class, 'index'])->name('recap');
    });

require __DIR__.'/settings.php';

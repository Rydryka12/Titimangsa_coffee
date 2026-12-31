<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCashierRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CashierController extends Controller
{
    public function index(): Response
    {
        $cashiers = User::query()
            ->cashiers()
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'is_active', 'created_at']);

        return Inertia::render('admin/cashiers/index', [
            'cashiers' => $cashiers,
        ]);
    }

    public function store(StoreCashierRequest $request): RedirectResponse
    {
        User::query()->create([
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'password' => $request->validated('password'),
            'role' => UserRole::Kasir,
            'is_active' => true,
        ]);

        return redirect()
            ->route('admin.cashiers.index')
            ->with('success', 'Akun kasir berhasil ditambahkan.');
    }

    public function toggleActive(User $user): RedirectResponse
    {
        abort_unless($user->isKasir(), 404);

        $user->update([
            'is_active' => ! $user->is_active,
        ]);

        $message = $user->is_active
            ? 'Akun kasir berhasil diaktifkan kembali.'
            : 'Akun kasir berhasil dinonaktifkan.';

        return redirect()
            ->route('admin.cashiers.index')
            ->with('success', $message);
    }

    public function destroy(User $user): RedirectResponse
    {
        abort_unless($user->isKasir(), 404);

        if ($user->transactions()->exists()) {
            return redirect()
                ->route('admin.cashiers.index')
                ->with('error', "Akun kasir \"{$user->name}\" tidak dapat dihapus karena sudah memiliki riwayat transaksi. Gunakan tombol Nonaktifkan agar riwayat tetap aman.");
        }

        $name = $user->name;
        $user->delete();

        return redirect()
            ->route('admin.cashiers.index')
            ->with('success', "Akun kasir \"{$name}\" berhasil dihapus.");
    }
}

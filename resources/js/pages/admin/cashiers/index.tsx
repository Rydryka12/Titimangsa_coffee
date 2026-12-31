import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Power, Trash2, UserPlus } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { FlashMessages } from '@/types/auth';

type CashierRow = {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    created_at: string;
};

type Props = {
    cashiers: CashierRow[];
};

export default function CashiersIndex({ cashiers }: Props) {
    const { flash } = usePage<{ flash?: FlashMessages }>().props;
    const [formOpen, setFormOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<CashierRow | null>(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            email: '',
            password: '',
        });

    function openCreateModal() {
        clearErrors();
        reset();
        setFormOpen(true);
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        post('/admin/kasir', {
            preserveScroll: true,
            onSuccess: () => {
                setFormOpen(false);
                reset();
            },
        });
    }

    function handleToggleActive(cashier: CashierRow) {
        router.patch(
            `/admin/kasir/${cashier.id}/toggle`,
            {},
            { preserveScroll: true },
        );
    }

    function confirmDelete() {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(`/admin/kasir/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
            onFinish: () => setDeleting(false),
        });
    }

    return (
        <div className="space-y-6">
            <Head title="Akun Kasir" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-heading text-[24px] font-semibold text-foreground">
                        Akun Kasir
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Tambahkan akun kasir baru serta aktifkan atau
                        nonaktifkan akses masuk.
                    </p>
                </div>

                <Button
                    type="button"
                    onClick={openCreateModal}
                    className="min-h-[44px] rounded-[10px] bg-primary px-4 font-semibold text-primary-foreground hover:bg-primary/90"
                >
                    <UserPlus className="mr-2 size-4" />
                    Tambah Akun Kasir
                </Button>
            </div>

            {flash?.success && (
                <div className="rounded-[10px] bg-success-soft px-4 py-3 text-sm font-medium text-success-text">
                    {flash.success}
                </div>
            )}

            {flash?.error && (
                <div className="rounded-[10px] bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
                    {flash.error}
                </div>
            )}

            <Card className="overflow-hidden rounded-[16px] border-border bg-card shadow-none">
                <Table>
                    <TableHeader>
                        <TableRow className="border-border hover:bg-accent-soft">
                            <TableHead>Nama</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Dibuat</TableHead>
                            <TableHead className="text-center">
                                Status
                            </TableHead>
                            <TableHead className="text-right">Aksi</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {cashiers.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={5}
                                    className="py-12 text-center text-muted-foreground"
                                >
                                    Belum ada akun kasir terdaftar. Klik tombol
                                    Tambah Akun Kasir di atas.
                                </TableCell>
                            </TableRow>
                        ) : (
                            cashiers.map((cashier) => (
                                <TableRow
                                    key={cashier.id}
                                    className={cn(
                                        !cashier.is_active && 'opacity-65',
                                    )}
                                >
                                    <TableCell className="font-medium">
                                        {cashier.name}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {cashier.email}
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap text-muted-foreground">
                                        {formatDate(cashier.created_at)}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <Badge
                                            className={cn(
                                                'rounded-full font-medium',
                                                cashier.is_active
                                                    ? 'bg-success-soft text-success-text hover:bg-success-soft'
                                                    : 'bg-danger-soft text-danger hover:bg-danger-soft',
                                            )}
                                        >
                                            {cashier.is_active
                                                ? 'Aktif'
                                                : 'Nonaktif'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-1.5">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    handleToggleActive(cashier)
                                                }
                                                className={cn(
                                                    'min-h-[38px] rounded-[10px]',
                                                    cashier.is_active
                                                        ? 'border-warning-text/30 text-warning-text hover:bg-warning-soft hover:text-warning-text'
                                                        : 'border-success-text/30 text-success-text hover:bg-success-soft hover:text-success-text',
                                                )}
                                            >
                                                <Power className="mr-1.5 size-3.5" />
                                                {cashier.is_active
                                                    ? 'Nonaktifkan'
                                                    : 'Aktifkan'}
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setDeleteTarget(cashier)
                                                }
                                                className="min-h-[38px] rounded-[10px] border-danger/30 text-danger hover:bg-danger-soft hover:text-danger"
                                            >
                                                <Trash2 className="mr-1.5 size-3.5" />
                                                Hapus
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </Card>

            {/* Modal Tambah Akun Kasir */}
            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent className="max-w-[440px] rounded-[16px] border-border bg-card">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 font-heading text-lg font-semibold">
                            <UserPlus className="size-4 text-primary" />
                            Tambah Akun Kasir
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            Password sementara minimal 8 karakter.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={handleSubmit}
                        autoComplete="off"
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label htmlFor="cashier-name">Nama</Label>
                            <Input
                                id="cashier-name"
                                name="cashier_name"
                                autoComplete="off"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                placeholder="Nama lengkap kasir"
                                className="min-h-[44px] rounded-[10px]"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="cashier-email">Email</Label>
                            <Input
                                id="cashier-email"
                                name="cashier_email"
                                type="email"
                                autoComplete="off"
                                value={data.email}
                                onChange={(e) =>
                                    setData('email', e.target.value)
                                }
                                placeholder="kasir@titimangsa.id"
                                className="min-h-[44px] rounded-[10px]"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="cashier-password">
                                Password Sementara
                            </Label>
                            <Input
                                id="cashier-password"
                                name="cashier_password"
                                type="password"
                                autoComplete="new-password"
                                value={data.password}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                placeholder="Minimal 8 karakter"
                                className="min-h-[44px] rounded-[10px]"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <DialogFooter className="gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setFormOpen(false)}
                                className="min-h-[44px] rounded-[10px] border-border"
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="min-h-[44px] rounded-[10px] bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90"
                            >
                                {processing && <Spinner className="mr-2" />}
                                Buat Akun Kasir
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
            {/* Modal Konfirmasi Hapus Akun Kasir */}
            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleteTarget(null);
                    }
                }}
            >
                <DialogContent className="max-w-[420px] rounded-[16px] border-border bg-card">
                    <DialogHeader>
                        <DialogTitle className="font-heading text-lg font-semibold">
                            Hapus Akun Kasir
                        </DialogTitle>
                        <DialogDescription className="text-sm text-muted-foreground">
                            Yakin ingin menghapus akun{' '}
                            <span className="font-semibold text-foreground">
                                {deleteTarget?.name}
                            </span>{' '}
                            secara permanen? Akun yang sudah memiliki riwayat
                            transaksi tidak dapat dihapus dan disarankan
                            dinonaktifkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteTarget(null)}
                            className="min-h-[44px] rounded-[10px] border-border"
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            disabled={deleting}
                            onClick={confirmDelete}
                            className="min-h-[44px] rounded-[10px] bg-danger font-semibold text-white hover:bg-danger/90"
                        >
                            {deleting && <Spinner className="mr-2" />}
                            Hapus Permanen
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

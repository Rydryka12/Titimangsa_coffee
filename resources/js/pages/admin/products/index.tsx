import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Power, Trash2 } from 'lucide-react';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { FlashMessages } from '@/types/auth';

type Category = {
    id: number;
    name: string;
};

type ProductRow = {
    id: number;
    category_id: number;
    category_name: string;
    name: string;
    description: string | null;
    sell_price: number;
    cost_price: number;
    is_active: boolean;
};

type Props = {
    products: ProductRow[];
    categories: Category[];
};

export default function ProductsIndex({ products, categories }: Props) {
    const { flash } = usePage<{ flash?: FlashMessages }>().props;
    const [formOpen, setFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<ProductRow | null>(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            category_id: categories[0]?.id ? String(categories[0].id) : '',
            name: '',
            description: '',
            sell_price: '',
            cost_price: '',
        });

    function openCreateModal() {
        setEditingId(null);
        clearErrors();
        setData({
            category_id: categories[0]?.id ? String(categories[0].id) : '',
            name: '',
            description: '',
            sell_price: '',
            cost_price: '',
        });
        setFormOpen(true);
    }

    function openEditModal(product: ProductRow) {
        setEditingId(product.id);
        clearErrors();
        setData({
            category_id: String(product.category_id),
            name: product.name,
            description: product.description ?? '',
            sell_price: String(product.sell_price),
            cost_price: String(product.cost_price),
        });
        setFormOpen(true);
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setFormOpen(false);
                setEditingId(null);
                reset();
            },
        };

        if (editingId !== null) {
            put(`/admin/produk/${editingId}`, options);
        } else {
            post('/admin/produk', options);
        }
    }

    function handleToggleActive(product: ProductRow) {
        router.patch(
            `/admin/produk/${product.id}/toggle`,
            {},
            { preserveScroll: true },
        );
    }

    function confirmDelete() {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(`/admin/produk/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
            onFinish: () => setDeleting(false),
        });
    }

    return (
        <div className="space-y-6">
            <Head title="Manajemen Produk" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-heading text-[24px] font-semibold text-foreground">
                        Manajemen Produk
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Kelola daftar menu, harga jual, dan harga modal produk.
                    </p>
                </div>

                <Button
                    type="button"
                    onClick={openCreateModal}
                    className="min-h-[44px] rounded-[10px] bg-primary px-4 font-semibold text-primary-foreground hover:bg-primary/90"
                >
                    <Plus className="mr-2 size-4" />
                    Tambah Produk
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
                            <TableHead>Nama Produk</TableHead>
                            <TableHead>Kategori</TableHead>
                            <TableHead className="text-right">
                                Harga Jual
                            </TableHead>
                            <TableHead className="text-right">
                                Harga Modal
                            </TableHead>
                            <TableHead className="text-center">
                                Status
                            </TableHead>
                            <TableHead className="text-right">Aksi</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {products.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="py-12 text-center text-muted-foreground"
                                >
                                    Belum ada produk. Klik tombol Tambah Produk
                                    di atas untuk menambahkan menu.
                                </TableCell>
                            </TableRow>
                        ) : (
                            products.map((product) => (
                                <TableRow
                                    key={product.id}
                                    className={cn(
                                        !product.is_active && 'opacity-65',
                                    )}
                                >
                                    <TableCell className="max-w-[300px]">
                                        <p className="font-medium text-foreground">
                                            {product.name}
                                        </p>
                                        {product.description && (
                                            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                                                {product.description}
                                            </p>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Badge className="rounded-full bg-accent-soft font-medium text-primary hover:bg-accent-soft">
                                            {product.category_name}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right font-semibold whitespace-nowrap">
                                        {formatRupiah(product.sell_price)}
                                    </TableCell>
                                    <TableCell className="text-right whitespace-nowrap text-muted-foreground">
                                        {formatRupiah(product.cost_price)}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <Badge
                                            className={cn(
                                                'rounded-full font-medium',
                                                product.is_active
                                                    ? 'bg-success-soft text-success-text hover:bg-success-soft'
                                                    : 'bg-danger-soft text-danger hover:bg-danger-soft',
                                            )}
                                        >
                                            {product.is_active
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
                                                    openEditModal(product)
                                                }
                                                className="min-h-[38px] rounded-[10px] border-border"
                                            >
                                                <Pencil className="mr-1.5 size-3.5" />
                                                Ubah
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    handleToggleActive(product)
                                                }
                                                className={cn(
                                                    'min-h-[38px] rounded-[10px]',
                                                    product.is_active
                                                        ? 'border-warning-text/30 text-warning-text hover:bg-warning-soft hover:text-warning-text'
                                                        : 'border-success-text/30 text-success-text hover:bg-success-soft hover:text-success-text',
                                                )}
                                            >
                                                <Power className="mr-1.5 size-3.5" />
                                                {product.is_active
                                                    ? 'Nonaktifkan'
                                                    : 'Aktifkan'}
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setDeleteTarget(product)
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

            {/* Modal Tambah / Ubah Produk */}
            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent className="max-w-[460px] rounded-[16px] border-border bg-card">
                    <DialogHeader>
                        <DialogTitle className="font-heading text-lg font-semibold">
                            {editingId !== null
                                ? 'Ubah Produk'
                                : 'Tambah Produk Baru'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            {editingId !== null
                                ? 'Perubahan harga tidak memengaruhi transaksi lama.'
                                : 'Lengkapi informasi menu di bawah ini.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="product-name">Nama Produk</Label>
                            <Input
                                id="product-name"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                placeholder="Contoh: Kopi Susu Titimangsa"
                                className="min-h-[44px] rounded-[10px]"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="product-category">Kategori</Label>
                            <Select
                                value={data.category_id}
                                onValueChange={(value) =>
                                    setData('category_id', value)
                                }
                            >
                                <SelectTrigger
                                    id="product-category"
                                    className="min-h-[44px] w-full rounded-[10px]"
                                >
                                    <SelectValue placeholder="Pilih kategori" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((category) => (
                                        <SelectItem
                                            key={category.id}
                                            value={String(category.id)}
                                        >
                                            {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.category_id} />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="product-description">
                                Deskripsi / Penjelasan Produk
                            </Label>
                            <textarea
                                id="product-description"
                                rows={3}
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                                placeholder="Contoh: Espresso dengan susu segar dan gula aren asli yang creamy."
                                className="w-full rounded-[10px] border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                            />
                            <InputError message={errors.description} />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="product-sell-price">
                                    Harga Jual (Rp)
                                </Label>
                                <Input
                                    id="product-sell-price"
                                    type="number"
                                    min={0}
                                    step={1}
                                    value={data.sell_price}
                                    onChange={(e) =>
                                        setData('sell_price', e.target.value)
                                    }
                                    placeholder="18000"
                                    className="min-h-[44px] rounded-[10px]"
                                />
                                <InputError message={errors.sell_price} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="product-cost-price">
                                    Harga Modal (Rp)
                                </Label>
                                <Input
                                    id="product-cost-price"
                                    type="number"
                                    min={0}
                                    step={1}
                                    value={data.cost_price}
                                    onChange={(e) =>
                                        setData('cost_price', e.target.value)
                                    }
                                    placeholder="9000"
                                    className="min-h-[44px] rounded-[10px]"
                                />
                                <InputError message={errors.cost_price} />
                            </div>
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
                                {editingId !== null
                                    ? 'Simpan Perubahan'
                                    : 'Simpan Produk'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konfirmasi Hapus Produk */}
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
                            Hapus Produk
                        </DialogTitle>
                        <DialogDescription className="text-sm text-muted-foreground">
                            Yakin ingin menghapus{' '}
                            <span className="font-semibold text-foreground">
                                {deleteTarget?.name}
                            </span>{' '}
                            secara permanen? Produk yang sudah ada di riwayat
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

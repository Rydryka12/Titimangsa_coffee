import { Head, router, usePage } from '@inertiajs/react';
import {
    Award,
    ChevronRight,
    Info,
    Minus,
    Plus,
    Printer,
    Search,
    ShoppingBag,
    Sparkles,
    Trash2,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ReceiptDialog } from '@/components/receipt-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { FlashMessages } from '@/types/auth';
import type { ReceiptData } from '@/types/pos';

type Category = {
    id: number;
    name: string;
};

type ProductItem = {
    id: number;
    category_id: number;
    category_name: string;
    name: string;
    description: string | null;
    sell_price: number;
    sold_count: number;
    is_best_seller: boolean;
    is_recommended: boolean;
};

type SpecialFilter = 'all' | 'best_seller' | 'recommended';

type CartItem = {
    product: ProductItem;
    qty: number;
};

type OrderType = 'dine_in' | 'take_away';
type PaymentMethod = 'tunai' | 'qris' | 'transfer';

type Props = {
    categories: Category[];
    products: ProductItem[];
};

type PageProps = {
    flash?: FlashMessages & { receipt?: ReceiptData | null };
    errors?: Record<string, string>;
};

export default function KasirPos({ categories, products }: Props) {
    const { flash, errors } = usePage<PageProps>().props;

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
        null,
    );
    const [specialFilter, setSpecialFilter] = useState<SpecialFilter>('all');
    const [cart, setCart] = useState<CartItem[]>([]);
    const [orderType, setOrderType] = useState<OrderType>('dine_in');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('tunai');
    const [cashInput, setCashInput] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(
        null,
    );
    const [receiptOpen, setReceiptOpen] = useState(false);
    const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
    const [infoProduct, setInfoProduct] = useState<ProductItem | null>(null);

    useEffect(() => {
        if (flash?.receipt) {
            setActiveReceipt(flash.receipt);
            setReceiptOpen(true);
            setCheckoutModalOpen(false);
            setCart([]);
            setCashInput('');
            setOrderType('dine_in');
            setPaymentMethod('tunai');
        }
    }, [flash?.receipt]);

    useEffect(() => {
        if (cart.length === 0) {
            setCheckoutModalOpen(false);
        }
    }, [cart.length]);

    const filteredProducts = useMemo(() => {
        const keyword = searchQuery.trim().toLowerCase();

        const list = products.filter((product) => {
            const matchCategory =
                selectedCategoryId === null ||
                product.category_id === selectedCategoryId;
            const matchSpecial =
                specialFilter === 'all' ||
                (specialFilter === 'best_seller' && product.is_best_seller) ||
                (specialFilter === 'recommended' && product.is_recommended);
            const matchSearch =
                keyword === '' ||
                product.name.toLowerCase().includes(keyword) ||
                product.category_name.toLowerCase().includes(keyword);

            return matchCategory && matchSpecial && matchSearch;
        });

        if (specialFilter !== 'all') {
            return [...list].sort((a, b) => b.sold_count - a.sold_count);
        }

        return list;
    }, [products, searchQuery, selectedCategoryId, specialFilter]);

    const total = useMemo(
        () =>
            cart.reduce(
                (sum, item) => sum + item.product.sell_price * item.qty,
                0,
            ),
        [cart],
    );

    const totalItems = useMemo(
        () => cart.reduce((sum, item) => sum + item.qty, 0),
        [cart],
    );

    const cashReceivedNumber = cashInput === '' ? 0 : parseInt(cashInput, 10);
    const changeAmount =
        paymentMethod === 'tunai' ? cashReceivedNumber - total : 0;
    const isCashInsufficient =
        paymentMethod === 'tunai' &&
        cart.length > 0 &&
        cashReceivedNumber < total;

    function addToCart(product: ProductItem) {
        setCart((prev) => {
            const existing = prev.find(
                (item) => item.product.id === product.id,
            );

            if (existing) {
                return prev.map((item) =>
                    item.product.id === product.id
                        ? { ...item, qty: item.qty + 1 }
                        : item,
                );
            }

            return [...prev, { product, qty: 1 }];
        });
    }

    function updateQty(productId: number, delta: number) {
        setCart((prev) =>
            prev
                .map((item) => {
                    if (item.product.id !== productId) {
                        return item;
                    }

                    return { ...item, qty: item.qty + delta };
                })
                .filter((item) => item.qty > 0),
        );
    }

    function removeFromCart(productId: number) {
        setCart((prev) => prev.filter((item) => item.product.id !== productId));
    }

    function clearCart() {
        setCart([]);
        setCashInput('');
    }

    function handleCheckout() {
        if (cart.length === 0 || isCashInsufficient || submitting) {
            return;
        }

        setSubmitting(true);

        router.post(
            '/kasir/transaksi',
            {
                order_type: orderType,
                payment_method: paymentMethod,
                cash_received:
                    paymentMethod === 'tunai' ? cashReceivedNumber : null,
                items: cart.map((item) => ({
                    product_id: item.product.id,
                    qty: item.qty,
                })),
            },
            {
                preserveScroll: true,
                onFinish: () => setSubmitting(false),
            },
        );
    }

    const serverError = errors?.items ?? errors?.cash_received ?? null;

    function renderOrderPanel(inModal = false) {
        return (
            <>
                {!inModal && (
                    <div className="flex items-center justify-between gap-2">
                        <div>
                            <h2 className="font-heading text-lg font-semibold text-foreground">
                                Pesanan Saat Ini
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Klik menu di kiri untuk menambahkan
                            </p>
                        </div>
                        <Badge className="rounded-full bg-success-soft px-3 py-1 font-semibold text-success-text hover:bg-success-soft">
                            {totalItems} item
                        </Badge>
                    </div>
                )}

                {serverError && (
                    <div className="mt-3 rounded-[10px] bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
                        {serverError}
                    </div>
                )}

                <div
                    className={cn(
                        'space-y-2.5 overflow-y-auto pr-1',
                        inModal ? 'mt-2 max-h-[220px]' : 'mt-4 max-h-[260px]',
                    )}
                >
                    {cart.length === 0 ? (
                        <div className="rounded-[12px] border border-dashed border-border py-8 text-center text-xs text-muted-foreground">
                            Keranjang masih kosong
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div
                                key={item.product.id}
                                className="flex items-center justify-between gap-3 rounded-[12px] bg-accent-soft p-3"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-foreground">
                                        {item.product.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatRupiah(item.product.sell_price)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        aria-label={`Kurangi ${item.product.name}`}
                                        onClick={() =>
                                            updateQty(item.product.id, -1)
                                        }
                                        className="flex size-9 cursor-pointer items-center justify-center rounded-[10px] border border-border bg-card text-foreground hover:bg-accent-soft"
                                    >
                                        <Minus className="size-3.5" />
                                    </button>
                                    <span className="w-6 text-center text-sm font-semibold">
                                        {item.qty}
                                    </span>
                                    <button
                                        type="button"
                                        aria-label={`Tambah ${item.product.name}`}
                                        onClick={() =>
                                            updateQty(item.product.id, 1)
                                        }
                                        className="flex size-9 cursor-pointer items-center justify-center rounded-[10px] border border-border bg-card text-foreground hover:bg-accent-soft"
                                    >
                                        <Plus className="size-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={`Hapus ${item.product.name}`}
                                        title="Hapus item"
                                        onClick={() =>
                                            removeFromCart(item.product.id)
                                        }
                                        className="flex size-9 cursor-pointer items-center justify-center rounded-[10px] border border-danger/30 bg-card text-danger hover:bg-danger-soft"
                                    >
                                        <X className="size-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                    <span className="text-sm font-medium text-muted-foreground">
                        Total
                    </span>
                    <span className="font-heading text-[24px] font-semibold text-foreground">
                        {formatRupiah(total)}
                    </span>
                </div>

                <div className="mt-4 space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground">
                        Jenis Pesanan
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                        {(
                            [
                                { value: 'dine_in', label: 'Dine-in' },
                                { value: 'take_away', label: 'Take Away' },
                            ] as const
                        ).map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => setOrderType(option.value)}
                                className={cn(
                                    'min-h-[44px] cursor-pointer rounded-[10px] text-sm font-medium transition-colors',
                                    orderType === option.value
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-accent-soft text-primary hover:bg-accent-soft/70',
                                )}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mt-4 space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground">
                        Metode Pembayaran
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                        {(
                            [
                                { value: 'tunai', label: 'Tunai' },
                                { value: 'qris', label: 'QRIS' },
                                { value: 'transfer', label: 'Transfer' },
                            ] as const
                        ).map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => setPaymentMethod(option.value)}
                                className={cn(
                                    'min-h-[44px] cursor-pointer rounded-[10px] text-sm font-medium transition-colors',
                                    paymentMethod === option.value
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-accent-soft text-primary hover:bg-accent-soft/70',
                                )}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {paymentMethod === 'tunai' && (
                    <div className="mt-4 space-y-2.5 rounded-[12px] bg-accent-soft p-3.5">
                        <p className="text-xs font-semibold text-foreground">
                            Uang Diterima
                        </p>
                        <Input
                            type="number"
                            min={0}
                            step={1000}
                            value={cashInput}
                            onChange={(e) => setCashInput(e.target.value)}
                            placeholder="0"
                            className="min-h-[44px] rounded-[10px] border-border bg-card font-semibold"
                        />
                        <div className="grid grid-cols-3 gap-1.5">
                            <button
                                type="button"
                                onClick={() =>
                                    setCashInput(total > 0 ? String(total) : '')
                                }
                                className="min-h-[40px] cursor-pointer rounded-[8px] border border-border bg-card px-2 text-xs font-semibold text-foreground hover:bg-background"
                            >
                                Uang Pas
                            </button>
                            <button
                                type="button"
                                onClick={() => setCashInput('50000')}
                                className="min-h-[40px] cursor-pointer rounded-[8px] border border-border bg-card px-2 text-xs font-semibold text-foreground hover:bg-background"
                            >
                                Rp50.000
                            </button>
                            <button
                                type="button"
                                onClick={() => setCashInput('100000')}
                                className="min-h-[40px] cursor-pointer rounded-[8px] border border-border bg-card px-2 text-xs font-semibold text-foreground hover:bg-background"
                            >
                                Rp100.000
                            </button>
                        </div>

                        <div className="flex items-center justify-between pt-1 text-sm">
                            <span className="text-muted-foreground">
                                Kembalian
                            </span>
                            <span
                                className={cn(
                                    'font-heading font-semibold',
                                    isCashInsufficient
                                        ? 'text-danger'
                                        : 'text-foreground',
                                )}
                            >
                                {isCashInsufficient
                                    ? 'Uang kurang'
                                    : formatRupiah(
                                          Math.max(0, changeAmount),
                                      )}
                            </span>
                        </div>
                    </div>
                )}

                <div className="mt-5 space-y-2">
                    <Button
                        type="button"
                        disabled={
                            cart.length === 0 || isCashInsufficient || submitting
                        }
                        onClick={handleCheckout}
                        className="min-h-[48px] w-full rounded-[10px] bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                        {submitting ? (
                            <Spinner className="mr-2" />
                        ) : (
                            <Printer className="mr-2 size-4" />
                        )}
                        Bayar &amp; Cetak Struk
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        disabled={cart.length === 0 || submitting}
                        onClick={clearCart}
                        className="min-h-[44px] w-full rounded-[10px] border-danger/30 text-sm font-medium text-danger hover:bg-danger-soft hover:text-danger"
                    >
                        <Trash2 className="mr-2 size-4" />
                        Batalkan Pesanan
                    </Button>
                </div>
            </>
        );
    }

    return (
        <div
            className={cn(
                'grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_360px]',
                cart.length > 0 && 'pb-24 lg:pb-0',
            )}
        >
            <Head title="Transaksi Kasir" />

            <div className="space-y-4">
                <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari menu kopi, non coffee, atau makanan..."
                        className="min-h-[48px] rounded-[12px] border-border bg-card pl-11 text-sm"
                    />
                </div>

                {/* Baris tombol Best Seller & Rekomendasi terpisah di atas */}
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setSpecialFilter((prev) =>
                                prev === 'best_seller' ? 'all' : 'best_seller',
                            );
                        }}
                        className={cn(
                            'inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors',
                            specialFilter === 'best_seller'
                                ? 'bg-warning-soft text-warning-text ring-1 ring-warning-text/40'
                                : 'border border-border bg-card text-foreground hover:bg-warning-soft/50',
                        )}
                    >
                        <Award className="size-4" />
                        Best Seller
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setSpecialFilter((prev) =>
                                prev === 'recommended' ? 'all' : 'recommended',
                            );
                        }}
                        className={cn(
                            'inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors',
                            specialFilter === 'recommended'
                                ? 'bg-success-soft text-success-text ring-1 ring-success-text/40'
                                : 'border border-border bg-card text-foreground hover:bg-success-soft/50',
                        )}
                    >
                        <Sparkles className="size-4" />
                        Rekomendasi Produk
                    </button>
                </div>

                {/* Baris filter kategori */}
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedCategoryId(null);
                            setSpecialFilter('all');
                        }}
                        className={cn(
                            'min-h-[44px] cursor-pointer rounded-full px-5 text-sm font-medium transition-colors',
                            selectedCategoryId === null &&
                                specialFilter === 'all'
                                ? 'bg-primary text-primary-foreground'
                                : 'border border-border bg-card text-foreground hover:bg-accent-soft',
                        )}
                    >
                        Semua
                    </button>
                    {categories.map((category) => (
                        <button
                            key={category.id}
                            type="button"
                            onClick={() => setSelectedCategoryId(category.id)}
                            className={cn(
                                'min-h-[44px] cursor-pointer rounded-full px-5 text-sm font-medium transition-colors',
                                selectedCategoryId === category.id
                                    ? 'bg-primary text-primary-foreground'
                                    : 'border border-border bg-card text-foreground hover:bg-accent-soft',
                            )}
                        >
                            {category.name}
                        </button>
                    ))}
                </div>

                {filteredProducts.length === 0 ? (
                    <Card className="rounded-[16px] border-border bg-card shadow-none">
                        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                            <ShoppingBag className="mb-3 size-10 text-muted-foreground/60" />
                            <p className="font-heading text-base font-semibold">
                                Produk tidak ditemukan
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Coba ubah kata kunci pencarian atau filter
                                kategori.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                        {filteredProducts.map((product) => {
                            const inCartQty =
                                cart.find(
                                    (item) => item.product.id === product.id,
                                )?.qty ?? 0;

                            return (
                                <div
                                    key={product.id}
                                    className={cn(
                                        'group flex min-h-[120px] flex-col justify-between rounded-[16px] border border-border bg-card p-4 transition-colors',
                                        inCartQty > 0
                                            ? 'border-primary ring-1 ring-primary/20'
                                            : 'hover:border-primary/50 hover:bg-accent-soft/40',
                                    )}
                                >
                                    <div className="flex w-full items-start justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <Badge className="rounded-full bg-accent-soft text-[11px] font-medium text-primary hover:bg-accent-soft">
                                                {product.category_name}
                                            </Badge>
                                            {product.is_best_seller && (
                                                <Badge className="inline-flex items-center gap-1 rounded-full bg-warning-soft text-[10px] font-semibold text-warning-text hover:bg-warning-soft">
                                                    <Award className="size-2.5" />
                                                    Best Seller
                                                </Badge>
                                            )}
                                            {!product.is_best_seller &&
                                                product.is_recommended && (
                                                    <Badge className="inline-flex items-center gap-1 rounded-full bg-success-soft text-[10px] font-semibold text-success-text hover:bg-success-soft">
                                                        <Sparkles className="size-2.5" />
                                                        Rekomendasi
                                                    </Badge>
                                                )}
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            {inCartQty > 0 && (
                                                <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                                                    {inCartQty}
                                                </span>
                                            )}
                                            <button
                                                type="button"
                                                aria-label={`Info ${product.name}`}
                                                title="Lihat deskripsi produk"
                                                onClick={() =>
                                                    setInfoProduct(product)
                                                }
                                                className="flex size-7 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent-soft hover:text-primary"
                                            >
                                                <Info className="size-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => addToCart(product)}
                                        className="mt-2 flex flex-1 cursor-pointer flex-col justify-between text-left"
                                    >
                                        <div>
                                            <p className="font-heading text-sm font-semibold text-foreground">
                                                {product.name}
                                            </p>
                                            {product.description && (
                                                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                                    {product.description}
                                                </p>
                                            )}
                                        </div>

                                        <div className="mt-3 flex w-full items-center justify-between gap-2">
                                            <span className="font-heading text-base font-semibold text-primary">
                                                {formatRupiah(
                                                    product.sell_price,
                                                )}
                                            </span>
                                        </div>
                                    </button>

                                    {inCartQty > 0 && (
                                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5">
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    aria-label={`Kurangi ${product.name}`}
                                                    onClick={() =>
                                                        updateQty(
                                                            product.id,
                                                            -1,
                                                        )
                                                    }
                                                    className="flex size-9 cursor-pointer items-center justify-center rounded-[10px] border border-border bg-background text-foreground hover:bg-accent-soft"
                                                >
                                                    <Minus className="size-3.5" />
                                                </button>
                                                <span className="w-6 text-center text-sm font-semibold text-foreground">
                                                    {inCartQty}
                                                </span>
                                                <button
                                                    type="button"
                                                    aria-label={`Tambah ${product.name}`}
                                                    onClick={() =>
                                                        addToCart(product)
                                                    }
                                                    className="flex size-9 cursor-pointer items-center justify-center rounded-[10px] bg-primary text-primary-foreground hover:bg-primary/90"
                                                >
                                                    <Plus className="size-3.5" />
                                                </button>
                                            </div>

                                            <button
                                                type="button"
                                                aria-label={`Batalkan ${product.name}`}
                                                onClick={() =>
                                                    removeFromCart(product.id)
                                                }
                                                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-[10px] border border-danger/30 bg-card px-2.5 text-xs font-medium text-danger hover:bg-danger-soft"
                                            >
                                                <Trash2 className="size-3.5" />
                                                Batal
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Desktop Sticky Order Panel */}
            <aside className="hidden h-fit rounded-[16px] border border-border bg-card p-5 lg:sticky lg:top-22 lg:block">
                {renderOrderPanel(false)}
            </aside>

            {/* Mobile & Tablet Floating Checkout Button */}
            {cart.length > 0 && (
                <div className="fixed inset-x-4 bottom-4 z-30 lg:hidden">
                    <button
                        type="button"
                        onClick={() => setCheckoutModalOpen(true)}
                        className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-3 rounded-[16px] bg-primary px-4 py-3 text-primary-foreground shadow-lg transition-transform active:scale-[0.99]"
                    >
                        <div className="flex items-center gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primary-foreground/15">
                                <ShoppingBag className="size-4" />
                            </span>
                            <div className="text-left leading-tight">
                                <p className="text-xs text-primary-foreground/80">
                                    {totalItems} item dipilih
                                </p>
                                <p className="font-heading text-base font-semibold">
                                    {formatRupiah(total)}
                                </p>
                            </div>
                        </div>

                        <span className="inline-flex items-center gap-1 rounded-[10px] bg-success-soft px-3 py-1.5 text-xs font-semibold text-success-text">
                            Checkout
                            <ChevronRight className="size-4" />
                        </span>
                    </button>
                </div>
            )}

            {/* Mobile & Tablet Checkout Modal */}
            <Dialog
                open={checkoutModalOpen}
                onOpenChange={setCheckoutModalOpen}
            >
                <DialogContent className="max-h-[90vh] max-w-[440px] overflow-y-auto rounded-[16px] border-border bg-card p-5 lg:hidden">
                    <DialogHeader className="pr-8 text-left">
                        <div className="flex items-center justify-between gap-2">
                            <DialogTitle className="font-heading text-lg font-semibold text-foreground">
                                Pesanan Saat Ini
                            </DialogTitle>
                            <Badge className="rounded-full bg-success-soft px-3 py-1 font-semibold text-success-text hover:bg-success-soft">
                                {totalItems} item
                            </Badge>
                        </div>
                        <DialogDescription className="text-xs text-muted-foreground">
                            Periksa pesanan dan pilih metode pembayaran.
                        </DialogDescription>
                    </DialogHeader>

                    {renderOrderPanel(true)}
                </DialogContent>
            </Dialog>

            {/* Modal Info / Deskripsi Produk */}
            <Dialog
                open={infoProduct !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setInfoProduct(null);
                    }
                }}
            >
                <DialogContent className="max-w-[420px] rounded-[16px] border-border bg-card">
                    {infoProduct && (
                        <>
                            <DialogHeader className="text-left">
                                <div className="mb-1">
                                    <Badge className="rounded-full bg-accent-soft text-[11px] font-medium text-primary hover:bg-accent-soft">
                                        {infoProduct.category_name}
                                    </Badge>
                                </div>
                                <DialogTitle className="font-heading text-xl font-semibold text-foreground">
                                    {infoProduct.name}
                                </DialogTitle>
                                <DialogDescription className="font-heading text-base font-semibold text-primary">
                                    {formatRupiah(infoProduct.sell_price)}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="rounded-[12px] border border-border bg-accent-soft/40 p-4 text-sm leading-relaxed text-foreground">
                                {infoProduct.description ? (
                                    infoProduct.description
                                ) : (
                                    <span className="text-muted-foreground italic">
                                        Belum ada deskripsi untuk produk ini.
                                    </span>
                                )}
                            </div>

                            <DialogFooter className="flex-row gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setInfoProduct(null)}
                                    className="min-h-[44px] flex-1 rounded-[10px] border-border"
                                >
                                    Tutup
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => {
                                        addToCart(infoProduct);
                                        setInfoProduct(null);
                                    }}
                                    className="min-h-[44px] flex-1 rounded-[10px] bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
                                >
                                    <Plus className="mr-1.5 size-4" />
                                    Tambah ke Pesanan
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            <ReceiptDialog
                receipt={activeReceipt}
                open={receiptOpen}
                onOpenChange={setReceiptOpen}
                primaryCloseLabel="Transaksi Baru"
            />
        </div>
    );
}

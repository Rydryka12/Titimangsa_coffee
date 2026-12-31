import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    Ban,
    Banknote,
    Calculator,
    CreditCard,
    FileDown,
    FileSpreadsheet,
    Filter,
    QrCode,
    Receipt,
    ReceiptText,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import InputError from '@/components/input-error';
import { ReceiptDialog } from '@/components/receipt-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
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
import type { ReceiptData } from '@/types/pos';

type CashierOption = {
    id: number;
    name: string;
};

type ReportRow = ReceiptData & {
    created_at_formatted: string;
    item_summary: string;
    voided_by_name: string | null;
    voided_at_formatted: string | null;
};

type ChartPoint = {
    label: string;
    full_label: string;
    revenue: number;
};

type PaymentSummaryItem = {
    method: 'tunai' | 'qris' | 'transfer';
    label: string;
    revenue: number;
    transaction_count: number;
    percentage: number;
};

type Props = {
    filters: {
        start_date: string;
        end_date: string;
        cashier_id: number | null;
        cashier_name: string;
    };
    summary: {
        total_revenue: number;
        transaction_count: number;
        average_transaction: number;
    };
    paymentSummary: PaymentSummaryItem[];
    transactions: ReportRow[];
    chartData: ChartPoint[];
    chartGroupedByMonth: boolean;
    cashiers: CashierOption[];
    exportUrls: {
        pdf: string;
        excel: string;
    };
};

function toDateInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export default function ReportsIndex({
    filters,
    summary,
    paymentSummary,
    transactions,
    chartData,
    chartGroupedByMonth,
    cashiers,
    exportUrls,
}: Props) {
    const { flash } = usePage<{ flash?: FlashMessages }>().props;

    const [startDate, setStartDate] = useState(filters.start_date);
    const [endDate, setEndDate] = useState(filters.end_date);
    const [cashierId, setCashierId] = useState(
        filters.cashier_id ? String(filters.cashier_id) : 'all',
    );
    const [voidTarget, setVoidTarget] = useState<ReportRow | null>(null);
    const [selectedReceipt, setSelectedReceipt] = useState<ReceiptData | null>(
        null,
    );
    const [receiptOpen, setReceiptOpen] = useState(false);

    const voidForm = useForm({
        reason: '',
    });

    function navigateWithFilters(
        nextStart: string,
        nextEnd: string,
        nextCashier: string,
    ) {
        setStartDate(nextStart);
        setEndDate(nextEnd);
        setCashierId(nextCashier);

        router.get(
            '/admin/laporan',
            {
                start_date: nextStart,
                end_date: nextEnd,
                cashier_id: nextCashier === 'all' ? undefined : nextCashier,
            },
            { preserveState: true, preserveScroll: true },
        );
    }

    function applyFilter(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        navigateWithFilters(startDate, endDate, cashierId);
    }

    function applyQuickRange(range: 'day' | 'week' | 'month' | 'year') {
        const now = new Date();
        const endStr = toDateInput(now);
        const start = new Date(now);

        if (range === 'day') {
            // start === end (today)
        } else if (range === 'week') {
            start.setDate(now.getDate() - 6);
        } else if (range === 'month') {
            start.setDate(1);
        } else {
            start.setMonth(0, 1);
        }

        navigateWithFilters(toDateInput(start), endStr, cashierId);
    }

    function openReceipt(row: ReportRow) {
        setSelectedReceipt(row);
        setReceiptOpen(true);
    }

    function openVoidDialog(row: ReportRow) {
        voidForm.reset();
        voidForm.clearErrors();
        setVoidTarget(row);
    }

    function submitVoid(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!voidTarget) {
            return;
        }

        voidForm.post(`/admin/transaksi/${voidTarget.id}/batal`, {
            preserveScroll: true,
            onSuccess: () => {
                setVoidTarget(null);
                voidForm.reset();
            },
        });
    }

    return (
        <div className="space-y-6">
            <Head title="Laporan Penjualan" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-heading text-[24px] font-semibold text-foreground">
                        Laporan Penjualan
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Filter rentang tanggal dan kasir, tinjau grafik &amp;
                        rincian, atau batalkan transaksi.
                    </p>
                </div>

                <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
                    <a
                        href={exportUrls.excel}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[10px] border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-accent-soft sm:flex-none"
                    >
                        <FileSpreadsheet className="size-4 text-success-text" />
                        Ekspor Excel
                    </a>
                    <a
                        href={exportUrls.pdf}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[10px] bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:flex-none"
                    >
                        <FileDown className="size-4" />
                        Ekspor PDF
                    </a>
                </div>
            </div>

            {flash?.success && (
                <div className="rounded-[10px] bg-success-soft px-4 py-3 text-sm font-medium text-success-text">
                    {flash.success}
                </div>
            )}

            <Card className="rounded-[16px] border-border bg-card shadow-none">
                <CardContent className="space-y-4 p-5">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="mr-1 text-xs font-medium text-muted-foreground">
                            Periode Cepat:
                        </span>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => applyQuickRange('day')}
                            className="min-h-[38px] rounded-full border-border bg-accent-soft/60 px-4 text-xs font-semibold text-primary hover:bg-accent-soft"
                        >
                            1 Hari
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => applyQuickRange('week')}
                            className="min-h-[38px] rounded-full border-border bg-accent-soft/60 px-4 text-xs font-semibold text-primary hover:bg-accent-soft"
                        >
                            1 Minggu
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => applyQuickRange('month')}
                            className="min-h-[38px] rounded-full border-border bg-accent-soft/60 px-4 text-xs font-semibold text-primary hover:bg-accent-soft"
                        >
                            1 Bulan
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => applyQuickRange('year')}
                            className="min-h-[38px] rounded-full border-border bg-accent-soft/60 px-4 text-xs font-semibold text-primary hover:bg-accent-soft"
                        >
                            1 Tahun
                        </Button>
                    </div>

                    <form
                        onSubmit={applyFilter}
                        className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
                    >
                        <div className="space-y-1.5">
                            <Label htmlFor="start-date">Tanggal Mulai</Label>
                            <Input
                                id="start-date"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="min-h-[44px] rounded-[10px]"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="end-date">Tanggal Akhir</Label>
                            <Input
                                id="end-date"
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="min-h-[44px] rounded-[10px]"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="filter-cashier">Kasir</Label>
                            <Select
                                value={cashierId}
                                onValueChange={setCashierId}
                            >
                                <SelectTrigger
                                    id="filter-cashier"
                                    className="min-h-[44px] w-full rounded-[10px]"
                                >
                                    <SelectValue placeholder="Semua Kasir" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Kasir
                                    </SelectItem>
                                    {cashiers.map((cashier) => (
                                        <SelectItem
                                            key={cashier.id}
                                            value={String(cashier.id)}
                                        >
                                            {cashier.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <Button
                            type="submit"
                            className="min-h-[44px] rounded-[10px] bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90"
                        >
                            <Filter className="mr-2 size-4" />
                            Terapkan Filter
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardContent className="flex items-start justify-between p-6">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">
                                Total Pendapatan
                            </p>
                            <p className="mt-2 font-heading text-[28px] font-semibold text-foreground">
                                {formatRupiah(summary.total_revenue)}
                            </p>
                        </div>
                        <div className="flex size-10 items-center justify-center rounded-[10px] bg-accent-soft text-primary">
                            <Banknote className="size-5" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardContent className="flex items-start justify-between p-6">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">
                                Jumlah Transaksi
                            </p>
                            <p className="mt-2 font-heading text-[28px] font-semibold text-foreground">
                                {summary.transaction_count}
                            </p>
                        </div>
                        <div className="flex size-10 items-center justify-center rounded-[10px] bg-accent-soft text-primary">
                            <Receipt className="size-5" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardContent className="flex items-start justify-between p-6">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">
                                Rata-rata Transaksi
                            </p>
                            <p className="mt-2 font-heading text-[28px] font-semibold text-foreground">
                                {formatRupiah(summary.average_transaction)}
                            </p>
                        </div>
                        <div className="flex size-10 items-center justify-center rounded-[10px] bg-accent-soft text-primary">
                            <Calculator className="size-5" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Rincian Pendapatan per Metode Pembayaran */}
            <Card className="rounded-[16px] border-border bg-card shadow-none">
                <CardHeader className="pb-3">
                    <CardTitle className="font-heading text-base font-semibold">
                        Pendapatan per Metode Pembayaran
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                        Ringkasan nominal dari transaksi selesai sesuai periode
                        filter ({filters.start_date} s.d. {filters.end_date}).
                    </p>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {paymentSummary.map((item) => (
                        <div
                            key={item.method}
                            className="space-y-3 rounded-[12px] border border-border bg-accent-soft/35 p-4"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex size-9 items-center justify-center rounded-[10px] bg-card text-primary shadow-2xs">
                                        {item.method === 'tunai' && (
                                            <Banknote className="size-4" />
                                        )}
                                        {item.method === 'qris' && (
                                            <QrCode className="size-4" />
                                        )}
                                        {item.method === 'transfer' && (
                                            <CreditCard className="size-4" />
                                        )}
                                    </div>
                                    <span className="font-heading text-sm font-semibold text-foreground">
                                        {item.label}
                                    </span>
                                </div>
                                <Badge className="rounded-full bg-card font-semibold text-primary hover:bg-card">
                                    {item.percentage}%
                                </Badge>
                            </div>

                            <div>
                                <p className="font-heading text-[22px] font-semibold text-foreground">
                                    {formatRupiah(item.revenue)}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {item.transaction_count} transaksi
                                </p>
                            </div>

                            <div className="h-2 w-full overflow-hidden rounded-full bg-card">
                                <div
                                    className="h-full rounded-full bg-primary transition-all"
                                    style={{
                                        width: `${item.revenue > 0 ? Math.max(item.percentage, 4) : 0}%`,
                                    }}
                                />
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card className="rounded-[16px] border-border bg-card shadow-none">
                <CardHeader className="pb-2">
                    <CardTitle className="font-heading text-base font-semibold">
                        Grafik Pendapatan{' '}
                        {chartGroupedByMonth ? 'per Bulan' : 'per Hari'}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                        Hanya menghitung transaksi selesai pada filter yang
                        aktif.
                    </p>
                </CardHeader>
                <CardContent className="pt-2">
                    <div className="h-[260px] w-full sm:h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={chartData}
                                margin={{
                                    top: 12,
                                    right: 12,
                                    left: 8,
                                    bottom: 8,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                    stroke="#EADDD5"
                                />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fill: '#6F625A', fontSize: 12 }}
                                    axisLine={{ stroke: '#EADDD5' }}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fill: '#6F625A', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={(value: number) =>
                                        value >= 1000000
                                            ? `${(value / 1000000).toFixed(1)}jt`
                                            : value >= 1000
                                              ? `${Math.round(value / 1000)}rb`
                                              : String(value)
                                    }
                                />
                                <Tooltip
                                    labelFormatter={(_, payload) => {
                                        const point = payload?.[0]
                                            ?.payload as ChartPoint | undefined;
                                        return point?.full_label ?? '';
                                    }}
                                    formatter={(value) => [
                                        formatRupiah(Number(value ?? 0)),
                                        'Pendapatan',
                                    ]}
                                    contentStyle={{
                                        borderRadius: '10px',
                                        borderColor: '#EADDD5',
                                        backgroundColor: '#FFFFFF',
                                    }}
                                />
                                <Bar
                                    dataKey="revenue"
                                    fill="#4A2511"
                                    radius={[6, 6, 0, 0]}
                                    background={{
                                        fill: '#FFF0E6',
                                        radius: 6,
                                    }}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            <Card className="overflow-hidden rounded-[16px] border-border bg-card shadow-none">
                <Table>
                    <TableHeader>
                        <TableRow className="border-border hover:bg-accent-soft">
                            <TableHead>No. Transaksi</TableHead>
                            <TableHead>Waktu</TableHead>
                            <TableHead>Kasir</TableHead>
                            <TableHead>Item</TableHead>
                            <TableHead>Metode</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead className="text-center">
                                Status
                            </TableHead>
                            <TableHead className="text-right">Aksi</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {transactions.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="py-12 text-center text-muted-foreground"
                                >
                                    Tidak ada transaksi pada filter yang
                                    dipilih.
                                </TableCell>
                            </TableRow>
                        ) : (
                            transactions.map((row) => (
                                <TableRow
                                    key={row.id}
                                    className={cn(
                                        row.status === 'dibatalkan' &&
                                            'opacity-70',
                                    )}
                                >
                                    <TableCell className="font-heading font-semibold whitespace-nowrap">
                                        {row.invoice_no}
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap text-muted-foreground">
                                        {row.created_at_formatted}
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap">
                                        {row.cashier_name}
                                    </TableCell>
                                    <TableCell className="max-w-[260px]">
                                        <p className="truncate text-sm">
                                            {row.item_summary}
                                        </p>
                                        {row.void_reason && (
                                            <p className="mt-0.5 text-xs text-danger">
                                                Batal: {row.void_reason}
                                            </p>
                                        )}
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap">
                                        {row.payment_method_label}
                                    </TableCell>
                                    <TableCell className="text-right font-semibold whitespace-nowrap">
                                        {formatRupiah(row.total)}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <Badge
                                            className={cn(
                                                'rounded-full font-medium',
                                                row.status === 'selesai'
                                                    ? 'bg-success-soft text-success-text hover:bg-success-soft'
                                                    : 'bg-danger-soft text-danger hover:bg-danger-soft',
                                            )}
                                        >
                                            {row.status_label}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-1.5">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => openReceipt(row)}
                                                className="min-h-[38px] rounded-[10px] border-border"
                                            >
                                                <ReceiptText className="mr-1.5 size-3.5" />
                                                Struk
                                            </Button>
                                            {row.status === 'selesai' && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        openVoidDialog(row)
                                                    }
                                                    className="min-h-[38px] rounded-[10px] border-danger/30 text-danger hover:bg-danger-soft hover:text-danger"
                                                >
                                                    <Ban className="mr-1.5 size-3.5" />
                                                    Batalkan
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </Card>

            <Dialog
                open={voidTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setVoidTarget(null);
                    }
                }}
            >
                <DialogContent className="max-w-[440px] rounded-[16px] border-border bg-card">
                    <DialogHeader>
                        <DialogTitle className="font-heading text-lg font-semibold">
                            Batalkan Transaksi {voidTarget?.invoice_no}
                        </DialogTitle>
                        <p className="text-xs text-muted-foreground">
                            Transaksi yang dibatalkan tidak akan dihitung dalam
                            pendapatan.
                        </p>
                    </DialogHeader>

                    <form onSubmit={submitVoid} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="void-reason">
                                Alasan Pembatalan (Wajib)
                            </Label>
                            <textarea
                                id="void-reason"
                                rows={3}
                                value={voidForm.data.reason}
                                onChange={(e) =>
                                    voidForm.setData('reason', e.target.value)
                                }
                                placeholder="Contoh: Salah input menu atau pelanggan membatalkan pesanan"
                                className="w-full rounded-[10px] border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                            />
                            <InputError message={voidForm.errors.reason} />
                        </div>

                        <DialogFooter className="gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setVoidTarget(null)}
                                className="min-h-[44px] rounded-[10px] border-border"
                            >
                                Tutup
                            </Button>
                            <Button
                                type="submit"
                                disabled={voidForm.processing}
                                className="min-h-[44px] rounded-[10px] bg-danger font-semibold text-white hover:bg-danger/90"
                            >
                                {voidForm.processing && (
                                    <Spinner className="mr-2" />
                                )}
                                Konfirmasi Batalkan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
            <ReceiptDialog
                receipt={selectedReceipt}
                open={receiptOpen}
                onOpenChange={setReceiptOpen}
                primaryCloseLabel="Tutup"
            />
        </div>
    );
}

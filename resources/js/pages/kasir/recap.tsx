import { Head, router } from '@inertiajs/react';
import {
    Banknote,
    CalendarDays,
    CreditCard,
    QrCode,
    Receipt,
    ShoppingBag,
} from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';

type ChartPoint = {
    label: string;
    date?: string;
    revenue: number;
};

type DailyProductItem = {
    product_name: string;
    qty_sold: number;
    revenue: number;
};

type DailyProductsRow = {
    date: string;
    date_label: string;
    total_qty: number;
    total_revenue: number;
    products: DailyProductItem[];
};

type PaymentSummaryItem = {
    method: 'tunai' | 'qris' | 'transfer';
    label: string;
    revenue: number;
    transaction_count: number;
    percentage: number;
};

type Props = {
    period: 'harian' | 'mingguan' | 'bulanan';
    periodLabel: string;
    summary: {
        total_revenue: number;
        transaction_count: number;
        items_sold: number;
    };
    chartData: ChartPoint[];
    paymentSummary: PaymentSummaryItem[];
    dailyProducts: DailyProductsRow[];
};

export default function KasirRecap({
    period,
    periodLabel,
    summary,
    chartData,
    paymentSummary,
    dailyProducts,
}: Props) {
    function switchPeriod(nextPeriod: 'harian' | 'mingguan' | 'bulanan') {
        if (nextPeriod === period) {
            return;
        }

        router.get(
            '/kasir/rekap',
            { period: nextPeriod },
            { preserveState: true, preserveScroll: true },
        );
    }

    return (
        <div className="space-y-6">
            <Head title="Rekap Penjualan" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-heading text-[24px] font-semibold text-foreground">
                        Rekap Penjualan
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Periode: {periodLabel} (hanya transaksi selesai)
                    </p>
                </div>

                <div className="inline-flex flex-wrap rounded-[12px] border border-border bg-card p-1">
                    {(
                        [
                            { value: 'harian', label: 'Harian' },
                            { value: 'mingguan', label: 'Mingguan' },
                            { value: 'bulanan', label: 'Bulanan' },
                        ] as const
                    ).map((item) => (
                        <button
                            key={item.value}
                            type="button"
                            onClick={() => switchPeriod(item.value)}
                            className={cn(
                                'min-h-[40px] cursor-pointer rounded-[10px] px-4 text-sm font-medium transition-colors sm:px-5',
                                period === item.value
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>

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
                                Item Terjual
                            </p>
                            <p className="mt-2 font-heading text-[28px] font-semibold text-foreground">
                                {summary.items_sold}
                            </p>
                        </div>
                        <div className="flex size-10 items-center justify-center rounded-[10px] bg-accent-soft text-primary">
                            <ShoppingBag className="size-5" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Pendapatan per Metode Pembayaran */}
            <Card className="rounded-[16px] border-border bg-card shadow-none">
                <CardHeader className="pb-3">
                    <CardTitle className="font-heading text-base font-semibold">
                        Pendapatan per Metode Pembayaran
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                        Ringkasan nominal Anda per metode bayar pada periode{' '}
                        {periodLabel}.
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
                        {period === 'harian' ? 'per Jam' : 'per Hari'}
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                    <div className="h-[260px] w-full sm:h-[340px]">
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
                                        value >= 1000
                                            ? `${Math.round(value / 1000)}rb`
                                            : String(value)
                                    }
                                />
                                <Tooltip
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

            <Card className="rounded-[16px] border-border bg-card shadow-none">
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 font-heading text-base font-semibold">
                        <CalendarDays className="size-4 text-primary" />
                        Produk Terjual per Hari
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                        Rincian menu yang berhasil Anda jual pada periode ini.
                    </p>
                </CardHeader>
                <CardContent className="space-y-4">
                    {dailyProducts.length === 0 ? (
                        <div className="rounded-[12px] border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
                            Belum ada produk terjual pada periode ini.
                        </div>
                    ) : (
                        dailyProducts.map((day) => (
                            <div
                                key={day.date}
                                className="overflow-hidden rounded-[12px] border border-border"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 bg-accent-soft px-4 py-3">
                                    <span className="font-heading text-sm font-semibold text-foreground">
                                        {day.date_label}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <Badge className="rounded-full bg-card font-semibold text-primary hover:bg-card">
                                            {day.total_qty} item terjual
                                        </Badge>
                                        <Badge className="rounded-full bg-success-soft font-semibold text-success-text hover:bg-success-soft">
                                            {formatRupiah(day.total_revenue)}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="divide-y divide-border bg-card">
                                    {day.products.map((product) => (
                                        <div
                                            key={product.product_name}
                                            className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                                        >
                                            <span className="font-medium text-foreground">
                                                {product.product_name}
                                            </span>
                                            <div className="flex items-center gap-4 whitespace-nowrap">
                                                <span className="text-xs text-muted-foreground">
                                                    {product.qty_sold} pcs
                                                </span>
                                                <span className="w-24 text-right font-semibold text-foreground">
                                                    {formatRupiah(
                                                        product.revenue,
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

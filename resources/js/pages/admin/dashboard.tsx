import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Banknote,
    CalendarDays,
    CalendarRange,
    FileDown,
    FileSpreadsheet,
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatRupiah } from '@/lib/format';

type DayPoint = {
    date: string;
    label: string;
    full_label: string;
    revenue: number;
};

type CashierRevenue = {
    cashier_name: string;
    revenue: number;
    transaction_count: number;
    percentage: number;
};

type TopProduct = {
    product_name: string;
    qty_sold: number;
    revenue: number;
};

type Props = {
    periodLabel: string;
    summary: {
        revenue_today: number;
        revenue_week: number;
        revenue_month: number;
    };
    chart7Days: DayPoint[];
    revenueByCashier: CashierRevenue[];
    topProducts: TopProduct[];
    exportUrls: {
        pdf: string;
        excel: string;
    };
};

export default function AdminDashboard({
    periodLabel,
    summary,
    chart7Days,
    revenueByCashier,
    topProducts,
    exportUrls,
}: Props) {
    return (
        <div className="space-y-6">
            <Head title="Dashboard Admin" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-heading text-[24px] font-semibold text-foreground">
                        Dashboard Admin
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Ringkasan penjualan Titimangsa Coffee periode{' '}
                        {periodLabel}.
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardContent className="flex items-start justify-between p-6">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">
                                Pendapatan Hari Ini
                            </p>
                            <p className="mt-2 font-heading text-[28px] font-semibold text-foreground">
                                {formatRupiah(summary.revenue_today)}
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
                                Pendapatan Minggu Ini
                            </p>
                            <p className="mt-2 font-heading text-[28px] font-semibold text-foreground">
                                {formatRupiah(summary.revenue_week)}
                            </p>
                        </div>
                        <div className="flex size-10 items-center justify-center rounded-[10px] bg-accent-soft text-primary">
                            <CalendarDays className="size-5" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardContent className="flex items-start justify-between p-6">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">
                                Pendapatan Bulan Ini
                            </p>
                            <p className="mt-2 font-heading text-[28px] font-semibold text-foreground">
                                {formatRupiah(summary.revenue_month)}
                            </p>
                        </div>
                        <div className="flex size-10 items-center justify-center rounded-[10px] bg-accent-soft text-primary">
                            <CalendarRange className="size-5" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardHeader className="pb-2">
                        <CardTitle className="font-heading text-base font-semibold">
                            Grafik Pendapatan 7 Hari Terakhir
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="h-[240px] w-full sm:h-[290px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={chart7Days}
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
                                        labelFormatter={(_, payload) => {
                                            const point = payload?.[0]
                                                ?.payload as
                                                | DayPoint
                                                | undefined;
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

                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardHeader className="pb-2">
                        <CardTitle className="font-heading text-base font-semibold">
                            Pendapatan per Kasir
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                            Periode {periodLabel}
                        </p>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-2">
                        {revenueByCashier.length === 0 ? (
                            <p className="py-10 text-center text-sm text-muted-foreground">
                                Belum ada transaksi selesai bulan ini.
                            </p>
                        ) : (
                            revenueByCashier.map((cashier) => (
                                <div
                                    key={cashier.cashier_name}
                                    className="space-y-1.5"
                                >
                                    <div className="flex items-center justify-between gap-2 text-sm">
                                        <span className="font-medium text-foreground">
                                            {cashier.cashier_name}
                                        </span>
                                        <span className="font-semibold text-foreground">
                                            {formatRupiah(cashier.revenue)}
                                        </span>
                                    </div>
                                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-accent-soft">
                                        <div
                                            className="h-full rounded-full bg-primary transition-all"
                                            style={{
                                                width: `${Math.max(cashier.percentage, 4)}%`,
                                            }}
                                        />
                                    </div>
                                    <p className="text-[11px] text-muted-foreground">
                                        {cashier.transaction_count} transaksi (
                                        {cashier.percentage}%)
                                    </p>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>

            <Card className="rounded-[16px] border-border bg-card shadow-none">
                <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 pb-2">
                    <div>
                        <CardTitle className="font-heading text-base font-semibold">
                            Produk Terlaris
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                            5 menu dengan penjualan tertinggi bulan ini
                        </p>
                    </div>
                    <Link
                        href="/admin/analisis-produk"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] bg-accent-soft px-3 text-xs font-semibold text-primary transition-colors hover:bg-accent-soft/80"
                    >
                        Lihat Analisis Lengkap
                        <ArrowRight className="size-3.5" />
                    </Link>
                </CardHeader>
                <CardContent className="pt-2">
                    {topProducts.length === 0 ? (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                            Belum ada penjualan produk bulan ini.
                        </p>
                    ) : (
                        <div className="divide-y divide-border">
                            {topProducts.map((item, idx) => (
                                <div
                                    key={item.product_name}
                                    className="flex items-center justify-between gap-3 py-3"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft font-heading text-xs font-semibold text-primary">
                                            {idx + 1}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate font-medium text-foreground">
                                                {item.product_name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {item.qty_sold} terjual
                                            </p>
                                        </div>
                                    </div>
                                    <span className="shrink-0 font-semibold text-foreground">
                                        {formatRupiah(item.revenue)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

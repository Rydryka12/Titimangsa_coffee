import { Head, router } from '@inertiajs/react';
import {
    AlertTriangle,
    Award,
    Banknote,
    CalendarDays,
    Filter,
    Lightbulb,
    PackageX,
    ShoppingBag,
    Sparkles,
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

type ProductRankRow = {
    product_id: number;
    name: string;
    category_name: string;
    qty_sold: number;
    revenue: number;
    is_active: boolean;
    share_percentage: number;
    bar_percentage: number;
};

type DailyProductItem = {
    product_name: string;
    qty_sold: number;
    revenue: number;
};

type DailyRecapRow = {
    date: string;
    date_label: string;
    short_label: string;
    total_qty: number;
    total_revenue: number;
    products: DailyProductItem[];
};

type DailyChartPoint = {
    label: string;
    date_label: string;
    total_qty: number;
    total_revenue: number;
};

type RecommendationHighlight = {
    type: 'top' | 'warning' | 'idea' | 'info';
    title: string;
    message: string;
};

type Props = {
    filters: {
        start_date: string;
        end_date: string;
    };
    summary: {
        total_items_sold: number;
        total_revenue: number;
        top_product_name: string;
        top_product_qty: number;
        unsold_product_count: number;
    };
    recommendations: {
        period_label: string;
        highlights: RecommendationHighlight[];
    };
    productRanking: ProductRankRow[];
    dailyRecap: DailyRecapRow[];
    dailyChart: DailyChartPoint[];
};

function toDateInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export default function ProductAnalysisIndex({
    filters,
    summary,
    recommendations,
    productRanking,
    dailyRecap,
    dailyChart,
}: Props) {
    const [startDate, setStartDate] = useState(filters.start_date);
    const [endDate, setEndDate] = useState(filters.end_date);

    function navigateWithDates(nextStart: string, nextEnd: string) {
        setStartDate(nextStart);
        setEndDate(nextEnd);

        router.get(
            '/admin/analisis-produk',
            {
                start_date: nextStart,
                end_date: nextEnd,
            },
            { preserveState: true, preserveScroll: true },
        );
    }

    function applyFilter(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        navigateWithDates(startDate, endDate);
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

        navigateWithDates(toDateInput(start), endStr);
    }

    return (
        <div className="space-y-6">
            <Head title="Analisis Produk" />

            <div>
                <h1 className="font-heading text-[24px] font-semibold text-foreground">
                    Analisis Produk
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Peringkat penjualan produk dari terbanyak hingga paling
                    sedikit serta rekapitulasi terjual per hari.
                </p>
            </div>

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
                        className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]"
                    >
                        <div className="space-y-1.5">
                            <Label htmlFor="analysis-start-date">
                                Tanggal Mulai
                            </Label>
                            <Input
                                id="analysis-start-date"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="min-h-[44px] rounded-[10px]"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="analysis-end-date">
                                Tanggal Akhir
                            </Label>
                            <Input
                                id="analysis-end-date"
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="min-h-[44px] rounded-[10px]"
                            />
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardContent className="flex items-start justify-between p-5">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">
                                Total Item Terjual
                            </p>
                            <p className="mt-2 font-heading text-[26px] font-semibold text-foreground">
                                {summary.total_items_sold}
                            </p>
                        </div>
                        <div className="flex size-10 items-center justify-center rounded-[10px] bg-accent-soft text-primary">
                            <ShoppingBag className="size-5" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardContent className="flex items-start justify-between p-5">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">
                                Pendapatan Produk
                            </p>
                            <p className="mt-2 font-heading text-[26px] font-semibold text-foreground">
                                {formatRupiah(summary.total_revenue)}
                            </p>
                        </div>
                        <div className="flex size-10 items-center justify-center rounded-[10px] bg-accent-soft text-primary">
                            <Banknote className="size-5" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardContent className="flex items-start justify-between gap-2 p-5">
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-muted-foreground">
                                Produk Terlaris
                            </p>
                            <p className="mt-2 truncate font-heading text-lg font-semibold text-foreground">
                                {summary.top_product_name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {summary.top_product_qty} terjual
                            </p>
                        </div>
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-success-soft text-success-text">
                            <Award className="size-5" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardContent className="flex items-start justify-between p-5">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">
                                Menu Belum Terjual
                            </p>
                            <p className="mt-2 font-heading text-[26px] font-semibold text-foreground">
                                {summary.unsold_product_count}
                            </p>
                        </div>
                        <div className="flex size-10 items-center justify-center rounded-[10px] bg-warning-soft text-warning-text">
                            <PackageX className="size-5" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Rekomendasi & Saran Analisis Otomatis */}
            <Card className="rounded-[16px] border-primary/20 bg-card shadow-none">
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 font-heading text-base font-semibold text-primary">
                        <Sparkles className="size-4" />
                        Ringkasan &amp; Rekomendasi Analisis
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                        Saran otomatis berdasarkan data penjualan periode{' '}
                        <span className="font-medium text-foreground">
                            {recommendations.period_label}
                        </span>
                        .
                    </p>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                    {recommendations.highlights.map((item, idx) => {
                        const isTop = item.type === 'top';
                        const isWarning = item.type === 'warning';
                        const isIdea = item.type === 'idea';

                        return (
                            <div
                                key={`${item.type}-${idx}`}
                                className={cn(
                                    'rounded-[12px] border p-4 text-sm leading-relaxed',
                                    isTop &&
                                        'border-success-text/20 bg-success-soft/35',
                                    isWarning &&
                                        'border-warning-text/20 bg-warning-soft/35',
                                    isIdea &&
                                        'border-primary/15 bg-accent-soft/70',
                                    item.type === 'info' &&
                                        'border-border bg-accent-soft/50 lg:col-span-3',
                                )}
                            >
                                <div className="mb-1.5 flex items-center gap-2 font-heading text-sm font-semibold text-foreground">
                                    {isTop && (
                                        <Award className="size-4 text-success-text" />
                                    )}
                                    {isWarning && (
                                        <AlertTriangle className="size-4 text-warning-text" />
                                    )}
                                    {isIdea && (
                                        <Lightbulb className="size-4 text-primary" />
                                    )}
                                    {item.type === 'info' && (
                                        <Sparkles className="size-4 text-primary" />
                                    )}
                                    <span>{item.title}</span>
                                </div>
                                <p className="text-xs leading-relaxed text-foreground/85">
                                    {item.message}
                                </p>
                            </div>
                        );
                    })}
                </CardContent>
            </Card>

            {dailyChart.length > 0 && (
                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardHeader className="pb-2">
                        <CardTitle className="font-heading text-base font-semibold">
                            Grafik Jumlah Item Terjual per Hari
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="h-[240px] w-full sm:h-[280px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={dailyChart}
                                    margin={{
                                        top: 12,
                                        right: 12,
                                        left: 0,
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
                                        allowDecimals={false}
                                        tick={{ fill: '#6F625A', fontSize: 12 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        labelFormatter={(_, payload) => {
                                            const point = payload?.[0]
                                                ?.payload as
                                                | DailyChartPoint
                                                | undefined;
                                            return point?.date_label ?? '';
                                        }}
                                        formatter={(value) => [
                                            `${Number(value ?? 0)} item`,
                                            'Terjual',
                                        ]}
                                        contentStyle={{
                                            borderRadius: '10px',
                                            borderColor: '#EADDD5',
                                            backgroundColor: '#FFFFFF',
                                        }}
                                    />
                                    <Bar
                                        dataKey="total_qty"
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
            )}

            <Card className="overflow-hidden rounded-[16px] border-border bg-card shadow-none">
                <CardHeader className="pb-3">
                    <CardTitle className="font-heading text-base font-semibold">
                        Peringkat Penjualan Produk (Terbanyak ke Paling Sedikit)
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                        Menampilkan seluruh produk beserta kontribusi
                        penjualannya pada periode yang dipilih.
                    </p>
                </CardHeader>
                <Table>
                    <TableHeader>
                        <TableRow className="border-border hover:bg-accent-soft">
                            <TableHead className="w-16 text-center">
                                Rank
                            </TableHead>
                            <TableHead>Produk</TableHead>
                            <TableHead>Kategori</TableHead>
                            <TableHead className="min-w-[180px]">
                                Proporsi Terjual
                            </TableHead>
                            <TableHead className="text-right">
                                Terjual
                            </TableHead>
                            <TableHead className="text-right">
                                Pendapatan
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {productRanking.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="py-12 text-center text-muted-foreground"
                                >
                                    Belum ada data produk.
                                </TableCell>
                            </TableRow>
                        ) : (
                            productRanking.map((row, index) => (
                                <TableRow
                                    key={`${row.product_id}-${row.name}`}
                                    className={cn(
                                        row.qty_sold === 0 && 'opacity-65',
                                    )}
                                >
                                    <TableCell className="text-center">
                                        <span
                                            className={cn(
                                                'inline-flex size-7 items-center justify-center rounded-full font-heading text-xs font-semibold',
                                                index < 3 && row.qty_sold > 0
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-accent-soft text-primary',
                                            )}
                                        >
                                            {index + 1}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <p className="font-medium text-foreground">
                                            {row.name}
                                        </p>
                                        {!row.is_active && (
                                            <span className="text-[11px] text-danger">
                                                Nonaktif
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Badge className="rounded-full bg-accent-soft font-medium text-primary hover:bg-accent-soft">
                                            {row.category_name}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2.5">
                                            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-accent-soft">
                                                <div
                                                    className="h-full rounded-full bg-primary transition-all"
                                                    style={{
                                                        width: `${row.qty_sold > 0 ? Math.max(row.bar_percentage, 4) : 0}%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="w-9 text-right text-xs text-muted-foreground">
                                                {row.share_percentage}%
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right font-semibold whitespace-nowrap">
                                        {row.qty_sold} pcs
                                    </TableCell>
                                    <TableCell className="text-right font-semibold whitespace-nowrap">
                                        {formatRupiah(row.revenue)}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </Card>

            <Card className="rounded-[16px] border-border bg-card shadow-none">
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 font-heading text-base font-semibold">
                        <CalendarDays className="size-4 text-primary" />
                        Rekapitulasi Produk Terjual per Hari
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                        Rincian produk yang terjual di setiap tanggal pada
                        periode terpilih (hanya transaksi selesai).
                    </p>
                </CardHeader>
                <CardContent className="space-y-4">
                    {dailyRecap.length === 0 ? (
                        <div className="rounded-[12px] border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
                            Belum ada transaksi selesai pada rentang tanggal
                            ini.
                        </div>
                    ) : (
                        dailyRecap.map((day) => (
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

import { Head, Link } from '@inertiajs/react';
import { ReceiptText } from 'lucide-react';
import { useState } from 'react';
import { ReceiptDialog } from '@/components/receipt-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatDateTime, formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ReceiptData } from '@/types/pos';

type HistoryRow = ReceiptData & {
    item_summary: string;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Props = {
    transactions: {
        data: HistoryRow[];
        links: PaginationLink[];
        total: number;
    };
};

export default function KasirHistory({ transactions }: Props) {
    const [selectedReceipt, setSelectedReceipt] = useState<ReceiptData | null>(
        null,
    );
    const [receiptOpen, setReceiptOpen] = useState(false);

    function openReceipt(row: HistoryRow) {
        setSelectedReceipt(row);
        setReceiptOpen(true);
    }

    return (
        <div className="space-y-6">
            <Head title="Riwayat Transaksi" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-heading text-[24px] font-semibold text-foreground">
                        Riwayat Transaksi
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Daftar transaksi yang Anda catat beserta status dan
                        struknya.
                    </p>
                </div>

                <Badge className="rounded-full bg-accent-soft px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-accent-soft">
                    {transactions.total} transaksi
                </Badge>
            </div>

            <Card className="overflow-hidden rounded-[16px] border-border bg-card shadow-none">
                <Table>
                    <TableHeader>
                        <TableRow className="border-border hover:bg-accent-soft">
                            <TableHead>Nomor</TableHead>
                            <TableHead>Waktu</TableHead>
                            <TableHead>Item</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead>Metode</TableHead>
                            <TableHead className="text-center">
                                Status
                            </TableHead>
                            <TableHead className="text-right">Aksi</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {transactions.data.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    className="py-12 text-center text-muted-foreground"
                                >
                                    Belum ada transaksi yang tercatat.
                                </TableCell>
                            </TableRow>
                        ) : (
                            transactions.data.map((row) => (
                                <TableRow key={row.id}>
                                    <TableCell className="font-heading font-semibold whitespace-nowrap">
                                        {row.invoice_no}
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap text-muted-foreground">
                                        {formatDateTime(row.created_at)}
                                    </TableCell>
                                    <TableCell className="max-w-[300px] truncate text-sm">
                                        {row.item_summary}
                                    </TableCell>
                                    <TableCell className="text-right font-semibold whitespace-nowrap">
                                        {formatRupiah(row.total)}
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap">
                                        {row.payment_method_label}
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
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => openReceipt(row)}
                                            className="min-h-[40px] rounded-[10px] border-border"
                                        >
                                            <ReceiptText className="mr-1.5 size-4" />
                                            Lihat Struk
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </Card>

            {transactions.links.length > 3 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {transactions.links.map((link, index) => {
                        const label = link.label
                            .replace('&laquo;', '«')
                            .replace('&raquo;', '»');

                        if (!link.url) {
                            return (
                                <span
                                    key={`${label}-${index}`}
                                    className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[10px] border border-border px-3 text-xs text-muted-foreground opacity-50"
                                >
                                    {label}
                                </span>
                            );
                        }

                        return (
                            <Link
                                key={`${label}-${index}`}
                                href={link.url}
                                preserveScroll
                                className={cn(
                                    'inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[10px] px-3 text-xs font-medium transition-colors',
                                    link.active
                                        ? 'bg-primary text-primary-foreground'
                                        : 'border border-border bg-card text-foreground hover:bg-accent-soft',
                                )}
                            >
                                {label}
                            </Link>
                        );
                    })}
                </div>
            )}

            <ReceiptDialog
                receipt={selectedReceipt}
                open={receiptOpen}
                onOpenChange={setReceiptOpen}
                primaryCloseLabel="Tutup"
            />
        </div>
    );
}

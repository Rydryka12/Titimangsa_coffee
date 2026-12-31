import { Printer } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { formatDateTime, formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ReceiptData } from '@/types/pos';

type ReceiptDialogProps = {
    receipt: ReceiptData | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    primaryCloseLabel?: string;
};

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function printReceipt(receipt: ReceiptData) {
    const itemsHtml = receipt.items
        .map(
            (item) => `
            <div class="item-row">
                <div class="item-left">
                    <div class="item-name">${escapeHtml(item.product_name)}</div>
                    <div class="item-meta">${item.qty} &times; ${escapeHtml(formatRupiah(item.sell_price))}</div>
                </div>
                <div class="item-price">${escapeHtml(formatRupiah(item.subtotal))}</div>
            </div>`,
        )
        .join('');

    const cashRows =
        receipt.payment_method === 'tunai'
            ? `
            <div class="row">
                <span class="muted">Uang Diterima</span>
                <span>${escapeHtml(formatRupiah(receipt.cash_received ?? 0))}</span>
            </div>
            <div class="row bold">
                <span>Kembalian</span>
                <span>${escapeHtml(formatRupiah(receipt.change_amount ?? 0))}</span>
            </div>`
            : '';

    const statusBadge =
        receipt.status === 'dibatalkan'
            ? `<div class="void-badge">DIBATALKAN</div>`
            : '';

    const voidReasonHtml = receipt.void_reason
        ? `<div class="void-reason"><strong>Alasan Batal:</strong> ${escapeHtml(receipt.void_reason)}</div>`
        : '';

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>Struk ${escapeHtml(receipt.invoice_no)}</title>
<style>
    @page {
        margin: 4mm;
    }
    * {
        box-sizing: border-box;
    }
    body {
        margin: 0;
        padding: 0;
        background: #fff;
        color: #000;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
        font-size: 12px;
        line-height: 1.4;
    }
    .receipt {
        width: 72mm;
        max-width: 100%;
        margin: 0 auto;
        padding: 4px 2px;
    }
    .center {
        text-align: center;
    }
    .title {
        font-size: 16px;
        font-weight: 700;
        margin: 0;
    }
    .subtitle {
        font-size: 11px;
        color: #555;
        margin: 2px 0 0;
    }
    .void-badge {
        display: inline-block;
        margin-top: 6px;
        padding: 2px 8px;
        border: 1px solid #b42318;
        color: #b42318;
        font-size: 10px;
        font-weight: 700;
        border-radius: 99px;
    }
    .divider {
        border: 0;
        border-top: 1px dashed #999;
        margin: 10px 0;
    }
    .divider-solid {
        border: 0;
        border-top: 1px solid #ccc;
        margin: 10px 0;
    }
    .row {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        margin: 3px 0;
        font-size: 11px;
    }
    .row.total {
        font-size: 14px;
        font-weight: 700;
        margin: 5px 0;
    }
    .row.bold {
        font-weight: 700;
    }
    .muted {
        color: #555;
    }
    .item-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 8px;
        margin: 6px 0;
        font-size: 11px;
        break-inside: avoid;
    }
    .item-left {
        flex: 1;
        min-width: 0;
    }
    .item-name {
        font-weight: 600;
        word-break: break-word;
    }
    .item-meta {
        color: #555;
        font-size: 10px;
    }
    .item-price {
        font-weight: 600;
        white-space: nowrap;
    }
    .void-reason {
        margin-top: 8px;
        padding: 6px 8px;
        border: 1px solid #b42318;
        color: #b42318;
        font-size: 10px;
        border-radius: 4px;
    }
    .footer {
        margin-top: 12px;
        text-align: center;
        font-size: 10px;
        color: #555;
    }
</style>
</head>
<body>
    <div class="receipt">
        <div class="center">
            <p class="title">Titimangsa Coffee</p>
            <p class="subtitle">Struk Pembayaran</p>
            ${statusBadge}
        </div>
        <hr class="divider-solid" />
        <div class="row"><span class="muted">No. Transaksi</span><strong>${escapeHtml(receipt.invoice_no)}</strong></div>
        <div class="row"><span class="muted">Waktu</span><span>${escapeHtml(formatDateTime(receipt.created_at))}</span></div>
        <div class="row"><span class="muted">Kasir</span><span>${escapeHtml(receipt.cashier_name)}</span></div>
        <div class="row"><span class="muted">Jenis</span><span>${escapeHtml(receipt.order_type_label)}</span></div>
        <hr class="divider" />
        ${itemsHtml}
        <hr class="divider" />
        <div class="row total"><span>Total</span><span>${escapeHtml(formatRupiah(receipt.total))}</span></div>
        <div class="row"><span class="muted">Metode Bayar</span><span>${escapeHtml(receipt.payment_method_label)}</span></div>
        ${cashRows}
        ${voidReasonHtml}
        <p class="footer">Terima kasih telah berkunjung ke Titimangsa Coffee</p>
    </div>
</body>
</html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const frameDoc = iframe.contentWindow?.document;
    if (!frameDoc) {
        iframe.remove();
        window.print();
        return;
    }

    frameDoc.open();
    frameDoc.write(html);
    frameDoc.close();

    iframe.onload = () => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        window.setTimeout(() => {
            iframe.remove();
        }, 1000);
    };
}

export function ReceiptDialog({
    receipt,
    open,
    onOpenChange,
    primaryCloseLabel = 'Transaksi Baru',
}: ReceiptDialogProps) {
    if (!receipt) {
        return null;
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[90vh] max-w-[380px] flex-col overflow-hidden rounded-[16px] border-border bg-card p-0">
                <DialogHeader className="shrink-0 border-b border-border px-6 py-4">
                    <DialogTitle className="font-heading text-lg font-semibold">
                        Struk Transaksi
                    </DialogTitle>
                </DialogHeader>

                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5 font-sans text-sm text-foreground">
                    <div className="text-center">
                        <p className="font-heading text-base font-semibold">
                            Titimangsa Coffee
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Struk Pembayaran
                        </p>
                        {receipt.status === 'dibatalkan' && (
                            <Badge className="mt-2 rounded-full bg-danger-soft font-semibold text-danger hover:bg-danger-soft">
                                Dibatalkan
                            </Badge>
                        )}
                    </div>

                    <Separator />

                    <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">
                                No. Transaksi
                            </span>
                            <span className="font-semibold">
                                {receipt.invoice_no}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Waktu</span>
                            <span>{formatDateTime(receipt.created_at)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Kasir</span>
                            <span>{receipt.cashier_name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Jenis</span>
                            <span>{receipt.order_type_label}</span>
                        </div>
                    </div>

                    <Separator className="border-dashed" />

                    <div className="space-y-2 text-xs">
                        {receipt.items.map((item) => (
                            <div
                                key={item.id}
                                className="flex items-start justify-between gap-3"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium text-foreground">
                                        {item.product_name}
                                    </p>
                                    <p className="text-muted-foreground">
                                        {item.qty} ×{' '}
                                        {formatRupiah(item.sell_price)}
                                    </p>
                                </div>
                                <span className="shrink-0 font-semibold">
                                    {formatRupiah(item.subtotal)}
                                </span>
                            </div>
                        ))}
                    </div>

                    <Separator className="border-dashed" />

                    <div className="space-y-1.5 text-xs">
                        <div className="flex justify-between text-sm font-semibold">
                            <span>Total</span>
                            <span>{formatRupiah(receipt.total)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">
                                Metode Bayar
                            </span>
                            <span>{receipt.payment_method_label}</span>
                        </div>
                        {receipt.payment_method === 'tunai' && (
                            <>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Uang Diterima
                                    </span>
                                    <span>
                                        {formatRupiah(
                                            receipt.cash_received ?? 0,
                                        )}
                                    </span>
                                </div>
                                <div className="flex justify-between font-semibold">
                                    <span>Kembalian</span>
                                    <span>
                                        {formatRupiah(
                                            receipt.change_amount ?? 0,
                                        )}
                                    </span>
                                </div>
                            </>
                        )}
                    </div>

                    {receipt.void_reason && (
                        <div className="rounded-[10px] bg-danger-soft px-3 py-2 text-xs text-danger">
                            <span className="font-semibold">Alasan Batal:</span>{' '}
                            {receipt.void_reason}
                        </div>
                    )}

                    <p className="pt-2 text-center text-[11px] text-muted-foreground">
                        Terima kasih telah berkunjung ke Titimangsa Coffee
                    </p>
                </div>

                <DialogFooter className="shrink-0 flex-row gap-2 border-t border-border px-6 py-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => printReceipt(receipt)}
                        className="min-h-[44px] flex-1 rounded-[10px] border-border"
                    >
                        <Printer className="mr-2 size-4" />
                        Cetak
                    </Button>
                    <Button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        className={cn(
                            'min-h-[44px] flex-1 rounded-[10px] bg-primary font-semibold text-primary-foreground hover:bg-primary/90',
                        )}
                    >
                        {primaryCloseLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

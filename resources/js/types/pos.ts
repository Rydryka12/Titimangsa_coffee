export type ReceiptItem = {
    id: number;
    product_name: string;
    sell_price: number;
    qty: number;
    subtotal: number;
};

export type ReceiptData = {
    id: number;
    invoice_no: string;
    created_at: string;
    cashier_name: string;
    order_type: 'dine_in' | 'take_away';
    order_type_label: string;
    payment_method: 'tunai' | 'qris' | 'transfer';
    payment_method_label: string;
    total: number;
    cash_received: number | null;
    change_amount: number | null;
    status: 'selesai' | 'dibatalkan';
    status_label: string;
    void_reason?: string | null;
    items: ReceiptItem[];
};

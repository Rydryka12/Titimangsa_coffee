<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class SalesReportExport implements FromArray, ShouldAutoSize, WithHeadings, WithStyles
{
    /**
     * @param  array{
     *     filters: array{start_date: string, end_date: string, cashier_id: int|null, cashier_name: string},
     *     summary: array{total_revenue: int, transaction_count: int, average_transaction: int},
     *     rows: array<int, array<string, mixed>>
     * }  $report
     */
    public function __construct(public array $report) {}

    /**
     * @return array<int, string>
     */
    public function headings(): array
    {
        return [
            'No. Transaksi',
            'Waktu',
            'Kasir',
            'Jenis Pesanan',
            'Item',
            'Metode Bayar',
            'Status',
            'Total (Rp)',
            'Alasan Batal',
        ];
    }

    /**
     * @return array<int, array<int, mixed>>
     */
    public function array(): array
    {
        $dataRows = [];

        foreach ($this->report['rows'] as $row) {
            $dataRows[] = [
                $row['invoice_no'],
                $row['created_at_formatted'],
                $row['cashier_name'],
                $row['order_type_label'],
                $row['item_summary'],
                $row['payment_method_label'],
                $row['status_label'],
                $row['total'],
                $row['void_reason'] ?? '',
            ];
        }

        $dataRows[] = ['', '', '', '', '', '', '', '', ''];
        $dataRows[] = [
            'Ringkasan (Transaksi Selesai)',
            "Periode: {$this->report['filters']['start_date']} s.d. {$this->report['filters']['end_date']}",
            "Kasir: {$this->report['filters']['cashier_name']}",
            '',
            '',
            'Jumlah Transaksi',
            $this->report['summary']['transaction_count'],
            $this->report['summary']['total_revenue'],
            'Rata-rata: Rp'.number_format($this->report['summary']['average_transaction'], 0, ',', '.'),
        ];

        return $dataRows;
    }

    /**
     * @return array<int|string, array<string, mixed>>
     */
    public function styles(Worksheet $sheet): array
    {
        $summaryRowIndex = count($this->report['rows']) + 3;

        return [
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => [
                    'fillType' => 'solid',
                    'startColor' => ['rgb' => '4A2511'],
                ],
            ],
            $summaryRowIndex => [
                'font' => ['bold' => true, 'color' => ['rgb' => '231A14']],
                'fill' => [
                    'fillType' => 'solid',
                    'startColor' => ['rgb' => 'FFF0E6'],
                ],
            ],
        ];
    }
}

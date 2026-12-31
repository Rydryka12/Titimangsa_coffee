<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Penjualan Titimangsa Coffee</title>
    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 11px;
            color: #231A14;
            margin: 0;
            padding: 16px;
        }
        .header {
            border-bottom: 2px solid #4A2511;
            padding-bottom: 10px;
            margin-bottom: 16px;
        }
        .header h1 {
            margin: 0;
            font-size: 18px;
            color: #4A2511;
        }
        .header p {
            margin: 4px 0 0;
            color: #6F625A;
            font-size: 11px;
        }
        .summary-table {
            width: 100%;
            border-collapse: separate;
            border-spacing: 8px 0;
            margin: 0 -8px 16px;
        }
        .summary-card {
            background-color: #FFF8F4;
            border: 1px solid #EADDD5;
            padding: 10px 12px;
            width: 33.33%;
        }
        .summary-label {
            font-size: 10px;
            color: #6F625A;
            margin: 0 0 4px;
        }
        .summary-value {
            font-size: 16px;
            font-weight: bold;
            color: #231A14;
            margin: 0;
        }
        table.data {
            width: 100%;
            border-collapse: collapse;
        }
        table.data th {
            background-color: #FFF0E6;
            color: #231A14;
            border: 1px solid #EADDD5;
            padding: 7px 8px;
            text-align: left;
            font-size: 10px;
        }
        table.data td {
            border: 1px solid #EADDD5;
            padding: 6px 8px;
            vertical-align: top;
            font-size: 10px;
        }
        .text-right {
            text-align: right !important;
        }
        .status-selesai {
            color: #166534;
            font-weight: bold;
        }
        .status-dibatalkan {
            color: #B42318;
            font-weight: bold;
        }
        .footer {
            margin-top: 14px;
            font-size: 10px;
            color: #6F625A;
            text-align: right;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Titimangsa Coffee — Laporan Penjualan</h1>
        <p>
            Periode: {{ $report['filters']['start_date'] }} s.d. {{ $report['filters']['end_date'] }}
            &nbsp;|&nbsp;
            Kasir: {{ $report['filters']['cashier_name'] }}
        </p>
    </div>

    <table class="summary-table">
        <tr>
            <td class="summary-card">
                <p class="summary-label">Total Pendapatan (Selesai)</p>
                <p class="summary-value">Rp{{ number_format($report['summary']['total_revenue'], 0, ',', '.') }}</p>
            </td>
            <td class="summary-card">
                <p class="summary-label">Jumlah Transaksi (Selesai)</p>
                <p class="summary-value">{{ $report['summary']['transaction_count'] }}</p>
            </td>
            <td class="summary-card">
                <p class="summary-label">Rata-rata Transaksi</p>
                <p class="summary-value">Rp{{ number_format($report['summary']['average_transaction'], 0, ',', '.') }}</p>
            </td>
        </tr>
    </table>

    <table class="summary-table">
        <tr>
            @foreach($report['payment_summary'] as $pm)
                <td class="summary-card">
                    <p class="summary-label">{{ $pm['label'] }} ({{ $pm['transaction_count'] }} trx &bull; {{ $pm['percentage'] }}%)</p>
                    <p class="summary-value" style="font-size: 13px;">Rp{{ number_format($pm['revenue'], 0, ',', '.') }}</p>
                </td>
            @endforeach
        </tr>
    </table>

    <table class="data">
        <thead>
            <tr>
                <th>No. Transaksi</th>
                <th>Waktu</th>
                <th>Kasir</th>
                <th>Jenis</th>
                <th>Item</th>
                <th>Metode</th>
                <th>Status</th>
                <th class="text-right">Total</th>
            </tr>
        </thead>
        <tbody>
            @forelse($report['rows'] as $row)
                <tr>
                    <td>{{ $row['invoice_no'] }}</td>
                    <td>{{ $row['created_at_formatted'] }}</td>
                    <td>{{ $row['cashier_name'] }}</td>
                    <td>{{ $row['order_type_label'] }}</td>
                    <td>
                        {{ $row['item_summary'] }}
                        @if($row['void_reason'])
                            <br><span style="color: #B42318;">Alasan batal: {{ $row['void_reason'] }}</span>
                        @endif
                    </td>
                    <td>{{ $row['payment_method_label'] }}</td>
                    <td class="{{ $row['status'] === 'selesai' ? 'status-selesai' : 'status-dibatalkan' }}">
                        {{ $row['status_label'] }}
                    </td>
                    <td class="text-right">Rp{{ number_format($row['total'], 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="8" style="text-align: center; padding: 16px; color: #6F625A;">
                        Tidak ada transaksi pada filter yang dipilih.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        Dicetak pada {{ now('Asia/Jakarta')->format('d/m/Y H:i') }} WIB
    </div>
</body>
</html>

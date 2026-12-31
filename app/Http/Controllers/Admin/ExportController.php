<?php

namespace App\Http\Controllers\Admin;

use App\Exports\SalesReportExport;
use App\Http\Controllers\Controller;
use App\Queries\ReportQuery;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Response;

class ExportController extends Controller
{
    public function pdf(Request $request, ReportQuery $reportQuery): Response
    {
        $filters = ReportQuery::filtersFromRequest($request);
        $report = $reportQuery->build(
            startDate: $filters['start_date'],
            endDate: $filters['end_date'],
            cashierId: $filters['cashier_id'],
        );

        $filename = "laporan-titimangsa-{$filters['start_date']}-sd-{$filters['end_date']}.pdf";

        return Pdf::loadView('exports.sales-report-pdf', [
            'report' => $report,
        ])
            ->setPaper('a4', 'landscape')
            ->download($filename);
    }

    public function excel(Request $request, ReportQuery $reportQuery): BinaryFileResponse
    {
        $filters = ReportQuery::filtersFromRequest($request);
        $report = $reportQuery->build(
            startDate: $filters['start_date'],
            endDate: $filters['end_date'],
            cashierId: $filters['cashier_id'],
        );

        $filename = "laporan-titimangsa-{$filters['start_date']}-sd-{$filters['end_date']}.xlsx";

        return Excel::download(new SalesReportExport($report), $filename);
    }
}

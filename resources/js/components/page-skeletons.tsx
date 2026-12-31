import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

function SummaryCardsSkeleton({ count = 3 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: count }).map((_, index) => (
                <Card
                    key={index}
                    className="rounded-[16px] border-border bg-card shadow-none"
                >
                    <CardContent className="flex items-start justify-between p-6">
                        <div className="space-y-3">
                            <Skeleton className="h-3.5 w-28" />
                            <Skeleton className="h-8 w-36" />
                        </div>
                        <Skeleton className="size-10 rounded-[10px]" />
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

function TableCardSkeleton({ rows = 6 }: { rows?: number }) {
    return (
        <Card className="overflow-hidden rounded-[16px] border-border bg-card shadow-none">
            <div className="border-b border-border bg-accent-soft px-4 py-3">
                <div className="flex gap-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="hidden h-4 w-28 sm:block" />
                    <Skeleton className="ml-auto h-4 w-20" />
                </div>
            </div>
            <div className="divide-y divide-border p-4">
                {Array.from({ length: rows }).map((_, index) => (
                    <div
                        key={index}
                        className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                        <Skeleton className="h-4 w-32 sm:w-44" />
                        <Skeleton className="hidden h-5 w-20 rounded-full sm:block" />
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-9 w-24 rounded-[10px]" />
                    </div>
                ))}
            </div>
        </Card>
    );
}

export function DashboardSkeleton() {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Memuat dashboard">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-48" />
                    <Skeleton className="h-4 w-72 max-w-full" />
                </div>
                <div className="flex w-full gap-2.5 sm:w-auto">
                    <Skeleton className="h-11 flex-1 rounded-[10px] sm:w-32 sm:flex-none" />
                    <Skeleton className="h-11 flex-1 rounded-[10px] sm:w-32 sm:flex-none" />
                </div>
            </div>

            <SummaryCardsSkeleton />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardHeader className="pb-2">
                        <Skeleton className="h-5 w-52" />
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="flex h-[240px] items-end gap-3 pt-6 sm:h-[290px]">
                            {[45, 70, 55, 85, 60, 95, 50].map((height, i) => (
                                <Skeleton
                                    key={i}
                                    className="w-full rounded-t-md"
                                    style={{ height: `${height}%` }}
                                />
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-[16px] border-border bg-card shadow-none">
                    <CardHeader className="space-y-2 pb-2">
                        <Skeleton className="h-5 w-44" />
                        <Skeleton className="h-3.5 w-28" />
                    </CardHeader>
                    <CardContent className="space-y-5 pt-3">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="space-y-2">
                                <div className="flex justify-between">
                                    <Skeleton className="h-4 w-28" />
                                    <Skeleton className="h-4 w-20" />
                                </div>
                                <Skeleton className="h-2.5 w-full rounded-full" />
                                <Skeleton className="h-3 w-24" />
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {[0, 1].map((cardIdx) => (
                    <Card
                        key={cardIdx}
                        className="rounded-[16px] border-border bg-card shadow-none"
                    >
                        <CardHeader className="space-y-2 pb-2">
                            <Skeleton className="h-5 w-36" />
                            <Skeleton className="h-3.5 w-48" />
                        </CardHeader>
                        <CardContent className="divide-y divide-border pt-2">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="flex items-center justify-between py-3"
                                >
                                    <div className="space-y-1.5">
                                        <Skeleton className="h-4 w-36" />
                                        <Skeleton className="h-3 w-20" />
                                    </div>
                                    <Skeleton className="h-5 w-16 rounded-full" />
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}

export function TableWithFormSkeleton() {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Memuat halaman">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-48" />
                    <Skeleton className="h-4 w-72 max-w-full" />
                </div>
                <Skeleton className="h-11 w-40 rounded-[10px]" />
            </div>

            <TableCardSkeleton rows={8} />
        </div>
    );
}

export function ReportSkeleton() {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Memuat laporan">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-48" />
                    <Skeleton className="h-4 w-80 max-w-full" />
                </div>
                <div className="flex w-full gap-2.5 sm:w-auto">
                    <Skeleton className="h-11 flex-1 rounded-[10px] sm:w-32 sm:flex-none" />
                    <Skeleton className="h-11 flex-1 rounded-[10px] sm:w-32 sm:flex-none" />
                </div>
            </div>

            <Card className="rounded-[16px] border-border bg-card shadow-none">
                <CardContent className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="space-y-1.5">
                            <Skeleton className="h-3.5 w-24" />
                            <Skeleton className="h-11 w-full rounded-[10px]" />
                        </div>
                    ))}
                    <Skeleton className="h-11 w-full rounded-[10px] lg:mt-5 lg:w-36" />
                </CardContent>
            </Card>

            <SummaryCardsSkeleton />
            <TableCardSkeleton rows={6} />
        </div>
    );
}

export function PosSkeleton() {
    return (
        <div
            className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_360px]"
            aria-busy="true"
            aria-label="Memuat halaman kasir"
        >
            <div className="space-y-4">
                <Skeleton className="h-12 w-full rounded-[12px]" />

                <div className="flex flex-wrap gap-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton
                            key={i}
                            className="h-11 w-28 rounded-full"
                        />
                    ))}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 9 }).map((_, i) => (
                        <div
                            key={i}
                            className="flex min-h-[120px] flex-col justify-between rounded-[16px] border border-border bg-card p-4"
                        >
                            <Skeleton className="h-5 w-20 rounded-full" />
                            <Skeleton className="h-4 w-3/4" />
                            <div className="flex items-center justify-between">
                                <Skeleton className="h-5 w-20" />
                                <Skeleton className="h-3.5 w-14" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="hidden h-fit space-y-4 rounded-[16px] border border-border bg-card p-5 lg:block">
                <div className="flex items-center justify-between">
                    <div className="space-y-1.5">
                        <Skeleton className="h-5 w-36" />
                        <Skeleton className="h-3 w-44" />
                    </div>
                    <Skeleton className="h-6 w-16 rounded-full" />
                </div>

                <Skeleton className="h-24 w-full rounded-[12px]" />

                <div className="flex items-center justify-between border-t border-border pt-4">
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-7 w-28" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <Skeleton className="h-11 rounded-[10px]" />
                    <Skeleton className="h-11 rounded-[10px]" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                    <Skeleton className="h-11 rounded-[10px]" />
                    <Skeleton className="h-11 rounded-[10px]" />
                    <Skeleton className="h-11 rounded-[10px]" />
                </div>

                <Skeleton className="h-12 w-full rounded-[10px]" />
                <Skeleton className="h-11 w-full rounded-[10px]" />
            </div>
        </div>
    );
}

export function HistorySkeleton() {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Memuat riwayat">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-48" />
                    <Skeleton className="h-4 w-72 max-w-full" />
                </div>
                <Skeleton className="h-7 w-24 rounded-full" />
            </div>
            <TableCardSkeleton rows={8} />
        </div>
    );
}

export function RecapSkeleton() {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Memuat rekap">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-48" />
                    <Skeleton className="h-4 w-64 max-w-full" />
                </div>
                <Skeleton className="h-12 w-52 rounded-[12px]" />
            </div>

            <SummaryCardsSkeleton />

            <Card className="rounded-[16px] border-border bg-card shadow-none">
                <CardHeader className="pb-2">
                    <Skeleton className="h-5 w-48" />
                </CardHeader>
                <CardContent className="pt-2">
                    <div className="flex h-[260px] items-end gap-2 pt-6 sm:h-[340px]">
                        {[30, 55, 40, 75, 65, 90, 50, 70, 45, 80, 60, 35].map(
                            (height, i) => (
                                <Skeleton
                                    key={i}
                                    className="w-full rounded-t-md"
                                    style={{ height: `${height}%` }}
                                />
                            ),
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export function PageSkeleton({ path }: { path: string }) {
    const cleanPath = path.split('?')[0];

    if (cleanPath.startsWith('/admin/dashboard')) {
        return <DashboardSkeleton />;
    }

    if (cleanPath.startsWith('/admin/analisis-produk')) {
        return <ReportSkeleton />;
    }

    if (
        cleanPath.startsWith('/admin/produk') ||
        cleanPath.startsWith('/admin/kasir')
    ) {
        return <TableWithFormSkeleton />;
    }

    if (cleanPath.startsWith('/admin/laporan')) {
        return <ReportSkeleton />;
    }

    if (cleanPath.startsWith('/kasir/riwayat')) {
        return <HistorySkeleton />;
    }

    if (cleanPath.startsWith('/kasir/rekap')) {
        return <RecapSkeleton />;
    }

    if (cleanPath.startsWith('/kasir')) {
        return <PosSkeleton />;
    }

    return <DashboardSkeleton />;
}

export function LoginPageSkeleton() {
    return (
        <div
            className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10"
            aria-busy="true"
            aria-label="Keluar dari akun"
        >
            <div className="mb-6 flex items-center gap-2.5">
                <Skeleton className="size-9 rounded-[10px]" />
                <div className="space-y-1">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-2.5 w-16" />
                </div>
            </div>

            <Card className="w-full max-w-[420px] rounded-[16px] border-border bg-card shadow-sm">
                <CardContent className="space-y-5 p-8">
                    <div className="flex flex-col items-center space-y-2">
                        <Skeleton className="h-6 w-36" />
                        <Skeleton className="h-3.5 w-56" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-3.5 w-14" />
                        <Skeleton className="h-11 w-full rounded-[10px]" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-3.5 w-20" />
                        <Skeleton className="h-11 w-full rounded-[10px]" />
                    </div>
                    <Skeleton className="h-11 w-full rounded-[10px]" />
                </CardContent>
            </Card>
        </div>
    );
}

export function LoginTransitionSkeleton({
    roleHint,
}: {
    roleHint?: 'admin' | 'kasir' | null;
}) {
    if (roleHint === 'kasir') {
        return (
            <div className="flex min-h-screen flex-col bg-background text-foreground">
                <header className="sticky top-0 z-30 border-b border-border bg-card">
                    <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-3 px-4 lg:px-6">
                        <div className="flex items-center gap-2.5">
                            <Skeleton className="size-9 rounded-[10px]" />
                            <div className="space-y-1">
                                <Skeleton className="h-3.5 w-28" />
                                <Skeleton className="h-2.5 w-16" />
                            </div>
                        </div>
                        <div className="hidden gap-2 md:flex">
                            <Skeleton className="h-10 w-24 rounded-[10px]" />
                            <Skeleton className="h-10 w-24 rounded-[10px]" />
                            <Skeleton className="h-10 w-24 rounded-[10px]" />
                        </div>
                        <Skeleton className="size-9 rounded-full" />
                    </div>
                </header>
                <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-5 lg:p-6">
                    <PosSkeleton />
                </main>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground lg:flex-row">
            <aside className="hidden w-[220px] shrink-0 flex-col border-r border-border bg-card p-4 lg:flex">
                <div className="mb-6 flex items-center gap-2.5">
                    <Skeleton className="size-9 rounded-[10px]" />
                    <div className="space-y-1">
                        <Skeleton className="h-3.5 w-28" />
                        <Skeleton className="h-2.5 w-16" />
                    </div>
                </div>
                <div className="space-y-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-11 w-full rounded-[10px]" />
                    ))}
                </div>
            </aside>
            <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
                <DashboardSkeleton />
            </main>
        </div>
    );
}

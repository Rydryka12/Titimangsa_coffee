import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Coffee,
    LayoutDashboard,
    LogOut,
    Menu,
    PanelLeftClose,
    PanelLeftOpen,
    TrendingUp,
    Users,
    X,
} from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { BrandLogo } from '@/components/brand-logo';
import {
    LoginPageSkeleton,
    PageSkeleton,
} from '@/components/page-skeletons';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { getInitials } from '@/lib/format';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import type { Auth, FlashMessages } from '@/types/auth';

type AdminLayoutProps = {
    children: ReactNode;
};

type NavItem = {
    label: string;
    href: string;
    matchPrefix: string;
    icon: typeof LayoutDashboard;
};

const navItems: NavItem[] = [
    {
        label: 'Dashboard',
        href: '/admin/dashboard',
        matchPrefix: '/admin/dashboard',
        icon: LayoutDashboard,
    },
    {
        label: 'Produk',
        href: '/admin/produk',
        matchPrefix: '/admin/produk',
        icon: Coffee,
    },
    {
        label: 'Analisis Produk',
        href: '/admin/analisis-produk',
        matchPrefix: '/admin/analisis-produk',
        icon: TrendingUp,
    },
    {
        label: 'Akun Kasir',
        href: '/admin/kasir',
        matchPrefix: '/admin/kasir',
        icon: Users,
    },
    {
        label: 'Laporan',
        href: '/admin/laporan',
        matchPrefix: '/admin/laporan',
        icon: BarChart3,
    },
];

const SIDEBAR_STORAGE_KEY = 'titimangsa_admin_sidebar_collapsed';

export default function AdminLayout({ children }: AdminLayoutProps) {
    const page = usePage<{ auth: Auth; flash?: FlashMessages }>();
    const user = page.props.auth.user;
    const currentUrl = page.url.split('?')[0];

    const [collapsed, setCollapsed] = useState<boolean>(() => {
        if (typeof window === 'undefined') {
            return false;
        }

        return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    });
    const [mobileOpen, setMobileOpen] = useState(false);
    const [pendingUrl, setPendingUrl] = useState<string | null>(null);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const activeUrl = pendingUrl ?? currentUrl;

    useEffect(() => {
        const removeStart = router.on('start', (event) => {
            const visit = event.detail.visit;
            if (visit.prefetch) {
                return;
            }

            const targetPath = visit.url.pathname;
            if (targetPath === '/logout') {
                setIsLoggingOut(true);
                setMobileOpen(false);
                return;
            }

            if (visit.method === 'get' && targetPath.startsWith('/admin')) {
                setPendingUrl(targetPath);
                setMobileOpen(false);
            }
        });

        const removeFinish = router.on('finish', (event) => {
            if (!event.detail.visit.prefetch) {
                setPendingUrl(null);
                setIsLoggingOut(false);
            }
        });

        return () => {
            removeStart();
            removeFinish();
        };
    }, []);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(
                SIDEBAR_STORAGE_KEY,
                collapsed ? 'true' : 'false',
            );
        }
    }, [collapsed]);

    useEffect(() => {
        setMobileOpen(false);
    }, [currentUrl]);

    useEffect(() => {
        if (!mobileOpen) {
            return;
        }

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setMobileOpen(false);
            }
        }

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileOpen]);

    function renderNavLink(item: NavItem, isCompact: boolean) {
        const Icon = item.icon;
        const isActive = activeUrl.startsWith(item.matchPrefix);

        const linkEl = (
            <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                    if (currentUrl !== item.href) {
                        setPendingUrl(item.href);
                    }
                    setMobileOpen(false);
                }}
                className={cn(
                    'flex min-h-[44px] items-center rounded-[10px] py-2.5 text-sm font-medium transition-colors',
                    isCompact ? 'justify-center px-0' : 'gap-3 px-3',
                    isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent-soft hover:text-foreground',
                )}
            >
                <Icon className="size-4 shrink-0" />
                {!isCompact && <span className="truncate">{item.label}</span>}
            </Link>
        );

        if (!isCompact) {
            return linkEl;
        }

        return (
            <Tooltip key={item.href}>
                <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
        );
    }

    if (isLoggingOut) {
        return <LoginPageSkeleton />;
    }

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground lg:flex-row">
            {/* Mobile & Tablet Top Bar */}
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-card px-4 lg:hidden">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Buka menu navigasi"
                        className="flex size-10 cursor-pointer items-center justify-center rounded-[10px] border border-border text-foreground hover:bg-accent-soft"
                    >
                        <Menu className="size-5" />
                    </button>
                    <BrandLogo subtitle="Panel Admin" />
                </div>

                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success-soft text-xs font-semibold text-success-text">
                    {getInitials(user.name)}
                </div>
            </header>

            {/* Mobile Drawer Overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                    onClick={() => setMobileOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* Mobile Slide-Over Drawer */}
            <aside
                aria-label="Menu navigasi admin"
                className={cn(
                    'fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-border bg-card transition-transform duration-200 ease-in-out lg:hidden',
                    mobileOpen ? 'translate-x-0' : '-translate-x-full',
                )}
            >
                <div className="flex items-center justify-between border-b border-border px-4 py-4">
                    <BrandLogo subtitle="Panel Admin" />
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Tutup menu navigasi"
                        className="flex size-9 cursor-pointer items-center justify-center rounded-[10px] text-muted-foreground hover:bg-accent-soft hover:text-foreground"
                    >
                        <X className="size-5" />
                    </button>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
                    {navItems.map((item) => renderNavLink(item, false))}
                </nav>

                <div className="border-t border-border p-3">
                    <div className="mb-2 flex items-center gap-2.5 px-2 py-1.5">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success-soft text-xs font-semibold text-success-text">
                            {getInitials(user.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-foreground">
                                {user.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                                Admin
                            </p>
                        </div>
                    </div>

                    <Link
                        href={logout()}
                        method="post"
                        as="button"
                        onClick={() => {
                            setIsLoggingOut(true);
                            setMobileOpen(false);
                        }}
                        className="flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger-soft"
                    >
                        <LogOut className="size-4 shrink-0" />
                        <span>Keluar</span>
                    </Link>
                </div>
            </aside>

            {/* Desktop Collapsible Sidebar */}
            <aside
                className={cn(
                    'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 ease-in-out lg:flex',
                    collapsed ? 'w-[76px]' : 'w-[240px]',
                )}
            >
                <div
                    className={cn(
                        'flex items-center py-5',
                        collapsed
                            ? 'flex-col justify-center gap-3 px-2'
                            : 'justify-between gap-2 px-4',
                    )}
                >
                    {collapsed ? (
                        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-white shadow-xs">
                            <img
                                src="/images/titimangsa-logo.png?v=2"
                                alt="Titimangsa Coffee"
                                className="size-full object-contain"
                            />
                        </div>
                    ) : (
                        <BrandLogo subtitle="Panel Admin" />
                    )}

                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                type="button"
                                onClick={() => setCollapsed((prev) => !prev)}
                                aria-label={
                                    collapsed
                                        ? 'Buka sidebar'
                                        : 'Tutup sidebar'
                                }
                                aria-expanded={!collapsed}
                                className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground transition-colors hover:bg-accent-soft hover:text-foreground"
                            >
                                {collapsed ? (
                                    <PanelLeftOpen className="size-4" />
                                ) : (
                                    <PanelLeftClose className="size-4" />
                                )}
                            </button>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            {collapsed ? 'Buka sidebar' : 'Tutup sidebar'}
                        </TooltipContent>
                    </Tooltip>
                </div>

                <nav className="flex-1 space-y-1 px-3 py-2">
                    {navItems.map((item) => renderNavLink(item, collapsed))}
                </nav>

                <div className="border-t border-border p-3">
                    <div
                        className={cn(
                            'mb-2 flex items-center py-1.5',
                            collapsed ? 'justify-center px-0' : 'gap-2.5 px-2',
                        )}
                    >
                        <div
                            title={collapsed ? `${user.name} (Admin)` : undefined}
                            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success-soft text-xs font-semibold text-success-text"
                        >
                            {getInitials(user.name)}
                        </div>
                        {!collapsed && (
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-foreground">
                                    {user.name}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                    Admin
                                </p>
                            </div>
                        )}
                    </div>

                    {collapsed ? (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link
                                    href={logout()}
                                    method="post"
                                    as="button"
                                    aria-label="Keluar"
                                    onClick={() => setIsLoggingOut(true)}
                                    className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-[10px] text-danger transition-colors hover:bg-danger-soft"
                                >
                                    <LogOut className="size-4 shrink-0" />
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent side="right">Keluar</TooltipContent>
                        </Tooltip>
                    ) : (
                        <Link
                            href={logout()}
                            method="post"
                            as="button"
                            onClick={() => setIsLoggingOut(true)}
                            className="flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger-soft"
                        >
                            <LogOut className="size-4 shrink-0" />
                            <span>Keluar</span>
                        </Link>
                    )}
                </div>
            </aside>

            <main className="relative min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none lg:left-[240px]"
                >
                    <img
                        src="/images/titimangsa-logo.png?v=2"
                        alt=""
                        className="w-[340px] max-w-[70vw] opacity-[0.045] mix-blend-multiply sm:w-[460px]"
                    />
                </div>
                <div className="relative z-10">
                    {pendingUrl ? <PageSkeleton path={pendingUrl} /> : children}
                </div>
            </main>
        </div>
    );
}

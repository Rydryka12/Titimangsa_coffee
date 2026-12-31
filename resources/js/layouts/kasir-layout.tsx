import { Link, router, usePage } from '@inertiajs/react';
import { BarChart2, History, LogOut, Menu, ShoppingBag, X } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { BrandLogo } from '@/components/brand-logo';
import {
    LoginPageSkeleton,
    PageSkeleton,
} from '@/components/page-skeletons';
import { getInitials } from '@/lib/format';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import type { Auth, FlashMessages } from '@/types/auth';

type KasirLayoutProps = {
    children: ReactNode;
};

type NavItem = {
    label: string;
    href: string;
    exact?: boolean;
    icon: typeof ShoppingBag;
};

const navItems: NavItem[] = [
    {
        label: 'Transaksi',
        href: '/kasir',
        exact: true,
        icon: ShoppingBag,
    },
    {
        label: 'Riwayat',
        href: '/kasir/riwayat',
        icon: History,
    },
    {
        label: 'Rekap',
        href: '/kasir/rekap',
        icon: BarChart2,
    },
];

export default function KasirLayout({ children }: KasirLayoutProps) {
    const page = usePage<{ auth: Auth; flash?: FlashMessages }>();
    const user = page.props.auth.user;
    const currentUrl = page.url.split('?')[0];
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [pendingUrl, setPendingUrl] = useState<string | null>(null);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const activeUrl = pendingUrl ?? currentUrl;

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [currentUrl]);

    useEffect(() => {
        const removeStart = router.on('start', (event) => {
            const visit = event.detail.visit;
            if (visit.prefetch) {
                return;
            }

            const targetPath = visit.url.pathname;
            if (targetPath === '/logout') {
                setIsLoggingOut(true);
                setMobileMenuOpen(false);
                return;
            }

            if (visit.method === 'get' && targetPath.startsWith('/kasir')) {
                setPendingUrl(targetPath);
                setMobileMenuOpen(false);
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

    if (isLoggingOut) {
        return <LoginPageSkeleton />;
    }

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <header className="sticky top-0 z-30 border-b border-border bg-card">
                <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-3 px-4 lg:px-6">
                    <BrandLogo subtitle="Kasir POS" />

                    {/* Desktop Navigation */}
                    <nav className="hidden items-center gap-1.5 md:flex">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = item.exact
                                ? activeUrl === item.href
                                : activeUrl.startsWith(item.href);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => {
                                        if (currentUrl !== item.href) {
                                            setPendingUrl(item.href);
                                        }
                                    }}
                                    className={cn(
                                        'flex min-h-[44px] items-center gap-2 rounded-[10px] px-4 py-2 text-sm font-medium transition-colors',
                                        isActive
                                            ? 'bg-primary text-primary-foreground'
                                            : 'text-muted-foreground hover:bg-accent-soft hover:text-foreground',
                                    )}
                                >
                                    <Icon className="size-4 shrink-0" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}

                        <Link
                            href={logout()}
                            method="post"
                            as="button"
                            onClick={() => setIsLoggingOut(true)}
                            className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[10px] px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-danger-soft hover:text-danger"
                        >
                            <LogOut className="size-4 shrink-0" />
                            <span>Keluar</span>
                        </Link>
                    </nav>

                    <div className="flex items-center gap-2.5">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success-soft text-xs font-semibold text-success-text">
                            {getInitials(user.name)}
                        </div>
                        <div className="hidden leading-tight sm:block">
                            <p className="text-sm font-semibold text-foreground">
                                {user.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Kasir
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            aria-label={
                                mobileMenuOpen ? 'Tutup menu' : 'Buka menu'
                            }
                            aria-expanded={mobileMenuOpen}
                            className="flex size-10 cursor-pointer items-center justify-center rounded-[10px] border border-border text-foreground hover:bg-accent-soft md:hidden"
                        >
                            {mobileMenuOpen ? (
                                <X className="size-5" />
                            ) : (
                                <Menu className="size-5" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile Navigation Panel */}
                {mobileMenuOpen && (
                    <nav className="space-y-1 border-t border-border bg-card px-4 py-3 md:hidden">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = item.exact
                                ? activeUrl === item.href
                                : activeUrl.startsWith(item.href);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => {
                                        if (currentUrl !== item.href) {
                                            setPendingUrl(item.href);
                                        }
                                        setMobileMenuOpen(false);
                                    }}
                                    className={cn(
                                        'flex min-h-[44px] items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors',
                                        isActive
                                            ? 'bg-primary text-primary-foreground'
                                            : 'text-muted-foreground hover:bg-accent-soft hover:text-foreground',
                                    )}
                                >
                                    <Icon className="size-4 shrink-0" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}

                        <div className="border-t border-border pt-2">
                            <Link
                                href={logout()}
                                method="post"
                                as="button"
                                onClick={() => {
                                    setIsLoggingOut(true);
                                    setMobileMenuOpen(false);
                                }}
                                className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium text-danger transition-colors hover:bg-danger-soft"
                            >
                                <LogOut className="size-4 shrink-0" />
                                <span>Keluar</span>
                            </Link>
                        </div>
                    </nav>
                )}
            </header>

            <main className="relative mx-auto w-full max-w-[1600px] flex-1 overflow-x-hidden p-4 sm:p-5 lg:p-6">
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
                >
                    <img
                        src="/images/titimangsa-logo.png?v=2"
                        alt=""
                        className="w-[340px] max-w-[75vw] opacity-[0.045] mix-blend-multiply sm:w-[480px]"
                    />
                </div>
                <div className="relative z-10">
                    {pendingUrl ? <PageSkeleton path={pendingUrl} /> : children}
                </div>
            </main>
        </div>
    );
}

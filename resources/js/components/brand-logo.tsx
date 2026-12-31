import { cn } from '@/lib/utils';

type BrandLogoProps = {
    className?: string;
    subtitle?: string;
    size?: 'sm' | 'md' | 'lg';
};

export function BrandLogo({
    className,
    subtitle = 'Point of Sale',
    size = 'md',
}: BrandLogoProps) {
    const iconClass =
        size === 'lg' ? 'size-12' : size === 'sm' ? 'size-8' : 'size-10';

    return (
        <div className={cn('flex items-center gap-2.5', className)}>
            <div
                className={cn(
                    'flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-white shadow-xs',
                    iconClass,
                )}
            >
                <img
                    src="/images/titimangsa-logo.png?v=2"
                    alt="Titimangsa Coffee"
                    className="size-full object-contain"
                />
            </div>
            <div className="flex min-w-0 flex-col leading-tight">
                <span className="font-heading text-sm font-semibold whitespace-nowrap text-foreground">
                    Titimangsa Coffee
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                    {subtitle}
                </span>
            </div>
        </div>
    );
}

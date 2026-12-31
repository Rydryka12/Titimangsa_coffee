import { Head, router, useForm } from '@inertiajs/react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';

type LoginProps = {
    status?: string | null;
    error?: string | null;
    showDemoButtons: boolean;
};

export default function Login({ status, error, showDemoButtons }: LoginProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [demoSubmitting, setDemoSubmitting] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const isSubmitting = processing || demoSubmitting;

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        post(store.url(), {
            onFinish: () => reset('password'),
        });
    }

    function fillAndSubmitDemo(email: string) {
        if (isSubmitting) {
            return;
        }

        setDemoSubmitting(true);
        setData({
            email,
            password: 'password',
            remember: false,
        });

        router.post(
            store.url(),
            { email, password: 'password', remember: false },
            {
                onFinish: () => {
                    setDemoSubmitting(false);
                    reset('password');
                },
            },
        );
    }

    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-10">
            <Head title="Masuk" />

            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
            >
                <img
                    src="/images/titimangsa-logo.png?v=2"
                    alt=""
                    className="w-[420px] max-w-[85vw] opacity-[0.055] mix-blend-multiply sm:w-[560px]"
                />
            </div>

            <div className="relative z-10 mb-6 flex flex-col items-center gap-2">
                <div className="flex size-24 items-center justify-center overflow-hidden rounded-full border-2 border-border bg-white shadow-sm">
                    <img
                        src="/images/titimangsa-logo.png?v=2"
                        alt="Titimangsa Coffee"
                        className="size-full object-contain"
                    />
                </div>
                <div className="text-center leading-tight">
                    <p className="font-heading text-base font-semibold text-foreground">
                        Titimangsa Coffee
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Coffee, Tea, Memoirs — Point of Sale
                    </p>
                </div>
            </div>

            <Card className="relative z-10 w-full max-w-[420px] rounded-[16px] border-border bg-card/95 shadow-sm backdrop-blur-[2px]">
                <CardContent className="p-8">
                    <div className="mb-6 text-center">
                        <h1 className="font-heading text-[24px] font-semibold text-foreground">
                            Masuk ke Akun
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Masukkan email dan kata sandi Anda untuk melanjutkan
                        </p>
                    </div>

                    {status && (
                        <div className="mb-4 rounded-[10px] bg-success-soft px-3.5 py-2.5 text-center text-sm font-medium text-success-text">
                            {status}
                        </div>
                    )}

                    {error && (
                        <div className="mb-4 rounded-[10px] bg-danger-soft px-3.5 py-2.5 text-center text-sm font-medium text-danger">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="email">Email</Label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    placeholder="nama@titimangsa.id"
                                    className="min-h-[44px] rounded-[10px] border-border bg-card pl-10"
                                />
                            </div>
                            <InputError message={errors.email} />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="password">Kata Sandi</Label>
                            <div className="relative">
                                <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={data.password}
                                    onChange={(e) =>
                                        setData('password', e.target.value)
                                    }
                                    required
                                    autoComplete="current-password"
                                    placeholder="Masukkan kata sandi"
                                    className="min-h-[44px] rounded-[10px] border-border bg-card pr-11 pl-10"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((prev) => !prev)
                                    }
                                    aria-label={
                                        showPassword
                                            ? 'Sembunyikan kata sandi'
                                            : 'Tampilkan kata sandi'
                                    }
                                    className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                                >
                                    {showPassword ? (
                                        <EyeOff className="size-4" />
                                    ) : (
                                        <Eye className="size-4" />
                                    )}
                                </button>
                            </div>
                            <InputError message={errors.password} />
                        </div>

                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="mt-2 min-h-[44px] w-full rounded-[10px] bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
                            data-test="login-button"
                        >
                            {isSubmitting && <Spinner className="mr-2" />}
                            {isSubmitting ? 'Memeriksa akun...' : 'Masuk'}
                        </Button>
                    </form>

                    {showDemoButtons && (
                        <div className="mt-6 border-t border-border pt-5">
                            <p className="mb-3 text-center text-xs font-medium text-muted-foreground">
                                Akses Demo Lokal
                            </p>
                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() =>
                                        fillAndSubmitDemo('kasir1@titimangsa.id')
                                    }
                                    className="min-h-[44px] cursor-pointer rounded-[10px] bg-success-soft px-3 py-2 text-xs font-semibold text-success-text transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    Masuk sebagai Kasir
                                </button>
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() =>
                                        fillAndSubmitDemo('admin@titimangsa.id')
                                    }
                                    className="min-h-[44px] cursor-pointer rounded-[10px] bg-accent-soft px-3 py-2 text-xs font-semibold text-primary transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    Masuk sebagai Admin
                                </button>
                            </div>
                        </div>
                    )}

                    <p className="mt-6 text-center text-xs text-muted-foreground">
                        Hubungi admin jika Anda belum memiliki akun atau akun
                        Anda dinonaktifkan.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}

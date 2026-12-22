'use client';

import { Badge, Button, Card, ErrorBanner, Input } from '@/components/common';
import { LoginFormValues, loginSchema } from '@/lib/validations/auth';
import { useAuth } from '@/providers/AuthProvider';
import { authService } from '@/services/auth.service';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useForm } from 'react-hook-form';

const QUICK_LOGIN_ACCOUNTS = [
  { label: 'Patient', email: 'patient@medislot.local', password: 'MediSlot@123' },
  { label: 'Doctor', email: 'dr.rahman@medislot.local', password: 'MediSlot@123' },
  { label: 'Admin', email: 'admin@medislot.local', password: 'MediSlot@123' },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const [serverError, setServerError] = useState('');
  const [quickLoadingRole, setQuickLoadingRole] = useState<string>('');

  const redirectTo = searchParams.get('redirect');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const performLogin = async (values: LoginFormValues) => {
    setServerError('');
    try {
      const user = await authService.login(values);
      setUser(user);
      if (redirectTo && redirectTo.startsWith('/')) {
        router.push(redirectTo);
      } else {
        router.push(`/${user.role}`);
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to sign in');
    }
  };

  const handleQuickLogin = async (account: (typeof QUICK_LOGIN_ACCOUNTS)[number]) => {
    setValue('email', account.email);
    setValue('password', account.password);
    setQuickLoadingRole(account.label);
    await performLogin({ email: account.email, password: account.password });
    setQuickLoadingRole('');
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-12">
      <Card className="w-full p-6 sm:p-8">
        <Badge variant="primary">Welcome Back</Badge>
        <h1 className="mt-3 text-2xl font-bold text-navy">Sign in to MediSlot</h1>
        <p className="mt-1 text-sm text-muted">
          Access your appointments, schedule, and patient–doctor messages.
        </p>

        {serverError && (
          <div className="mt-4">
            <ErrorBanner message={serverError} />
          </div>
        )}

        <form onSubmit={handleSubmit(performLogin)} className="mt-6 space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            error={errors.password?.message}
            {...register('password')}
          />

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Sign In
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-center text-xs font-medium uppercase tracking-wide text-muted">
            Quick Login
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {QUICK_LOGIN_ACCOUNTS.map((acc) => (
              <Button
                key={acc.label}
                type="button"
                size="sm"
                variant="outline"
                isLoading={quickLoadingRole === acc.label}
                disabled={isSubmitting || Boolean(quickLoadingRole)}
                onClick={() => handleQuickLogin(acc)}
              >
                {acc.label}
              </Button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </Card>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-muted">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}

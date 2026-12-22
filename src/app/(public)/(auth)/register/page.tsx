'use client';

import { Badge, Button, Card, ErrorBanner, Input } from '@/components/common';
import { RegisterFormValues, registerSchema } from '@/lib/validations/auth';
import { useAuth } from '@/providers/AuthProvider';
import { authService } from '@/services/auth.service';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError('');
    try {
      const user = await authService.register({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      setUser(user);
      router.push('/patient');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to create account');
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-12">
      <Card className="w-full p-6 sm:p-8">
        <Badge variant="mint">Patient Registration</Badge>
        <h1 className="mt-3 text-2xl font-bold text-navy">Create your MediSlot account</h1>
        <p className="mt-1 text-sm text-muted">
          Book doctor appointments by selecting available time slots.
        </p>

        {serverError && (
          <div className="mt-4">
            <ErrorBanner message={serverError} />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <Input
            label="Full Name"
            placeholder="e.g. Sarah Ahmed"
            error={errors.name?.message}
            {...register('name')}
          />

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
            placeholder="At least 6 characters"
            error={errors.password?.message}
            {...register('password')}
          />

          <Input
            label="Confirm Password"
            type="password"
            placeholder="Re-enter your password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </main>
  );
}

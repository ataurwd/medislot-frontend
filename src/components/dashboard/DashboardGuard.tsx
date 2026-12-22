'use client';

import { LoadingSkeleton } from '@/components/common';
import { useAuth } from '@/providers/AuthProvider';
import { UserRole } from '@/types';
import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect } from 'react';

function getRequiredRole(pathname: string): UserRole | null {
  if (pathname.startsWith('/patient')) return 'patient';
  if (pathname.startsWith('/doctor')) return 'doctor';
  if (pathname.startsWith('/admin')) return 'admin';
  return null;
}

export function DashboardGuard({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const requiredRole = getRequiredRole(pathname);

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (requiredRole && user.role !== requiredRole) {
      router.replace(`/${user.role}`);
    }
  }, [user, isLoading, requiredRole, pathname, router]);

  if (isLoading || !user || (requiredRole && user.role !== requiredRole)) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <LoadingSkeleton className="h-16" />
          <div className="grid gap-6 md:grid-cols-3">
            <LoadingSkeleton className="h-32" />
            <LoadingSkeleton className="h-32" />
            <LoadingSkeleton className="h-32" />
          </div>
          <LoadingSkeleton className="h-72" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

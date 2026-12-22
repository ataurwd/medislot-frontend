'use client';

import { Card, LoadingSkeleton, StatCardSkeleton } from '@/components/common';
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
        <div className="mx-auto max-w-6xl space-y-6">
          <LoadingSkeleton className="h-16" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <StatCardSkeleton key={i} />
            ))}
          </div>
          <Card className="p-6">
            <LoadingSkeleton className="h-56" />
          </Card>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

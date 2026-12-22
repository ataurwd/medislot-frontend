'use client';

import { Badge, Card, ErrorBanner, LoadingSkeleton } from '@/components/common';
import { StatCard } from '@/components/dashboard';
import { adminService } from '@/services/admin.service';
import { useQuery } from '@tanstack/react-query';
import { CalendarCheck, Clock, ShieldCheck, Tags, Users } from 'lucide-react';
import Link from 'next/link';

export default function AdminOverviewPage() {
  const { data: stats, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => adminService.getStats(),
    retry: false,
  });

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="lavender">Admin Console</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">Platform Overview</h1>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <LoadingSkeleton key={i} className="h-24" />
          ))}
        </div>
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Failed to load platform stats'}
          onRetry={() => refetch()}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Users" value={stats?.totalUsers ?? 0} icon={Users} tone="primary" />
          <StatCard
            title="Verified Doctors"
            value={stats?.verifiedDoctors ?? 0}
            icon={ShieldCheck}
            tone="mint"
          />
          <StatCard
            title="Pending Doctors"
            value={stats?.pendingDoctors ?? 0}
            icon={Clock}
            tone="amber"
          />
          <StatCard
            title="Total Appointments"
            value={stats?.totalAppointments ?? 0}
            icon={CalendarCheck}
            tone="lavender"
          />
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/admin/users">
          <Card className="p-5 transition-shadow hover:shadow-md">
            <Users className="h-5 w-5 text-primary" />
            <h2 className="mt-3 text-base font-semibold text-navy">User Management</h2>
            <p className="mt-1 text-xs text-muted">Assign roles or block/unblock accounts.</p>
          </Card>
        </Link>
        <Link href="/admin/doctors">
          <Card className="p-5 transition-shadow hover:shadow-md">
            <ShieldCheck className="h-5 w-5 text-mint-dark" />
            <h2 className="mt-3 text-base font-semibold text-navy">Doctor Verification</h2>
            <p className="mt-1 text-xs text-muted">Approve doctor profiles for public listing.</p>
          </Card>
        </Link>
        <Link href="/admin/specialties">
          <Card className="p-5 transition-shadow hover:shadow-md">
            <Tags className="h-5 w-5 text-primary" />
            <h2 className="mt-3 text-base font-semibold text-navy">Specialties</h2>
            <p className="mt-1 text-xs text-muted">Create and manage medical specialties.</p>
          </Card>
        </Link>
      </div>
    </div>
  );
}

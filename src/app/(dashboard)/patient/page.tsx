'use client';

import { AppointmentStatusBadge } from '@/components/appointments/AppointmentStatusBadge';
import {
  AppointmentRowSkeleton,
  Badge,
  Button,
  Card,
  EmptyState,
  StatCardSkeleton,
} from '@/components/common';
import { StatCard } from '@/components/dashboard';
import { appointmentsService } from '@/services/appointments.service';
import { useQuery } from '@tanstack/react-query';
import { formatTimeRange } from '@/lib/format';
import { CalendarCheck, CheckCircle2, Clock, Search } from 'lucide-react';
import Link from 'next/link';

export default function PatientOverviewPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['patient-stats'],
    queryFn: () => appointmentsService.getStats(),
    retry: false,
  });

  const { data: recentData, isLoading: recentLoading } = useQuery({
    queryKey: ['patient-recent-appointments'],
    queryFn: () => appointmentsService.getAppointments({ page: 1, limit: 5 }),
    retry: false,
  });

  const recent = recentData?.appointments || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Badge variant="primary">Patient Portal</Badge>
          <h1 className="mt-2 text-2xl font-bold text-navy">Dashboard Overview</h1>
        </div>
        <Link href="/doctors">
          <Button>
            <Search className="h-4 w-4" />
            Book New Appointment
          </Button>
        </Link>
      </div>

      {statsLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Bookings" value={stats?.total ?? 0} icon={CalendarCheck} tone="primary" />
          <StatCard title="Pending" value={stats?.pending ?? 0} icon={Clock} tone="amber" />
          <StatCard title="Approved" value={stats?.approved ?? 0} icon={CheckCircle2} tone="mint" />
          <StatCard title="Completed" value={stats?.completed ?? 0} icon={CheckCircle2} tone="lavender" />
        </div>
      )}

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-navy">Recent Appointments</h2>
          <Link href="/patient/appointments" className="text-sm font-medium text-primary hover:underline">
            View all →
          </Link>
        </div>

        <div className="mt-4">
          {recentLoading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 3 }).map((_, i) => (
                <AppointmentRowSkeleton key={i} />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <EmptyState
              title="No appointments yet"
              description="Find a doctor and select an available time slot to book your first visit."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recent.map((apt) => (
                <div
                  key={apt._id}
                  className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-navy">
                      {apt.doctorName || 'Doctor'}
                    </p>
                    <p className="text-xs text-muted">
                      {apt.date} &middot; {formatTimeRange(apt.startAt, apt.endAt)}
                    </p>
                  </div>
                  <AppointmentStatusBadge status={apt.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

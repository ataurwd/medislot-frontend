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
import { CalendarCheck, CheckCircle2, Clock } from 'lucide-react';
import Link from 'next/link';

export default function DoctorOverviewPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['doctor-stats'],
    queryFn: () => appointmentsService.getStats(),
    retry: false,
  });

  const { data: recentData, isLoading: recentLoading } = useQuery({
    queryKey: ['doctor-recent-appointments'],
    queryFn: () => appointmentsService.getAppointments({ page: 1, limit: 5 }),
    retry: false,
  });

  const recent = recentData?.appointments || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Badge variant="mint">Doctor Portal</Badge>
          <h1 className="mt-2 text-2xl font-bold text-navy">Practice Overview</h1>
        </div>
        <Link href="/doctor/slots">
          <Button>
            <Clock className="h-4 w-4" />
            Manage Time Slots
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
          <StatCard title="Total Appointments" value={stats?.total ?? 0} icon={CalendarCheck} tone="primary" />
          <StatCard title="Pending Requests" value={stats?.pending ?? 0} icon={Clock} tone="amber" />
          <StatCard title="Approved" value={stats?.approved ?? 0} icon={CheckCircle2} tone="mint" />
          <StatCard title="Completed" value={stats?.completed ?? 0} icon={CheckCircle2} tone="lavender" />
        </div>
      )}

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-navy">Recent Appointment Requests</h2>
          <Link href="/doctor/appointments" className="text-sm font-medium text-primary hover:underline">
            Manage all →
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
              title="No appointment requests yet"
              description="Publish available time slots so patients can book appointments with you."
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
                      {apt.patientName || 'Patient'}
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

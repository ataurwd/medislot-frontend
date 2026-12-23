'use client';

import { AppointmentStatusBadge } from '@/components/appointments/AppointmentStatusBadge';
import {
  AppointmentCardSkeleton,
  Badge,
  Card,
  EmptyState,
  ErrorBanner,
  Pagination,
} from '@/components/common';
import { adminService } from '@/services/admin.service';
import { AppointmentStatus } from '@/types';
import { useQuery } from '@tanstack/react-query';
import { formatTimeRange } from '@/lib/format';
import { Clock } from 'lucide-react';
import { useState } from 'react';

const STATUS_TABS: Array<{ label: string; value: AppointmentStatus | '' }> = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Approved', value: 'Approved' },
  { label: 'Completed', value: 'Completed' },
  { label: 'Cancelled', value: 'Cancelled' },
  { label: 'Rejected', value: 'Rejected' },
];

export default function AdminAppointmentsPage() {
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | ''>('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-appointments', statusFilter, page],
    queryFn: () => adminService.getAppointments({ status: statusFilter, page, limit: 10 }),
    retry: false,
  });

  const appointments = data?.appointments || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 10, totalPages: 1 };

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="lavender">Oversight</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">All Appointments</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => {
              setStatusFilter(tab.value);
              setPage(1);
            }}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              statusFilter === tab.value
                ? 'bg-primary text-white'
                : 'bg-surface text-muted hover:bg-lavender-soft hover:text-navy'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <AppointmentCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Failed to load appointments'}
          onRetry={() => refetch()}
        />
      ) : appointments.length === 0 ? (
        <EmptyState title="No appointments found" description="No bookings match this filter." />
      ) : (
        <div className="space-y-4">
          {appointments.map((apt) => (
            <Card key={apt._id} className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-sm font-semibold text-navy">
                    Patient: {apt.patientName || apt.patientId}
                    {apt.patientPhone && (
                      <span className="ml-1 font-normal text-muted">({apt.patientPhone})</span>
                    )}
                  </span>
                  <span className="text-xs text-muted">→</span>
                  <span className="text-sm font-semibold text-primary">
                    Doctor: {apt.doctorName || apt.doctorId}
                  </span>
                </div>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <Clock className="h-3.5 w-3.5" />
                  {apt.date} &middot; {formatTimeRange(apt.startAt, apt.endAt)}
                </p>
              </div>
              <AppointmentStatusBadge status={apt.status} />
            </Card>
          ))}

          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}

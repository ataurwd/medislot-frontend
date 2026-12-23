'use client';

import { AppointmentStatusBadge } from '@/components/appointments/AppointmentStatusBadge';
import {
  AppointmentCardSkeleton,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Pagination,
} from '@/components/common';
import { formatTimeRange, getErrorMessage } from '@/lib/format';
import { appointmentsService } from '@/services/appointments.service';
import { AppointmentStatus } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Clock, Phone, X } from 'lucide-react';
import { useState } from 'react';

const STATUS_TABS: Array<{ label: string; value: AppointmentStatus | '' }> = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Approved', value: 'Approved' },
  { label: 'Completed', value: 'Completed' },
  { label: 'Rejected', value: 'Rejected' },
];

export default function DoctorAppointmentsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | ''>('');
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState('');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['doctor-appointments', statusFilter, page],
    queryFn: () => appointmentsService.getAppointments({ status: statusFilter, page, limit: 10 }),
    retry: false,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'Approved' | 'Rejected' | 'Completed' }) =>
      appointmentsService.updateStatus(id, status),
    onSuccess: () => {
      setActionError('');
      // Refresh every list that shows appointments or slots, so the UI is up to date
      ['doctor-appointments', 'doctor-stats', 'doctor-recent-appointments', 'doctor-slots'].forEach(
        (key) => queryClient.invalidateQueries({ queryKey: [key] })
      );
    },
    onError: (err) => {
      setActionError(getErrorMessage(err, 'Unable to update appointment status'));
    },
  });

  // Show a spinner only on the exact button that was clicked
  const isUpdating = (id: string, status: string) =>
    statusMutation.isPending &&
    statusMutation.variables?.id === id &&
    statusMutation.variables?.status === status;

  const appointments = data?.appointments || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 10, totalPages: 1 };

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="mint">Appointments</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">Patient Requests & Schedule</h1>
      </div>

      {actionError && <ErrorBanner message={actionError} />}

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
        <EmptyState
          title="No appointments found"
          description="There are no appointments matching this status."
        />
      ) : (
        <div className="space-y-4">
          {appointments.map((apt) => (
            <Card key={apt._id} className="p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-semibold text-navy">
                      {apt.patientName || 'Patient'}
                    </h3>
                    <AppointmentStatusBadge status={apt.status} />
                  </div>
                  {apt.patientPhone && (
                    <a
                      href={`tel:${apt.patientPhone.replace(/[\s-]/g, '')}`}
                      className="flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {apt.patientPhone}
                    </a>
                  )}
                  {apt.patientEmail && <p className="text-xs text-muted">{apt.patientEmail}</p>}
                  <p className="flex items-center gap-2 text-sm text-muted">
                    <Clock className="h-4 w-4 text-primary/70" />
                    {apt.date} &middot; {formatTimeRange(apt.startAt, apt.endAt)}
                  </p>
                  {apt.reason && <p className="text-xs text-muted">Reason: {apt.reason}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {apt.status === 'Pending' && (
                    <>
                      <Button
                        size="sm"
                        variant="mint"
                        isLoading={isUpdating(apt._id, 'Approved')}
                        onClick={() => statusMutation.mutate({ id: apt._id, status: 'Approved' })}
                      >
                        <Check className="h-4 w-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        isLoading={isUpdating(apt._id, 'Rejected')}
                        onClick={() => statusMutation.mutate({ id: apt._id, status: 'Rejected' })}
                      >
                        <X className="h-4 w-4" />
                        Reject
                      </Button>
                    </>
                  )}

                  {apt.status === 'Approved' && (
                    <Button
                      size="sm"
                      isLoading={isUpdating(apt._id, 'Completed')}
                      onClick={() => statusMutation.mutate({ id: apt._id, status: 'Completed' })}
                    >
                      Mark Completed
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}

          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}

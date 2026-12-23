'use client';

import { AppointmentStatusBadge } from '@/components/appointments/AppointmentStatusBadge';
import {
  AppointmentCardSkeleton,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Input,
  Pagination,
} from '@/components/common';
import { useAuth } from '@/providers/AuthProvider';
import { formatTimeRange, getErrorMessage } from '@/lib/format';
import { appointmentsService } from '@/services/appointments.service';
import { doctorsService } from '@/services/doctors.service';
import { AppointmentStatus } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useState } from 'react';

// Same rule as the backend (appointments.validation.ts): 7-15 digits, optional +, spaces or dashes.
const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{5,18}[0-9]$/;

function validateContact(name: string, phone: string): { name?: string; phone?: string } {
  const errors: { name?: string; phone?: string } = {};
  if (name.trim().length < 2) errors.name = 'Please enter the patient name';
  const digits = phone.replace(/\D/g, '').length;
  if (!PHONE_PATTERN.test(phone.trim()) || digits < 7 || digits > 15) {
    errors.phone = 'Enter a valid phone number, e.g. 01712345678';
  }
  return errors;
}

const STATUS_TABS: Array<{ label: string; value: AppointmentStatus | '' }> = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Approved', value: 'Approved' },
  { label: 'Completed', value: 'Completed' },
  { label: 'Cancelled', value: 'Cancelled' },
];

function PatientAppointmentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const doctorIdParam = searchParams.get('doctorId') || '';
  const slotIdParam = searchParams.get('slotId') || '';

  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | ''>('');
  const [page, setPage] = useState(1);
  const [reason, setReason] = useState('');
  // undefined = not edited yet, so the field shows the account name
  const [contactName, setContactName] = useState<string | undefined>(undefined);
  const [contactPhone, setContactPhone] = useState('');
  const [contactErrors, setContactErrors] = useState<{ name?: string; phone?: string }>({});
  const patientName = contactName ?? user?.name ?? '';
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Booking flow: the doctor page sends us here with ?doctorId=...&slotId=...
  // We load the doctor so we can show which slot the patient is about to book.
  const { data: doctorDetails } = useQuery({
    queryKey: ['booking-doctor-preview', doctorIdParam],
    queryFn: () => doctorsService.getDoctorById(doctorIdParam),
    enabled: Boolean(doctorIdParam && slotIdParam),
    retry: false,
  });

  const selectedSlot = doctorDetails?.slots.find((s) => s._id === slotIdParam);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['patient-appointments', statusFilter, page],
    queryFn: () => appointmentsService.getAppointments({ status: statusFilter, page, limit: 10 }),
    retry: false,
  });

  // After booking/cancelling, refresh every list that shows the patient's appointments
  const refreshAppointmentLists = () => {
    ['patient-appointments', 'patient-stats', 'patient-recent-appointments'].forEach((key) =>
      queryClient.invalidateQueries({ queryKey: [key] })
    );
  };

  const bookMutation = useMutation({
    mutationFn: () =>
      appointmentsService.bookAppointment({
        doctorId: doctorIdParam,
        slotId: slotIdParam,
        patientName: patientName.trim(),
        patientPhone: contactPhone.trim(),
        reason: reason.trim() || undefined,
      }),
    onSuccess: () => {
      setActionError('');
      setActionSuccess('Appointment booked! Waiting for doctor approval.');
      setReason('');
      setContactName(undefined);
      setContactPhone('');
      refreshAppointmentLists();
      // The slot is now booked: refresh the doctor's page so it shows as taken.
      queryClient.invalidateQueries({ queryKey: ['doctor-details', doctorIdParam] });
      router.replace('/patient/appointments'); // removes ?doctorId&slotId from the URL
    },
    onError: (err) => {
      setActionSuccess('');
      setActionError(getErrorMessage(err, 'Unable to book time slot'));
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (appointmentId: string) => appointmentsService.cancelAppointment(appointmentId),
    onSuccess: () => {
      setActionError('');
      setActionSuccess('Appointment cancelled and time slot released.');
      refreshAppointmentLists();
    },
    onError: (err) => {
      setActionSuccess('');
      setActionError(getErrorMessage(err, 'Unable to cancel appointment'));
    },
  });

  const handleConfirmBooking = (e: FormEvent) => {
    e.preventDefault();
    const errors = validateContact(patientName, contactPhone);
    setContactErrors(errors);
    if (errors.name || errors.phone) return;
    bookMutation.mutate();
  };

  const slotAlreadyBooked = selectedSlot?.status === 'Booked';

  const appointments = data?.appointments || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 10, totalPages: 1 };

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="primary">Appointments</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">My Appointments</h1>
      </div>

      {actionError && <ErrorBanner message={actionError} />}
      {actionSuccess && (
        <div className="rounded-xl border border-mint bg-mint-soft px-4 py-3 text-sm font-medium text-mint-dark">
          {actionSuccess}
        </div>
      )}

      {doctorIdParam && slotIdParam && (
        <Card className="border-primary/30 bg-lavender-soft/60 p-6">
          <Badge variant="lavender">Confirm Time-Slot Booking</Badge>
          <h2 className="mt-2 text-lg font-bold text-navy">
            {doctorDetails?.doctor.name || 'Selected Doctor'}
          </h2>
          {selectedSlot ? (
            <p className="mt-1 flex items-center gap-2 text-sm text-muted">
              <Calendar className="h-4 w-4 text-primary" />
              {selectedSlot.date} &middot; {formatTimeRange(selectedSlot.startAt, selectedSlot.endAt)}
            </p>
          ) : (
            <p className="mt-1 text-sm text-muted">Slot ID: {slotIdParam}</p>
          )}

          {slotAlreadyBooked && (
            <div className="mt-4">
              <ErrorBanner message="Sorry, this time slot has just been booked by someone else. Please choose another time." />
            </div>
          )}

          <form onSubmit={handleConfirmBooking} className="mt-4 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Patient Name"
                name="patientName"
                autoComplete="name"
                value={patientName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Full name of the patient"
                error={contactErrors.name}
                required
              />
              <Input
                label="Phone Number"
                name="patientPhone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="01712345678"
                error={contactErrors.phone}
                required
              />
            </div>
            <div>
              <label htmlFor="booking-reason" className="mb-1.5 block text-sm font-medium text-navy">
                Reason for Visit (Optional)
              </label>
              <textarea
                id="booking-reason"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Briefly describe your symptoms or consultation topic..."
                className="w-full rounded-xl border border-slate-300 bg-surface p-3 text-sm text-navy placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" isLoading={bookMutation.isPending} disabled={slotAlreadyBooked}>
                Confirm Appointment
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.replace('/patient/appointments')}
              >
                Dismiss
              </Button>
            </div>
          </form>
        </Card>
      )}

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
          description="You don't have any appointments in this category yet."
          action={
            <Link href="/doctors">
              <Button size="sm">Find a Doctor</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {appointments.map((apt) => (
            <Card key={apt._id} className="p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-semibold text-navy">
                      {apt.doctorName || 'Doctor'}
                    </h3>
                    <AppointmentStatusBadge status={apt.status} />
                  </div>
                  <p className="text-xs font-medium text-primary">
                    {apt.doctorSpecialty || 'Specialist'}
                  </p>
                  <p className="flex items-center gap-2 text-sm text-muted">
                    <Clock className="h-4 w-4 text-primary/70" />
                    {apt.date} &middot; {formatTimeRange(apt.startAt, apt.endAt)}
                  </p>
                  {apt.reason && (
                    <p className="text-xs text-muted">Reason: {apt.reason}</p>
                  )}
                </div>

                {/* Cancel is only possible while the appointment is still active */}
                {(apt.status === 'Pending' || apt.status === 'Approved') && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="danger"
                      isLoading={cancelMutation.isPending && cancelMutation.variables === apt._id}
                      onClick={() => cancelMutation.mutate(apt._id)}
                    >
                      <XCircle className="h-4 w-4" />
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}

          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}

export default function PatientAppointmentsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <AppointmentCardSkeleton key={i} />
          ))}
        </div>
      }
    >
      <PatientAppointmentsContent />
    </Suspense>
  );
}

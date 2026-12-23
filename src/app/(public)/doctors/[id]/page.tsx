'use client';

import { Badge, Card, DoctorDetailsSkeleton, ErrorBanner } from '@/components/common';
import { SlotPicker } from '@/components/doctors';
import { formatTime12h, getInitials } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { doctorsService } from '@/services/doctors.service';
import { DoctorSlot } from '@/types';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Award, Calendar, CheckCircle2, Clock, Stethoscope } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

export default function DoctorDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [bookingNotice, setBookingNotice] = useState<string>('');

  const doctorId = params.id;

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['doctor-details', doctorId],
    queryFn: () => doctorsService.getDoctorById(doctorId),
    enabled: Boolean(doctorId),
    retry: false,
  });

  // Summary per date, e.g. { date: '2026-12-24', from: '09:00', to: '12:00', availableCount: 4, bookedCount: 2 }
  const sittingSchedule = useMemo(() => {
    const slots = data?.slots || [];
    const byDate = new Map<string, DoctorSlot[]>();
    for (const slot of slots) {
      const list = byDate.get(slot.date) || [];
      list.push(slot);
      byDate.set(slot.date, list);
    }
    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, daySlots]) => {
        const sorted = [...daySlots].sort((a, b) => a.startAt.localeCompare(b.startAt));
        return {
          date,
          from: sorted[0].startAt,
          to: sorted[sorted.length - 1].endAt,
          availableCount: sorted.filter((slot) => slot.status === 'Available').length,
          bookedCount: sorted.filter((slot) => slot.status === 'Booked').length,
        };
      });
  }, [data?.slots]);

  // Not logged in -> login page (then come back here). Patient -> booking confirmation page.
  const handleConfirmSlot = (slot: DoctorSlot) => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/doctors/${doctorId}`)}`);
      return;
    }

    if (user.role !== 'patient') {
      setBookingNotice('Only patient accounts can book appointments.');
      return;
    }

    router.push(`/patient/appointments?doctorId=${doctorId}&slotId=${slot._id}`);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/doctors"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Doctors
      </Link>

      <div className="mt-6">
        {isLoading ? (
          <DoctorDetailsSkeleton />
        ) : isError || !data?.doctor ? (
          <ErrorBanner
            message={error instanceof Error ? error.message : 'Unable to load doctor profile'}
            onRetry={() => refetch()}
          />
        ) : (
          <div className="space-y-8">
            <Card className="p-6 sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-soft text-lg font-bold text-primary">
                    {data.doctor.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={data.doctor.avatar}
                        alt={data.doctor.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getInitials(data.doctor.name)
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl font-bold text-navy">{data.doctor.name}</h1>
                      {data.doctor.doctorProfile?.verificationStatus === 'verified' && (
                        <CheckCircle2 className="h-5 w-5 text-primary" />
                      )}
                    </div>
                    <p className="mt-1 text-sm font-medium text-primary">
                      {data.doctor.doctorProfile?.specialization || 'General Physician'}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge variant="mint">
                        {data.doctor.doctorProfile?.experience ?? 0} years experience
                      </Badge>
                      <Badge variant="lavender">
                        <Award className="mr-1 h-3.5 w-3.5" />
                        {data.doctor.doctorProfile?.qualification || 'MBBS'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-navy">
                  <Stethoscope className="h-4 w-4 text-primary" />
                  About Doctor
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {data.doctor.doctorProfile?.bio ||
                    'Experienced specialist focused on evidence-based care and clear communication.'}
                </p>
              </div>

              {sittingSchedule.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-navy">
                    <Calendar className="h-4 w-4 text-primary" />
                    Sitting Dates & Chamber Hours
                  </h2>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {sittingSchedule.map((item) => (
                      <div
                        key={item.date}
                        className="rounded-xl border border-slate-200/80 bg-lavender-soft/50 px-3.5 py-2.5"
                      >
                        <p className="text-sm font-semibold text-navy">{item.date}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-primary">
                          <Clock className="h-3.5 w-3.5" />
                          {formatTime12h(item.from)} – {formatTime12h(item.to)} ({item.availableCount} open
                          {item.bookedCount > 0 && `, ${item.bookedCount} booked`})
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>

            <Card className="p-6 sm:p-8">
              <div className="mb-6">
                <Badge variant="primary">Time-Slot Booking</Badge>
                <h2 className="mt-2 text-xl font-bold text-navy">Book an Appointment</h2>
                <p className="mt-1 text-sm text-muted">
                  Select a sitting date and available time slot below to reserve your visit.
                </p>
              </div>

              {bookingNotice && (
                <div className="mb-4">
                  <ErrorBanner message={bookingNotice} />
                </div>
              )}

              <SlotPicker slots={data.slots || []} onConfirmSlot={handleConfirmSlot} />
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}

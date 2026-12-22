'use client';

import { Badge, Card, ErrorBanner, LoadingSkeleton } from '@/components/common';
import { SlotPicker } from '@/components/doctors';
import { useAuth } from '@/providers/AuthProvider';
import { doctorsService } from '@/services/doctors.service';
import { DoctorSlot } from '@/types';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Award, CheckCircle2, Stethoscope } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';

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
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link
        href="/doctors"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Doctors
      </Link>

      <div className="mt-6">
        {isLoading ? (
          <LoadingSkeleton className="h-80" />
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
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary-soft text-lg font-bold text-primary">
                    {data.doctor.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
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
            </Card>

            <Card className="p-6 sm:p-8">
              <div className="mb-6">
                <Badge variant="primary">Time-Slot Booking</Badge>
                <h2 className="mt-2 text-xl font-bold text-navy">Available Appointment Slots</h2>
                <p className="mt-1 text-sm text-muted">
                  Select a date and available time slot below to reserve your visit.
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

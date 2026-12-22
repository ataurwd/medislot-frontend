import { Badge, Button, Card } from '@/components/common';
import { User } from '@/types';
import { Award, CheckCircle2, Stethoscope } from 'lucide-react';
import Link from 'next/link';

interface DoctorCardProps {
  doctor: User;
}

export function DoctorCard({ doctor }: DoctorCardProps) {
  const profile = doctor.doctorProfile;
  const initials = doctor.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Card className="flex flex-col justify-between p-6 transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-soft text-sm font-bold text-primary">
              {doctor.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={doctor.avatar} alt={doctor.name} className="h-full w-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-base font-semibold text-navy">{doctor.name}</h3>
                {profile?.verificationStatus === 'verified' && (
                  <CheckCircle2 className="h-4 w-4 text-primary" aria-label="Verified doctor" />
                )}
              </div>
              <p className="text-xs font-medium text-primary">
                {profile?.specialization || 'General Physician'}
              </p>
            </div>
          </div>
          <Badge variant="mint">{profile?.experience ?? 0} yrs exp</Badge>
        </div>

        <div className="mt-4 space-y-2 text-sm text-muted">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 shrink-0 text-primary/80" />
            <span className="truncate">{profile?.qualification || 'MBBS'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4 shrink-0 text-primary/80" />
            <span className="line-clamp-2">
              {profile?.bio || 'Dedicated to patient-centered care and timely consultations.'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <Link href={`/doctors/${doctor._id}`} className="block">
          <Button className="w-full" size="sm">
            Select Time Slot
          </Button>
        </Link>
      </div>
    </Card>
  );
}

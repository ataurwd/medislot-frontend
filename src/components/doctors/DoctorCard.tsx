import { Badge, Button, Card } from '@/components/common';
import { User } from '@/types';
import { ArrowRight, Award, CheckCircle2 } from 'lucide-react';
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
    <Card className="flex flex-col justify-between p-6 transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div>
        {/* Doctor Header */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary/15 bg-primary-soft text-sm font-bold text-primary">
            {doctor.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={doctor.avatar} alt={doctor.name} className="h-full w-full object-cover" />
            ) : (
              initials
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-base font-semibold text-navy">{doctor.name}</h3>
              {profile?.verificationStatus === 'verified' && (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-primary"
                  aria-label="Verified doctor"
                />
              )}
            </div>
            <p className="mt-0.5 truncate text-xs font-medium text-primary">
              {profile?.specialization || 'General Physician'}
            </p>
          </div>
        </div>

        {/* Experience & Qualification Badges */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge variant="mint">{profile?.experience ?? 0} yrs exp</Badge>
          <Badge variant="lavender" className="max-w-full truncate">
            <Award className="mr-1 h-3 w-3 shrink-0" />
            <span className="truncate">{profile?.qualification || 'MBBS'}</span>
          </Badge>
        </div>

        {/* Bio */}
        <p className="mt-3.5 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-muted">
          {profile?.bio || 'Dedicated to patient-centered care and timely consultations.'}
        </p>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <Link href={`/doctors/${doctor._id}`} className="block">
          <Button className="w-full" size="sm">
            Select Time Slot
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}

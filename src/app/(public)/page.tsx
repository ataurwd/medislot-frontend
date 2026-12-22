'use client';

import {
  Badge,
  Button,
  Card,
  DoctorCardSkeleton,
  EmptyState,
  SpecialtyCardSkeleton,
} from '@/components/common';
import { DoctorCard } from '@/components/doctors';
import { useAuth } from '@/providers/AuthProvider';
import { doctorsService } from '@/services/doctors.service';
import { useQuery } from '@tanstack/react-query';
import {
  CalendarCheck,
  Clock,
  MessageSquare,
  Search,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

const STEPS = [
  {
    step: '01',
    title: 'Find Your Doctor',
    description: 'Search verified specialists by name, medical specialty, or experience.',
    bg: 'bg-primary-soft text-primary',
  },
  {
    step: '02',
    title: 'Select a Time Slot',
    description: 'Pick an available date and time slot that fits your schedule—no waiting.',
    bg: 'bg-mint-soft text-mint-dark',
  },
  {
    step: '03',
    title: 'Get Confirmed & Chat',
    description: 'Doctor reviews your request and you can message privately in real time.',
    bg: 'bg-lavender text-primary-dark',
  },
];

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [query, setQuery] = useState('');

  const { data: specialties = [], isLoading: specialtiesLoading } = useQuery({
    queryKey: ['home-specialties'],
    queryFn: () => doctorsService.getSpecialties(),
    retry: false,
  });

  const { data: doctorsData, isLoading: doctorsLoading } = useQuery({
    queryKey: ['home-featured-doctors'],
    queryFn: () => doctorsService.getDoctors({ limit: 3, page: 1 }),
    retry: false,
  });

  const featuredDoctors = doctorsData?.doctors || [];

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/doctors?search=${encodeURIComponent(trimmed)}` : '/doctors');
  };

  return (
    <main className="bg-gradient-to-b from-mint-soft/40 via-background to-lavender/40">
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 lg:pt-16">
        <div className="grid items-center gap-10 rounded-3xl border border-slate-200/70 bg-surface p-6 shadow-sm sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Badge variant="primary">Trusted Healthcare Scheduling</Badge>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-navy sm:text-5xl">
              Your health is our priority.
            </h1>
            <p className="mt-4 max-w-xl text-base text-muted sm:text-lg">
              Better Healthcare, Without the Wait. Discover verified doctors, select an available
              time slot, and manage your appointments effortlessly.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search doctor name or specialty..."
                  className="w-full rounded-full border border-slate-200 bg-background py-3 pl-10 pr-4 text-sm text-navy placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <Button type="submit" size="lg">
                Book Appointment
              </Button>
            </form>
          </div>

          <div className="relative flex justify-center lg:col-span-5">
            <div className="relative flex h-80 w-full max-w-sm items-end justify-center sm:h-96">
              {/* Pastel Mint & Periwinkle Organic Shapes */}
              <div className="absolute left-4 top-6 h-40 w-40 rounded-full bg-mint/75 blur-[1px]" />
              <div className="absolute bottom-0 right-4 h-64 w-72 rounded-[48%_52%_42%_58%/56%_44%_56%_44%] bg-lavender" />

              {/* Small Royal Blue Accent Circle */}
              <span className="absolute right-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-white shadow-md">
                <Stethoscope className="h-4 w-4" />
              </span>

              {/* Generated Doctor Portrait */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-doctor.jpg"
                alt="MediSlot Specialist Doctor"
                className="relative z-10 h-72 w-auto rounded-b-3xl object-contain mix-blend-multiply sm:h-88"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Value Cards */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="bg-lavender-soft/60 p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-navy">Verified Specialists</h2>
            <p className="mt-2 text-sm text-muted">
              Every doctor profile is reviewed and verified before appearing in patient search.
            </p>
          </Card>

          <Card className="bg-surface p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-mint text-mint-dark">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-navy">Real-Time Slot Selection</h2>
            <p className="mt-2 text-sm text-muted">
              Pick the exact date and time that works for you with atomic slot reservation.
            </p>
          </Card>

          <Card className="bg-lavender-soft/60 p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-navy">Private Patient–Doctor Chat</h2>
            <p className="mt-2 text-sm text-muted">
              Communicate directly with your assigned doctor in a secure appointment thread.
            </p>
          </Card>
        </div>
      </section>

      {/* Specialties Grid (Live from Database API) */}
      <section id="specialties" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="mint">Medical Specialties</Badge>
            <h2 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">
              Explore Care by Specialty
            </h2>
          </div>
          <Link href="/doctors" className="text-sm font-medium text-primary hover:underline">
            View all doctors →
          </Link>
        </div>

        <div className="mt-6">
          {specialtiesLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <SpecialtyCardSkeleton key={i} compact />
              ))}
            </div>
          ) : specialties.length === 0 ? (
            <EmptyState
              title="No specialties available yet"
              description="Specialties added by the administrator will appear here."
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
              {specialties.map((spec) => (
                <Link
                  key={spec._id}
                  href={`/doctors?specialty=${encodeURIComponent(spec.name)}`}
                >
                  <Card className="flex flex-col items-center p-5 text-center transition-all hover:-translate-y-0.5 hover:shadow-md">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                      <Stethoscope className="h-5 w-5" />
                    </span>
                    <span className="mt-3 text-sm font-semibold text-navy">{spec.name}</span>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Doctors (Live from Database API) */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="primary">Our Specialists</Badge>
            <h2 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">Featured Doctors</h2>
          </div>
          <Link href="/doctors" className="text-sm font-medium text-primary hover:underline">
            Browse all →
          </Link>
        </div>

        <div className="mt-6">
          {doctorsLoading ? (
            <div className="grid gap-6 md:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <DoctorCardSkeleton key={i} />
              ))}
            </div>
          ) : featuredDoctors.length === 0 ? (
            <EmptyState
              title="No verified doctors yet"
              description="Verified doctors will appear here once approved."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {featuredDoctors.map((doctor) => (
                <DoctorCard key={doctor._id} doctor={doctor} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <Badge variant="lavender">Simple Process</Badge>
          <h2 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">How MediSlot Works</h2>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((item) => (
            <Card key={item.step} className="p-6">
              <span
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${item.bg}`}
              >
                {item.step}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-navy">{item.title}</h3>
              <p className="mt-2 text-sm text-muted">{item.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
        <Card className="flex flex-col items-start justify-between gap-6 bg-lavender p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-navy">Ready to book your visit?</h2>
            <p className="mt-1 text-sm text-muted">
              Choose a doctor and reserve your preferred time slot in under a minute.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {user ? (
              <>
                <Link href="/doctors">
                  <Button size="lg">
                    <CalendarCheck className="h-4 w-4" />
                    Book an Appointment
                  </Button>
                </Link>
                <Link href={`/${user.role}`}>
                  <Button variant="outline" size="lg">
                    Go to Dashboard
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/doctors">
                  <Button size="lg">
                    <CalendarCheck className="h-4 w-4" />
                    Find a Doctor
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="outline" size="lg">
                    Create Account
                  </Button>
                </Link>
              </>
            )}
          </div>
        </Card>
      </section>
    </main>
  );
}

import { Badge, Button, Card } from '@/components/common';
import { CalendarCheck, CheckCircle2, Clock, HeartPulse, MessageSquare, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

const PILLARS = [
  {
    title: 'Verified Medical Professionals',
    description:
      'Every doctor account goes through administrator verification before appearing in public search and accepting bookings.',
    icon: ShieldCheck,
    bg: 'bg-primary-soft text-primary',
  },
  {
    title: 'Zero Double-Booking Guarantee',
    description:
      'Our atomic time-slot reservation ensures that once you pick a sitting time, no one else can claim the same slot.',
    icon: Clock,
    bg: 'bg-mint-soft text-mint-dark',
  },
  {
    title: 'Direct Patient–Doctor Communication',
    description:
      'Each appointment unlocks a private, real-time messaging thread between the patient and their assigned doctor.',
    icon: MessageSquare,
    bg: 'bg-lavender text-primary-dark',
  },
];

export default function AboutPage() {
  return (
    <main className="bg-gradient-to-b from-mint-soft/30 via-background to-lavender/30">
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <Card className="p-8 sm:p-12">
          <Badge variant="primary">About MediSlot</Badge>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Better Healthcare, Without the Wait.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
            MediSlot is a modern healthcare appointment booking and patient–doctor communication
            platform designed to eliminate long clinic queues. Patients can discover verified
            specialists, view exact sitting dates and chamber hours, and reserve a time slot in
            seconds.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/doctors">
              <Button size="lg">
                <CalendarCheck className="h-4 w-4" />
                Find a Doctor
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="outline" size="lg">
                Contact Us
              </Button>
            </Link>
          </div>
        </Card>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title} className="p-6">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${pillar.bg}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-lg font-semibold text-navy">{pillar.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{pillar.description}</p>
              </Card>
            );
          })}
        </div>

        <Card className="mt-10 grid items-center gap-8 bg-lavender p-8 sm:p-10 md:grid-cols-12">
          <div className="md:col-span-8">
            <div className="flex items-center gap-2 text-primary">
              <HeartPulse className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-wide">
                Built for Clarity & Trust
              </span>
            </div>
            <h2 className="mt-2 text-2xl font-bold text-navy">
              Role-Based Care for Patients, Doctors, and Administrators
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-navy">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                Patients browse doctors, select available time slots, and manage bookings.
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                Doctors publish sitting schedules and approve, complete, or message patients.
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                Administrators verify doctors, manage specialties, and oversee platform safety.
              </li>
            </ul>
          </div>
          <div className="flex justify-start md:col-span-4 md:justify-end">
            <Link href="/register">
              <Button size="lg">Get Started Today</Button>
            </Link>
          </div>
        </Card>
      </section>
    </main>
  );
}

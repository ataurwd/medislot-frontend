'use client';

import { Badge, Button, Card } from '@/components/common';
import { StatCard } from '@/components/dashboard';
import { CalendarCheck, CheckCircle2, Clock, Search } from 'lucide-react';
import Link from 'next/link';

export default function PatientOverviewPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Badge variant="primary">Patient Portal</Badge>
          <h1 className="mt-2 text-2xl font-bold text-navy">Dashboard Overview</h1>
        </div>
        <Link href="/doctors">
          <Button>
            <Search className="h-4 w-4" />
            Book New Appointment
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Bookings" value={0} icon={CalendarCheck} tone="primary" />
        <StatCard title="Pending" value={0} icon={Clock} tone="amber" />
        <StatCard title="Approved" value={0} icon={CheckCircle2} tone="mint" />
        <StatCard title="Completed" value={0} icon={CheckCircle2} tone="lavender" />
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-navy">Quick Start</h2>
        <p className="mt-1 text-sm text-muted">
          Find a verified specialist and select an available time slot to schedule your visit.
        </p>
      </Card>
    </div>
  );
}

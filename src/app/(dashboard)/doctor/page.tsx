'use client';

import { Badge, Button, Card } from '@/components/common';
import { StatCard } from '@/components/dashboard';
import { CalendarCheck, CheckCircle2, Clock, Users } from 'lucide-react';
import Link from 'next/link';

export default function DoctorOverviewPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Badge variant="mint">Doctor Portal</Badge>
          <h1 className="mt-2 text-2xl font-bold text-navy">Practice Overview</h1>
        </div>
        <Link href="/doctor/slots">
          <Button>
            <Clock className="h-4 w-4" />
            Manage Time Slots
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Appointments" value={0} icon={CalendarCheck} tone="primary" />
        <StatCard title="Pending Requests" value={0} icon={Clock} tone="amber" />
        <StatCard title="Approved" value={0} icon={CheckCircle2} tone="mint" />
        <StatCard title="Patients" value={0} icon={Users} tone="lavender" />
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-navy">Schedule & Requests</h2>
        <p className="mt-1 text-sm text-muted">
          Publish available time slots so patients can book appointments directly.
        </p>
      </Card>
    </div>
  );
}

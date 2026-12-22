'use client';

import { Badge, Card } from '@/components/common';
import { StatCard } from '@/components/dashboard';
import { CalendarCheck, ShieldCheck, Tags, Users } from 'lucide-react';

export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <Badge variant="lavender">Admin Console</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">Platform Overview</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Users" value={0} icon={Users} tone="primary" />
        <StatCard title="Verified Doctors" value={0} icon={ShieldCheck} tone="mint" />
        <StatCard title="Specialties" value={0} icon={Tags} tone="lavender" />
        <StatCard title="Appointments" value={0} icon={CalendarCheck} tone="amber" />
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-navy">Administration</h2>
        <p className="mt-1 text-sm text-muted">
          Manage users, verify doctors, configure specialties, and monitor platform appointments.
        </p>
      </Card>
    </div>
  );
}

'use client';

import { UserRole } from '@/types';
import {
  CalendarCheck,
  Clock,
  HeartPulse,
  LayoutDashboard,
  MessageSquare,
  Search,
  ShieldCheck,
  Stethoscope,
  Tags,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  patient: [
    { label: 'Overview', href: '/patient', icon: LayoutDashboard },
    { label: 'Find Doctors', href: '/patient/doctors', icon: Search },
    { label: 'My Appointments', href: '/patient/appointments', icon: CalendarCheck },
    { label: 'Messages', href: '/patient/messages', icon: MessageSquare },
    { label: 'My Profile', href: '/patient/profile', icon: UserCog },
  ],
  doctor: [
    { label: 'Overview', href: '/doctor', icon: LayoutDashboard },
    { label: 'My Appointments', href: '/doctor/appointments', icon: CalendarCheck },
    { label: 'Schedule & Slots', href: '/doctor/slots', icon: Clock },
    { label: 'Patient List', href: '/doctor/patients', icon: Users },
    { label: 'Messages', href: '/doctor/messages', icon: MessageSquare },
    { label: 'Profile', href: '/doctor/profile', icon: UserCog },
  ],
  admin: [
    { label: 'Overview', href: '/admin', icon: LayoutDashboard },
    { label: 'User Management', href: '/admin/users', icon: Users },
    { label: 'Doctor Verification', href: '/admin/doctors', icon: ShieldCheck },
    { label: 'Specialties', href: '/admin/specialties', icon: Tags },
    { label: 'Appointments', href: '/admin/appointments', icon: Stethoscope },
  ],
};

interface DashboardSidebarProps {
  role: UserRole;
  isOpen: boolean;
  onClose: () => void;
}

export function DashboardSidebar({ role, isOpen, onClose }: DashboardSidebarProps) {
  const pathname = usePathname();
  const items = NAV_BY_ROLE[role];

  const navContent = (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white">
            <HeartPulse className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight">MediSlot</span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 px-3 py-5">
        {items.map((item) => {
          const Icon = item.icon;
          const isExactRoot = item.href === `/${role}`;
          const isActive = isExactRoot
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{navContent}</aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy/50 backdrop-blur-xs" onClick={onClose} />
          <aside className="relative z-10 w-64 max-w-[80vw]">{navContent}</aside>
        </div>
      )}
    </>
  );
}

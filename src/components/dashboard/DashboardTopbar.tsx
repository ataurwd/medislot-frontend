'use client';

import { Badge, Button } from '@/components/common';
import { useAuth } from '@/providers/AuthProvider';
import { LogOut, Menu } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { NotificationBell } from './NotificationBell';

interface DashboardTopbarProps {
  onOpenSidebar: () => void;
}

export function DashboardTopbar({ onOpenSidebar }: DashboardTopbarProps) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/70 bg-surface/95 px-4 py-3.5 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-navy hover:bg-lavender-soft lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        {user?.avatar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.avatar}
            alt={user.name}
            className="h-9 w-9 rounded-full border border-slate-200 object-cover"
          />
        )}
        <div>
          <p className="text-sm font-semibold text-navy">{user?.name}</p>
          <p className="text-xs text-muted">{user?.email}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <NotificationBell />
        {user?.role && (
          <Badge variant="primary" className="capitalize">
            {user.role}
          </Badge>
        )}
        <Button size="sm" variant="outline" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}

'use client';

import { timeAgo } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { notificationsService } from '@/services/notifications.service';
import { AppNotification } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

// Vercel serverless can't keep websockets open, so we poll for new notifications.
const POLL_INTERVAL_MS = 10_000;

export function NotificationBell() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastSeenId = useRef<string | null | undefined>(undefined);

  const { data } = useQuery({
    // Keyed by user, so one account never shows another account's notifications.
    queryKey: ['notifications', user?._id],
    queryFn: () => notificationsService.getMine(10),
    refetchInterval: POLL_INTERVAL_MS,
    // Keep polling while the tab is hidden too, so the badge is right when the user returns.
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: 'always',
    staleTime: 0,
    retry: false,
  });

  const notifications = data?.notifications || [];
  const unreadCount = data?.meta.unreadCount ?? 0;
  const newestId = data ? (notifications[0]?._id ?? null) : undefined;

  // A new notification means something changed (appointment status, verification, ...).
  // Refetch every other query on the page so the change shows up without a reload.
  useEffect(() => {
    if (newestId === undefined) return; // first load not finished yet
    if (lastSeenId.current !== undefined && newestId !== lastSeenId.current) {
      queryClient.invalidateQueries({ predicate: (query) => query.queryKey[0] !== 'notifications' });
    }
    lastSeenId.current = newestId;
  }, [newestId, queryClient]);

  // Close the dropdown when clicking outside it.
  useEffect(() => {
    if (!open) return;
    const handleClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['notifications'] });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationsService.markAsRead(id),
    onSuccess: refresh,
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationsService.markAllAsRead(),
    onSuccess: refresh,
  });

  const handleSelect = (notification: AppNotification) => {
    if (!notification.isRead) markReadMutation.mutate(notification._id);
    setOpen(false);
    if (notification.link) router.push(notification.link);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative rounded-full p-2 text-navy transition-colors hover:bg-lavender-soft"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200/70 bg-surface shadow-lg sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-semibold text-navy">Notifications</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllMutation.mutate()}
                disabled={markAllMutation.isPending}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline disabled:opacity-60"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all as read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">No notifications yet.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
              {notifications.map((notification) => (
                <li key={notification._id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(notification)}
                    className={`flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-lavender-soft ${
                      notification.isRead ? '' : 'bg-primary-soft/40'
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        notification.isRead ? 'bg-transparent' : 'bg-primary'
                      }`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-navy">{notification.title}</span>
                      <span className="mt-0.5 block text-xs text-muted">{notification.message}</span>
                      <span className="mt-1 block text-[11px] text-muted">{timeAgo(notification.createdAt)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

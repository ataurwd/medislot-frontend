'use client';

import { useAuth } from '@/providers/AuthProvider';
import { HeartPulse } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  const { user } = useAuth();

  return (
    <footer className="border-t border-slate-200/70 bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
              <HeartPulse className="h-4 w-4" />
            </span>
            <span className="text-base font-bold text-navy">MediSlot</span>
          </Link>
          <p className="mt-2 text-sm text-muted">Better Healthcare, Without the Wait.</p>
        </div>

        <div className="flex flex-wrap gap-6 text-sm text-muted">
          <Link href="/doctors" className="hover:text-primary">
            Find Doctors
          </Link>
          <Link href="/specialties" className="hover:text-primary">
            Specialties
          </Link>
          <Link href="/about" className="hover:text-primary">
            About Us
          </Link>
          <Link href="/contact" className="hover:text-primary">
            Contact
          </Link>
          {user ? (
            <Link href={`/${user.role}`} className="hover:text-primary">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="hover:text-primary">
                Sign In
              </Link>
              <Link href="/register" className="hover:text-primary">
                Register
              </Link>
            </>
          )}
        </div>

        <p className="text-xs text-muted">
          &copy; {new Date().getFullYear()} MediSlot. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

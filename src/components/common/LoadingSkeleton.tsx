import { Card } from './Card';

export function LoadingSkeleton({ className = 'h-24 w-full' }: { className?: string }) {
  return <div className={`skeleton-shimmer rounded-xl ${className}`} />;
}

export function DoctorCardSkeleton() {
  return (
    <Card className="flex flex-col justify-between p-6">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="skeleton-shimmer h-12 w-12 shrink-0 rounded-full" />
            <div className="space-y-2">
              <div className="skeleton-shimmer h-4 w-32 rounded-md" />
              <div className="skeleton-shimmer h-3 w-20 rounded-md" />
            </div>
          </div>
          <div className="skeleton-shimmer h-6 w-16 rounded-full" />
        </div>
        <div className="mt-5 space-y-2.5">
          <div className="skeleton-shimmer h-3.5 w-3/4 rounded-md" />
          <div className="skeleton-shimmer h-3.5 w-full rounded-md" />
          <div className="skeleton-shimmer h-3.5 w-2/3 rounded-md" />
        </div>
      </div>
      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="skeleton-shimmer h-9 w-full rounded-full" />
      </div>
    </Card>
  );
}

export function DoctorDetailsSkeleton() {
  return (
    <div className="space-y-8">
      <Card className="p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="skeleton-shimmer h-16 w-16 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2.5">
            <div className="skeleton-shimmer h-6 w-52 rounded-md" />
            <div className="skeleton-shimmer h-4 w-28 rounded-md" />
            <div className="flex gap-2 pt-1">
              <div className="skeleton-shimmer h-6 w-32 rounded-full" />
              <div className="skeleton-shimmer h-6 w-36 rounded-full" />
            </div>
          </div>
        </div>
        <div className="mt-6 space-y-2 border-t border-slate-100 pt-5">
          <div className="skeleton-shimmer h-4 w-28 rounded-md" />
          <div className="skeleton-shimmer h-3.5 w-full rounded-md" />
          <div className="skeleton-shimmer h-3.5 w-4/5 rounded-md" />
        </div>
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="skeleton-shimmer h-4 w-44 rounded-md" />
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-14 rounded-xl" />
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-6 sm:p-8">
        <div className="skeleton-shimmer h-6 w-32 rounded-full" />
        <div className="skeleton-shimmer mt-3 h-6 w-48 rounded-md" />
        <div className="mt-6 flex gap-2">
          <div className="skeleton-shimmer h-9 w-28 rounded-full" />
          <div className="skeleton-shimmer h-9 w-28 rounded-full" />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton-shimmer h-11 rounded-xl" />
          ))}
        </div>
      </Card>
    </div>
  );
}

export function SpecialtyCardSkeleton({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <Card className="flex flex-col items-center p-5">
        <div className="skeleton-shimmer h-12 w-12 rounded-full" />
        <div className="skeleton-shimmer mt-3 h-4 w-20 rounded-md" />
      </Card>
    );
  }
  return (
    <Card className="flex flex-col justify-between p-6">
      <div>
        <div className="skeleton-shimmer h-12 w-12 rounded-full" />
        <div className="skeleton-shimmer mt-4 h-5 w-32 rounded-md" />
        <div className="skeleton-shimmer mt-2 h-3.5 w-full rounded-md" />
        <div className="skeleton-shimmer mt-1.5 h-3.5 w-3/4 rounded-md" />
      </div>
      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="skeleton-shimmer h-9 w-full rounded-full" />
      </div>
    </Card>
  );
}

export function StatCardSkeleton() {
  return (
    <Card className="flex items-center justify-between p-5">
      <div className="space-y-2">
        <div className="skeleton-shimmer h-3 w-24 rounded-md" />
        <div className="skeleton-shimmer h-7 w-12 rounded-md" />
      </div>
      <div className="skeleton-shimmer h-11 w-11 rounded-full" />
    </Card>
  );
}

export function AppointmentCardSkeleton() {
  return (
    <Card className="p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="skeleton-shimmer h-5 w-36 rounded-md" />
            <div className="skeleton-shimmer h-5 w-20 rounded-full" />
          </div>
          <div className="skeleton-shimmer h-3 w-24 rounded-md" />
          <div className="skeleton-shimmer h-4 w-48 rounded-md" />
        </div>
        <div className="flex gap-2">
          <div className="skeleton-shimmer h-8 w-24 rounded-full" />
          <div className="skeleton-shimmer h-8 w-20 rounded-full" />
        </div>
      </div>
    </Card>
  );
}

export function AppointmentRowSkeleton() {
  return (
    <div className="flex items-center justify-between py-3.5">
      <div className="space-y-1.5">
        <div className="skeleton-shimmer h-4 w-36 rounded-md" />
        <div className="skeleton-shimmer h-3 w-44 rounded-md" />
      </div>
      <div className="skeleton-shimmer h-6 w-20 rounded-full" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-slate-100 bg-lavender-soft/60 px-4 py-3">
        <div className="skeleton-shimmer h-4 w-48 rounded-md" />
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 px-4 py-3.5">
            <div className="space-y-1.5">
              <div className="skeleton-shimmer h-4 w-36 rounded-md" />
              <div className="skeleton-shimmer h-3 w-44 rounded-md" />
            </div>
            <div className="flex items-center gap-3">
              <div className="skeleton-shimmer h-7 w-20 rounded-lg" />
              <div className="skeleton-shimmer h-6 w-16 rounded-full" />
              <div className="skeleton-shimmer h-8 w-20 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function ChatWorkspaceSkeleton() {
  return (
    <Card className="grid h-[calc(100vh-220px)] min-h-[540px] overflow-hidden lg:grid-cols-12">
      <div className="flex flex-col border-b border-slate-200/80 lg:col-span-4 lg:border-b-0 lg:border-r">
        <div className="border-b border-slate-100 p-4">
          <div className="skeleton-shimmer h-9 w-full rounded-full" />
        </div>
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-start gap-3 px-4 py-3.5">
              <div className="skeleton-shimmer h-10 w-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="skeleton-shimmer h-4 w-28 rounded-md" />
                <div className="skeleton-shimmer h-3 w-36 rounded-md" />
                <div className="skeleton-shimmer h-3 w-44 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col bg-background/60 lg:col-span-8">
        <div className="flex items-center justify-between border-b border-slate-200/80 bg-surface px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="skeleton-shimmer h-10 w-10 rounded-full" />
            <div className="space-y-1.5">
              <div className="skeleton-shimmer h-4 w-32 rounded-md" />
              <div className="skeleton-shimmer h-3 w-20 rounded-md" />
            </div>
          </div>
          <div className="skeleton-shimmer h-6 w-36 rounded-full" />
        </div>
        <div className="flex-1 space-y-4 p-5">
          <div className="skeleton-shimmer h-12 w-56 rounded-2xl" />
          <div className="ml-auto skeleton-shimmer h-12 w-64 rounded-2xl" />
          <div className="skeleton-shimmer h-12 w-48 rounded-2xl" />
        </div>
        <div className="flex items-center gap-2.5 border-t border-slate-200/80 bg-surface p-3.5">
          <div className="skeleton-shimmer h-10 flex-1 rounded-full" />
          <div className="skeleton-shimmer h-10 w-24 rounded-full" />
        </div>
      </div>
    </Card>
  );
}

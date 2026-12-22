'use client';

import {
  Badge,
  DoctorCardSkeleton,
  EmptyState,
  ErrorBanner,
  Pagination,
} from '@/components/common';
import { DoctorCard, DoctorFilters } from '@/components/doctors';
import { doctorsService } from '@/services/doctors.service';
import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function DoctorsListingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const search = searchParams.get('search') || '';
  const specialty = searchParams.get('specialty') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || '1') || 1;

  const updateParams = (updates: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === '' || (key === 'page' && value === 1)) {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });
    const qs = params.toString();
    router.push(qs ? `/doctors?${qs}` : '/doctors');
  };

  const { data: specialties = [] } = useQuery({
    queryKey: ['specialties'],
    queryFn: () => doctorsService.getSpecialties(),
    retry: false,
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['doctors', { search, specialty, sort, page }],
    queryFn: () => doctorsService.getDoctors({ search, specialty, sort, page, limit: 9 }),
    retry: false,
  });

  const doctors = data?.doctors || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 9, totalPages: 1 };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <Badge variant="primary">Verified Specialists</Badge>
        <h1 className="mt-2 text-3xl font-bold text-navy">Find a Doctor</h1>
        <p className="mt-1 text-sm text-muted">
          Browse verified doctors and select an available time slot for your appointment.
        </p>
      </div>

      <DoctorFilters
        search={search}
        specialty={specialty}
        sort={sort}
        specialties={specialties}
        onApply={(filters) =>
          updateParams({
            search: filters.search,
            specialty: filters.specialty,
            sort: filters.sort,
            page: 1,
          })
        }
        onReset={() => router.push('/doctors')}
      />

      <div className="mt-8">
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <DoctorCardSkeleton key={idx} />
            ))}
          </div>
        ) : isError ? (
          <ErrorBanner
            message={error instanceof Error ? error.message : 'Failed to load doctors'}
            onRetry={() => refetch()}
          />
        ) : doctors.length === 0 ? (
          <EmptyState
            title="No doctors found"
            description="Try adjusting your search keywords or clearing the specialty filter."
          />
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor._id} doctor={doctor} />
              ))}
            </div>

            <div className="mt-10">
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                onPageChange={(nextPage) => updateParams({ page: nextPage })}
              />
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <DoctorCardSkeleton key={idx} />
            ))}
          </div>
        </div>
      }
    >
      <DoctorsListingContent />
    </Suspense>
  );
}

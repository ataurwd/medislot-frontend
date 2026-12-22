'use client';

import {
  Badge,
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
  Pagination,
} from '@/components/common';
import { DoctorCard, DoctorFilters } from '@/components/doctors';
import { doctorsService } from '@/services/doctors.service';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

export default function PatientFindDoctorsPage() {
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const { data: specialties = [] } = useQuery({
    queryKey: ['specialties'],
    queryFn: () => doctorsService.getSpecialties(),
    retry: false,
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['patient-doctors', { search, specialty, sort, page }],
    queryFn: () => doctorsService.getDoctors({ search, specialty, sort, page, limit: 9 }),
    retry: false,
  });

  const doctors = data?.doctors || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 9, totalPages: 1 };

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="primary">Book Consultation</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">Find Doctors</h1>
        <p className="mt-1 text-sm text-muted">
          Choose a verified specialist and pick an available time slot.
        </p>
      </div>

      <DoctorFilters
        search={search}
        specialty={specialty}
        sort={sort}
        specialties={specialties}
        onApply={(filters) => {
          setSearch(filters.search);
          setSpecialty(filters.specialty);
          setSort(filters.sort);
          setPage(1);
        }}
        onReset={() => {
          setSearch('');
          setSpecialty('');
          setSort('newest');
          setPage(1);
        }}
      />

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <LoadingSkeleton key={idx} className="h-56" />
          ))}
        </div>
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Failed to load doctors'}
          onRetry={() => refetch()}
        />
      ) : doctors.length === 0 ? (
        <EmptyState
          title="No doctors matched"
          description="Try clearing your search or specialty filter."
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor._id} doctor={doctor} />
            ))}
          </div>
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

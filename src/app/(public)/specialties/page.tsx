'use client';

import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
} from '@/components/common';
import { doctorsService } from '@/services/doctors.service';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Stethoscope } from 'lucide-react';
import Link from 'next/link';

export default function SpecialtiesPage() {
  const {
    data: specialties = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['public-specialties'],
    queryFn: () => doctorsService.getSpecialties(),
    retry: false,
  });

  return (
    <main className="bg-gradient-to-b from-mint-soft/30 via-background to-lavender/30">
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="max-w-2xl">
          <Badge variant="mint">Medical Departments</Badge>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Medical Specialties
          </h1>
          <p className="mt-3 text-base text-muted">
            Explore our active medical departments and browse verified specialists in each field.
          </p>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <LoadingSkeleton key={i} className="h-44" />
              ))}
            </div>
          ) : isError ? (
            <ErrorBanner
              message={error instanceof Error ? error.message : 'Failed to load specialties'}
              onRetry={() => refetch()}
            />
          ) : specialties.length === 0 ? (
            <EmptyState
              title="No specialties available"
              description="Active medical specialties added by the admin will appear here."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {specialties.map((spec) => (
                <Card
                  key={spec._id}
                  className="flex flex-col justify-between p-6 transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                      <Stethoscope className="h-5 w-5" />
                    </span>
                    <h2 className="mt-4 text-lg font-semibold text-navy">{spec.name}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{spec.description}</p>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <Link href={`/doctors?specialty=${encodeURIComponent(spec.name)}`}>
                      <Button variant="outline" size="sm" className="w-full">
                        View Specialists
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

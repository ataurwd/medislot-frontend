'use client';

import { Badge, Card, EmptyState, ErrorBanner, LoadingSkeleton } from '@/components/common';
import { doctorsService } from '@/services/doctors.service';
import { useQuery } from '@tanstack/react-query';

export default function DoctorPatientsPage() {
  const { data: patients = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['doctor-patients'],
    queryFn: () => doctorsService.getMyPatients(),
    retry: false,
  });

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="mint">Patients</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">My Patient List</h1>
        <p className="mt-1 text-sm text-muted">
          Patients who have scheduled appointments with you.
        </p>
      </div>

      {isLoading ? (
        <LoadingSkeleton className="h-56" />
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Failed to load patients'}
          onRetry={() => refetch()}
        />
      ) : patients.length === 0 ? (
        <EmptyState
          title="No patients yet"
          description="Patients will appear here once they book an appointment with you."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {patients.map((patient) => (
            <Card key={patient._id} className="p-5">
              <h3 className="text-base font-semibold text-navy">{patient.name || 'Patient'}</h3>
              <p className="text-xs text-muted">{patient.email}</p>
              {patient.phone && <p className="text-xs font-medium text-primary">{patient.phone}</p>}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-muted">
                <span>Bookings: {patient.totalAppointments}</span>
                <span>Last: {patient.lastVisitDate}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

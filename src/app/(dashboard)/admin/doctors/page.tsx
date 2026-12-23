'use client';

import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
  Pagination,
} from '@/components/common';
import { AddDoctorForm } from '@/components/doctors';
import { adminService } from '@/services/admin.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, ShieldAlert, UserPlus } from 'lucide-react';
import { useState } from 'react';

export default function AdminDoctorsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-doctors', page],
    queryFn: () => adminService.getAllDoctors(page),
    retry: false,
  });

  const verifyMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'verified' | 'pending' }) =>
      adminService.verifyDoctor(id, status),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['admin-doctors'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : 'Verification failed'),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: string) => adminService.deactivateDoctor(id),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['admin-doctors'] });
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : 'Deactivation failed'),
  });

  const doctors = data?.doctors || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 12, totalPages: 1 };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Badge variant="lavender">Doctor Verification</Badge>
          <h1 className="mt-2 text-2xl font-bold text-navy">Manage Doctors</h1>
        </div>
        {!showAddForm && (
          <Button
            onClick={() => {
              setSuccessMsg('');
              setShowAddForm(true);
            }}
          >
            <UserPlus className="h-4 w-4" />
            Add Doctor
          </Button>
        )}
      </div>

      {successMsg && (
        <div className="rounded-xl border border-mint bg-mint-soft px-4 py-3 text-sm text-mint-dark">
          {successMsg}
        </div>
      )}

      {showAddForm && (
        <AddDoctorForm
          onCreated={(name) => {
            setShowAddForm(false);
            setSuccessMsg(`${name} was added. They can now sign in with the email and password you set.`);
          }}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      {actionError && <ErrorBanner message={actionError} />}

      {isLoading ? (
        <LoadingSkeleton className="h-64" />
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Failed to load doctors'}
          onRetry={() => refetch()}
        />
      ) : doctors.length === 0 ? (
        <EmptyState title="No doctors found" description="Use “Add Doctor” to create a doctor account, or promote a user to doctor." />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {doctors.map((doc) => {
              const isVerified = doc.doctorProfile?.verificationStatus === 'verified';
              return (
                <Card key={doc._id} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-navy">{doc.name}</h3>
                      <p className="text-xs text-muted">{doc.email}</p>
                      <p className="mt-1 text-xs font-medium text-primary">
                        {doc.doctorProfile?.specialization || 'General Care'} &middot;{' '}
                        {doc.doctorProfile?.experience ?? 0} yrs
                      </p>
                    </div>
                    <Badge variant={isVerified ? 'mint' : 'warning'}>
                      {isVerified ? 'Verified' : 'Pending'}
                    </Badge>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    <Button
                      size="sm"
                      variant={isVerified ? 'outline' : 'mint'}
                      isLoading={verifyMutation.isPending}
                      onClick={() =>
                        verifyMutation.mutate({
                          id: doc._id,
                          status: isVerified ? 'pending' : 'verified',
                        })
                      }
                    >
                      {isVerified ? (
                        <>
                          <ShieldAlert className="h-4 w-4" />
                          Set Pending
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          Verify Doctor
                        </>
                      )}
                    </Button>
                    {doc.status === 'active' && (
                      <Button
                        size="sm"
                        variant="danger"
                        isLoading={deactivateMutation.isPending}
                        onClick={() => deactivateMutation.mutate(doc._id)}
                      >
                        Deactivate
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}

'use client';

import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Input,
  LoadingSkeleton,
} from '@/components/common';
import { adminService } from '@/services/admin.service';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const specialtySchema = z.object({
  name: z.string().trim().min(2, 'Specialty name is required').max(60),
  description: z.string().trim().min(5, 'Description is required').max(300),
});

type SpecialtyValues = z.infer<typeof specialtySchema>;

export default function AdminSpecialtiesPage() {
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SpecialtyValues>({
    resolver: zodResolver(specialtySchema),
  });

  const { data: specialties = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-specialties'],
    queryFn: () => adminService.getSpecialties(),
    retry: false,
  });

  const createMutation = useMutation({
    mutationFn: (values: SpecialtyValues) => adminService.createSpecialty(values),
    onSuccess: () => {
      setActionError('');
      reset();
      queryClient.invalidateQueries({ queryKey: ['admin-specialties'] });
      queryClient.invalidateQueries({ queryKey: ['specialties'] });
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : 'Failed to add specialty'),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminService.updateSpecialty(id, { isActive }),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['admin-specialties'] });
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : 'Failed to update specialty'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminService.deleteSpecialty(id),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['admin-specialties'] });
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : 'Failed to delete specialty'),
  });

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="lavender">Catalog</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">Medical Specialties</h1>
      </div>

      {actionError && <ErrorBanner message={actionError} />}

      <Card className="p-6">
        <h2 className="text-base font-semibold text-navy">Add Specialty</h2>
        <form
          onSubmit={handleSubmit((values) => createMutation.mutate(values))}
          className="mt-4 grid gap-4 sm:grid-cols-3 sm:items-end"
        >
          <Input label="Name" placeholder="e.g. Cardiology" error={errors.name?.message} {...register('name')} />
          <Input
            label="Description"
            placeholder="Heart and cardiovascular care"
            error={errors.description?.message}
            {...register('description')}
          />
          <Button type="submit" isLoading={createMutation.isPending}>
            <Plus className="h-4 w-4" />
            Add Specialty
          </Button>
        </form>
      </Card>

      {isLoading ? (
        <LoadingSkeleton className="h-48" />
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Failed to load specialties'}
          onRetry={() => refetch()}
        />
      ) : specialties.length === 0 ? (
        <EmptyState title="No specialties yet" description="Add your first medical specialty above." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {specialties.map((spec) => (
            <Card key={spec._id} className="flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-navy">{spec.name}</h3>
                  <Badge variant={spec.isActive ? 'mint' : 'neutral'}>
                    {spec.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-muted">{spec.description}</p>
              </div>
              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleMutation.mutate({ id: spec._id, isActive: !spec.isActive })}
                >
                  {spec.isActive ? 'Deactivate' : 'Activate'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => deleteMutation.mutate(spec._id)}
                  aria-label="Delete specialty"
                >
                  <Trash2 className="h-4 w-4 text-rose-600" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

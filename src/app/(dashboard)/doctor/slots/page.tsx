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
import { slotsService } from '@/services/slots.service';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const createSlotSchema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Select a valid date'),
    startAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter start time'),
    endAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter end time'),
  })
  .refine((data) => data.endAt > data.startAt, {
    message: 'End time must be after start time',
    path: ['endAt'],
  });

type CreateSlotValues = z.infer<typeof createSlotSchema>;

export default function DoctorSlotsPage() {
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateSlotValues>({
    resolver: zodResolver(createSlotSchema),
  });

  const { data: slots = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['doctor-slots'],
    queryFn: () => slotsService.getMySlots(),
    retry: false,
  });

  const createMutation = useMutation({
    mutationFn: (values: CreateSlotValues) => slotsService.createSlot(values),
    onSuccess: () => {
      setActionError('');
      reset();
      queryClient.invalidateQueries({ queryKey: ['doctor-slots'] });
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : 'Unable to create slot');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (slotId: string) => slotsService.deleteSlot(slotId),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['doctor-slots'] });
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : 'Unable to delete slot');
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="mint">Schedule Management</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">Available Time Slots</h1>
        <p className="mt-1 text-sm text-muted">
          Create date and time slots that patients can select to book appointments.
        </p>
      </div>

      {actionError && <ErrorBanner message={actionError} />}

      <Card className="p-6">
        <h2 className="text-base font-semibold text-navy">Add New Time Slot</h2>
        <form
          onSubmit={handleSubmit((values) => createMutation.mutate(values))}
          className="mt-4 grid gap-4 sm:grid-cols-4 sm:items-end"
        >
          <Input label="Date" type="date" error={errors.date?.message} {...register('date')} />
          <Input label="Start Time" type="time" error={errors.startAt?.message} {...register('startAt')} />
          <Input label="End Time" type="time" error={errors.endAt?.message} {...register('endAt')} />
          <Button type="submit" isLoading={createMutation.isPending}>
            <Plus className="h-4 w-4" />
            Add Slot
          </Button>
        </form>
      </Card>

      {isLoading ? (
        <LoadingSkeleton className="h-48" />
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Failed to load slots'}
          onRetry={() => refetch()}
        />
      ) : slots.length === 0 ? (
        <EmptyState
          title="No time slots created"
          description="Use the form above to publish your first available appointment slot."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {slots.map((slot) => (
            <Card key={slot._id} className="flex items-center justify-between p-4">
              <div className="space-y-1">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-navy">
                  <Calendar className="h-4 w-4 text-primary" />
                  {slot.date}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <Clock className="h-3.5 w-3.5 text-primary/70" />
                  {slot.startAt} – {slot.endAt}
                </p>
                <Badge variant={slot.status === 'Available' ? 'mint' : 'lavender'}>
                  {slot.status}
                </Badge>
              </div>

              {slot.status === 'Available' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => deleteMutation.mutate(slot._id)}
                  isLoading={deleteMutation.isPending}
                  aria-label="Delete slot"
                >
                  <Trash2 className="h-4 w-4 text-rose-600" />
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

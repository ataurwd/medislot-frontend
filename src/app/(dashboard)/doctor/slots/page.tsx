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
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const createScheduleSchema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Select a valid date'),
    startAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter start time'),
    endAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter end time'),
    slotDurationMinutes: z.coerce.number().int().min(0).max(240),
  })
  .refine((data) => data.endAt > data.startAt, {
    message: 'End time must be after start time',
    path: ['endAt'],
  });

type CreateScheduleValues = z.infer<typeof createScheduleSchema>;

function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${mStr} ${suffix}`;
}

export default function DoctorSlotsPage() {
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateScheduleValues>({
    resolver: zodResolver(createScheduleSchema),
    defaultValues: {
      slotDurationMinutes: 30,
    },
  });

  const { data: slots = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['doctor-slots'],
    queryFn: () => slotsService.getMySlots(),
    retry: false,
  });

  const createMutation = useMutation({
    mutationFn: (values: CreateScheduleValues) => slotsService.createBatchSlots(values),
    onSuccess: (created) => {
      setActionError('');
      setActionSuccess(`Published ${created.length} time slot(s) for patients to book.`);
      reset({ date: '', startAt: '', endAt: '', slotDurationMinutes: 30 });
      queryClient.invalidateQueries({ queryKey: ['doctor-slots'] });
    },
    onError: (err) => {
      setActionSuccess('');
      setActionError(err instanceof Error ? err.message : 'Unable to create schedule');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (slotId: string) => slotsService.deleteSlot(slotId),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['doctor-slots'] });
    },
    onError: (err) => {
      setActionSuccess('');
      setActionError(err instanceof Error ? err.message : 'Unable to delete slot');
    },
  });

  const groupedByDate = useMemo(() => {
    const map = new Map<string, typeof slots>();
    for (const slot of slots) {
      const list = map.get(slot.date) || [];
      list.push(slot);
      map.set(slot.date, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [slots]);

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="mint">Chamber Schedule</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">Sitting Hours & Time Slots</h1>
        <p className="mt-1 text-sm text-muted">
          Set which date and from what time to what time you will sit. MediSlot automatically
          generates bookable slots for patients.
        </p>
      </div>

      {actionError && <ErrorBanner message={actionError} />}
      {actionSuccess && (
        <div className="rounded-xl border border-mint bg-mint-soft px-4 py-3 text-sm font-medium text-mint-dark">
          {actionSuccess}
        </div>
      )}

      <Card className="p-6">
        <h2 className="text-base font-semibold text-navy">Publish Sitting Schedule</h2>
        <form
          onSubmit={handleSubmit((values) => createMutation.mutate(values))}
          className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
        >
          <Input label="Sitting Date" type="date" error={errors.date?.message} {...register('date')} />
          <Input
            label="From Time"
            type="time"
            error={errors.startAt?.message}
            {...register('startAt')}
          />
          <Input
            label="To Time"
            type="time"
            error={errors.endAt?.message}
            {...register('endAt')}
          />
          <div>
            <label
              htmlFor="slot-duration"
              className="mb-1.5 block text-sm font-medium text-navy"
            >
              Slot Duration
            </label>
            <select
              id="slot-duration"
              className="w-full rounded-lg border border-slate-300 bg-surface px-3.5 py-2 text-sm text-navy focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              {...register('slotDurationMinutes')}
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>1 hour</option>
              <option value={0}>Single full block</option>
            </select>
          </div>
          <Button type="submit" isLoading={createMutation.isPending}>
            <Plus className="h-4 w-4" />
            Publish Slots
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
      ) : groupedByDate.length === 0 ? (
        <EmptyState
          title="No sitting schedule published"
          description="Select a date and sitting hours above to publish your availability."
        />
      ) : (
        <div className="space-y-4">
          {groupedByDate.map(([date, daySlots]) => (
            <Card key={date} className="p-5">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="flex items-center gap-2 text-base font-semibold text-navy">
                  <Calendar className="h-4 w-4 text-primary" />
                  {date}
                </h3>
                <Badge variant="lavender">{daySlots.length} slot(s)</Badge>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {daySlots.map((slot) => (
                  <div
                    key={slot._id}
                    className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-background px-3.5 py-2.5"
                  >
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-medium text-navy">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        {formatTime12h(slot.startAt)} – {formatTime12h(slot.endAt)}
                      </p>
                      <Badge
                        variant={slot.status === 'Available' ? 'mint' : 'lavender'}
                        className="mt-1"
                      >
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
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

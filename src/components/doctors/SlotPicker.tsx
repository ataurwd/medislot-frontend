'use client';

import { Button, EmptyState } from '@/components/common';
import { formatTime12h } from '@/lib/format';
import { DoctorSlot } from '@/types';
import { Calendar, Clock } from 'lucide-react';
import { useMemo, useState } from 'react';

interface SlotPickerProps {
  slots: DoctorSlot[];
  onConfirmSlot: (slot: DoctorSlot) => void;
  isSubmitting?: boolean;
}

/**
 * Two-step slot picker: 1) choose a date, 2) choose a time on that date.
 * Booked slots stay visible but disabled, so patients can see they are already taken.
 * When the user clicks "Book", we pass the chosen slot to the parent.
 */
export function SlotPicker({ slots, onConfirmSlot, isSubmitting = false }: SlotPickerProps) {
  const sortedSlots = useMemo(
    () =>
      [...slots].sort((a, b) => a.date.localeCompare(b.date) || a.startAt.localeCompare(b.startAt)),
    [slots]
  );

  const dates = useMemo(
    () => Array.from(new Set(sortedSlots.map((slot) => slot.date))),
    [sortedSlots]
  );

  // Open the first date that still has a free slot (or the first date if all are booked).
  const firstOpenDate =
    sortedSlots.find((slot) => slot.status === 'Available')?.date || dates[0] || '';

  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');

  const activeDate = dates.includes(selectedDate) ? selectedDate : firstOpenDate;
  const slotsForDate = sortedSlots.filter((slot) => slot.date === activeDate);
  // A slot that got booked while selected (e.g. after a refetch) is no longer a valid choice.
  const selectedSlot =
    sortedSlots.find((slot) => slot._id === selectedSlotId && slot.status === 'Available') || null;

  if (sortedSlots.length === 0) {
    return (
      <EmptyState
        title="No time slots yet"
        description="This doctor has not published sitting dates yet. Please check back later."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-navy">
          <Calendar className="h-4 w-4 text-primary" />
          1. Select Sitting Date
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {dates.map((date) => {
            const isActive = date === activeDate;
            const isFull = sortedSlots.every((slot) => slot.date !== date || slot.status === 'Booked');
            return (
              <button
                key={date}
                type="button"
                onClick={() => {
                  setSelectedDate(date);
                  setSelectedSlotId('');
                }}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-primary bg-primary text-white'
                    : 'border-slate-200 bg-surface text-navy hover:bg-lavender-soft'
                }`}
              >
                {date}
                {isFull && <span className="ml-1.5 text-xs opacity-80">(Full)</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-navy">
          <Clock className="h-4 w-4 text-primary" />
          2. Select Available Time
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {slotsForDate.map((slot) => {
            const isBooked = slot.status === 'Booked';
            const isSelected = !isBooked && slot._id === selectedSlotId;
            return (
              <button
                key={slot._id}
                type="button"
                disabled={isBooked}
                onClick={() => setSelectedSlotId(slot._id)}
                title={isBooked ? 'This time slot is already booked' : undefined}
                className={`rounded-xl border px-3 py-2.5 text-center text-sm font-medium transition-all ${
                  isBooked
                    ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                    : isSelected
                      ? 'border-primary bg-primary-soft text-primary ring-2 ring-primary/30'
                      : 'border-slate-200 bg-surface text-navy hover:border-primary/40 hover:bg-lavender-soft'
                }`}
              >
                <span className={isBooked ? 'line-through' : ''}>
                  {formatTime12h(slot.startAt)} – {formatTime12h(slot.endAt)}
                </span>
                {isBooked && (
                  <span className="mt-0.5 block text-[11px] font-semibold uppercase tracking-wide text-rose-500">
                    Already booked
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {slotsForDate.length > 0 && slotsForDate.every((slot) => slot.status === 'Booked') && (
          <p className="mt-3 text-sm text-muted">All time slots on this date are booked. Please pick another date.</p>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          {selectedSlot
            ? `Selected: ${selectedSlot.date} (${formatTime12h(selectedSlot.startAt)} – ${formatTime12h(selectedSlot.endAt)})`
            : 'Choose a date and time slot to continue.'}
        </p>
        <Button
          disabled={!selectedSlot}
          isLoading={isSubmitting}
          onClick={() => selectedSlot && onConfirmSlot(selectedSlot)}
        >
          Book Selected Time
        </Button>
      </div>
    </div>
  );
}

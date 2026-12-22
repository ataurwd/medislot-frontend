'use client';

import { Button, EmptyState } from '@/components/common';
import { DoctorSlot } from '@/types';
import { Calendar, Clock } from 'lucide-react';
import { useMemo, useState } from 'react';

interface SlotPickerProps {
  slots: DoctorSlot[];
  onConfirmSlot: (slot: DoctorSlot) => void;
  isSubmitting?: boolean;
}

function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${mStr} ${suffix}`;
}

export function SlotPicker({ slots, onConfirmSlot, isSubmitting = false }: SlotPickerProps) {
  const availableSlots = useMemo(
    () => slots.filter((slot) => slot.status === 'Available'),
    [slots]
  );

  const dates = useMemo(
    () => Array.from(new Set(availableSlots.map((slot) => slot.date))).sort(),
    [availableSlots]
  );

  const [selectedDate, setSelectedDate] = useState<string>(dates[0] || '');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');

  const activeDate = dates.includes(selectedDate) ? selectedDate : dates[0] || '';
  const slotsForDate = availableSlots.filter((slot) => slot.date === activeDate);
  const selectedSlot = availableSlots.find((slot) => slot._id === selectedSlotId) || null;

  if (availableSlots.length === 0) {
    return (
      <EmptyState
        title="No available time slots"
        description="This doctor has not published open sitting dates yet. Please check back later."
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
            const isSelected = slot._id === selectedSlotId;
            return (
              <button
                key={slot._id}
                type="button"
                onClick={() => setSelectedSlotId(slot._id)}
                className={`rounded-xl border px-3 py-2.5 text-center text-sm font-medium transition-all ${
                  isSelected
                    ? 'border-primary bg-primary-soft text-primary ring-2 ring-primary/30'
                    : 'border-slate-200 bg-surface text-navy hover:border-primary/40 hover:bg-lavender-soft'
                }`}
              >
                {formatTime12h(slot.startAt)} – {formatTime12h(slot.endAt)}
              </button>
            );
          })}
        </div>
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

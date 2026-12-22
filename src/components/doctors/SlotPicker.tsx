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
        description="This doctor has not published open appointment slots yet. Please check back later."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-navy">
          <Calendar className="h-4 w-4 text-primary" />
          1. Select Date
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
          2. Select Time Slot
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
                {slot.startAt} – {slot.endAt}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
        <p className="text-sm text-muted">
          {selectedSlot
            ? `Selected: ${selectedSlot.date} (${selectedSlot.startAt} – ${selectedSlot.endAt})`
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

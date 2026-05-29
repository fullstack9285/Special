"use client";

import { TimeSlot, DaySlots } from "@/data/tutors";

interface BookingSlotsProps {
  availability: DaySlots[];
  selectedSlot: { date: string; slot: TimeSlot } | null;
  onSelectSlot: (date: string, slot: TimeSlot) => void;
  noAvailabilityText?: string;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatTimeRange(start: string, end: string): string {
  return `${start} – ${end}`;
}

export default function BookingSlots({
  availability,
  selectedSlot,
  onSelectSlot,
  noAvailabilityText = "No available slots",
}: BookingSlotsProps) {
  // Filter to only days that have at least one available slot
  const daysWithSlots = availability
    .map((day) => ({
      ...day,
      slots: day.slots.filter((slot) => slot.available),
    }))
    .filter((day) => day.slots.length > 0);

  if (daysWithSlots.length === 0) {
    return (
      <div className="rounded-lg bg-gray-50 px-6 py-10 text-center">
        <p className="text-base text-gray-500">{noAvailabilityText}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {daysWithSlots.map((day) => (
        <div key={day.date}>
          <h3 className="mb-3 text-base font-medium text-gray-900">
            {formatDate(day.date)}
          </h3>
          <div className="flex flex-wrap gap-2">
            {day.slots.map((slot) => {
              const isSelected =
                selectedSlot?.date === day.date &&
                selectedSlot?.slot.id === slot.id;

              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => onSelectSlot(day.date, slot)}
                  className={`rounded-lg border px-4 py-2 min-h-[44px] text-sm transition-colors ${
                    isSelected
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"
                  }`}
                >
                  {formatTimeRange(slot.startTime, slot.endTime)}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

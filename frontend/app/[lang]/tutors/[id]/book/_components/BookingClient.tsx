"use client";

import { useState } from "react";
import Link from "next/link";
import { Tutor, TimeSlot } from "@/data/tutors";
import BookingSlots from "@/components/features/BookingSlots";

interface BookingClientProps {
  tutor: Tutor;
  lang: string;
  dictionary: Record<string, any>;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function BookingClient({
  tutor,
  lang,
  dictionary,
}: BookingClientProps) {
  const [selectedSlot, setSelectedSlot] = useState<{
    date: string;
    slot: TimeSlot;
  } | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const handleSelectSlot = (date: string, slot: TimeSlot) => {
    setSelectedSlot({ date, slot });
  };

  const handleConfirm = () => {
    if (selectedSlot) {
      setConfirmed(true);
    }
  };

  if (confirmed && selectedSlot) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-8 md:py-12">
        <div className="mx-auto max-w-lg rounded-2xl border border-gray-100 bg-white p-8 shadow-sm text-center">
          <div className="mb-6 flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-green-100">
            <svg
              className="h-8 w-8 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 12.75l6 6 9-13.5"
              />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {dictionary.booking?.bookingConfirmed ?? "Booking Confirmed"}
          </h1>
          <p className="text-gray-600 mb-6">
            {dictionary.booking?.bookingDetails ??
              "Your session has been booked successfully"}
          </p>

          <div className="space-y-3 rounded-xl bg-gray-50 p-6 text-left mb-8">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Tutor</span>
              <span className="text-sm font-medium text-gray-900">
                {tutor.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Date</span>
              <span className="text-sm font-medium text-gray-900">
                {formatDate(selectedSlot.date)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Time</span>
              <span className="text-sm font-medium text-gray-900">
                {selectedSlot.slot.startTime} – {selectedSlot.slot.endTime}
              </span>
            </div>
          </div>

          <Link
            href={`/${lang}/tutors`}
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 min-h-[44px] text-base font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            ← {dictionary.common?.back ?? "Back"} to tutors
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 md:py-12">
      <div className="mb-8">
        <Link
          href={`/${lang}/tutors/${tutor.id}`}
          className="inline-flex items-center min-h-[44px] text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
        >
          ← {dictionary.common?.back ?? "Back"}
        </Link>
      </div>

      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
        {dictionary.booking?.title ?? "Book a Session"}
      </h1>
      <p className="text-base text-gray-600 mb-8">
        {dictionary.booking?.selectSlot ?? "Select a time slot"} —{" "}
        <span className="font-medium text-gray-900">{tutor.name}</span>
      </p>

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm mb-8">
        <BookingSlots
          availability={tutor.availability}
          selectedSlot={selectedSlot}
          onSelectSlot={handleSelectSlot}
          noAvailabilityText={dictionary.profile?.noAvailability}
        />
      </div>

      <button
        type="button"
        onClick={handleConfirm}
        disabled={!selectedSlot}
        className={`inline-flex items-center justify-center rounded-xl px-6 py-3 min-h-[44px] text-base font-medium shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
          selectedSlot
            ? "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 cursor-pointer"
            : "bg-gray-200 text-gray-400 cursor-not-allowed"
        }`}
      >
        {dictionary.booking?.confirmBooking ?? "Confirm Booking"}
      </button>
    </div>
  );
}

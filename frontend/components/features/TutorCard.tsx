import Link from "next/link";
import { Star } from "lucide-react";
import { Tutor } from "@/data/tutors";

interface TutorCardProps {
  tutor: Tutor;
  lang: string;
  perHourLabel?: string;
}

export default function TutorCard({ tutor, lang, perHourLabel = "/hr" }: TutorCardProps) {
  const displayName =
    tutor.name.length > 30 ? tutor.name.slice(0, 30) + "…" : tutor.name;

  const primarySubject = tutor.subjects[0] ?? "";

  return (
    <Link
      href={`/${lang}/tutors/${tutor.id}`}
      className="block rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md cursor-pointer"
    >
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
          {tutor.avatar}
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-medium text-gray-900">
            {displayName}
          </h3>
          <p className="text-base text-gray-500">{primarySubject}</p>
        </div>
      </div>

      {/* Bottom row: rating + price */}
      <div className="mt-3 flex items-center justify-between">
        <span className="flex items-center gap-1 text-base text-gray-700">
          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          {tutor.rating.toFixed(1)}
        </span>
        <span className="text-base font-medium text-gray-900">
          {tutor.hourlyRate} AZN{perHourLabel}
        </span>
      </div>
    </Link>
  );
}

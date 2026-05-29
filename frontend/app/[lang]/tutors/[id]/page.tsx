import Link from "next/link";
import { Star } from "lucide-react";
import { getTutorById } from "@/data/tutors";
import { getDictionary, Locale } from "@/lib/i18n";
import BioSection from "./_components/BioSection";

export default async function TutorProfilePage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang, id } = await params;
  const dictionary = await getDictionary(lang as Locale);
  const tutor = getTutorById(id);

  if (!tutor) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-900">
          Tutor not found
        </h1>
        <Link
          href={`/${lang}/tutors`}
          className="mt-4 inline-flex items-center justify-center min-h-[44px] text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
        >
          ← {dictionary.common?.back ?? "Back"}
        </Link>
      </div>
    );
  }

  const initials = tutor.avatar;
  const formattedRate = `${tutor.hourlyRate.toFixed(2)} ${tutor.currency}`;
  const filledStars = Math.round(tutor.rating);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 md:py-12">
      {/* Two-column layout at md+ */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Left column: Profile info */}
        <div className="space-y-8">
          {/* Header: Avatar + Name */}
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 md:h-20 md:w-20 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-lg md:text-xl font-bold text-indigo-700">
              {initials}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              {tutor.name}
            </h1>
          </div>

          {/* Bio */}
          <section>
            <h2 className="mb-3 text-lg font-semibold text-gray-900">
              {dictionary.profile.bio}
            </h2>
            <BioSection
              bio={tutor.bio}
              readMoreLabel={dictionary.profile.readMore}
            />
          </section>

          {/* Subjects */}
          <section>
            <h2 className="mb-3 text-lg font-semibold text-gray-900">
              {dictionary.profile.subjects}
            </h2>
            <div className="flex flex-wrap gap-2">
              {tutor.subjects.map((subject) => (
                <span
                  key={subject}
                  className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700"
                >
                  {subject}
                </span>
              ))}
            </div>
          </section>

          {/* Rate */}
          <section>
            <h2 className="mb-2 text-lg font-semibold text-gray-900">
              {dictionary.tutors.filterByPrice ?? "Rate"}
            </h2>
            <p className="text-xl font-semibold text-gray-900">
              {formattedRate}
              <span className="text-sm font-normal text-gray-500">
                {dictionary.tutors.perHour}
              </span>
            </p>
          </section>

          {/* Rating */}
          <section>
            <h2 className="mb-2 text-lg font-semibold text-gray-900">
              {dictionary.profile.rating}
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-xl font-semibold text-gray-900">
                {tutor.rating.toFixed(1)}
              </span>
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < filledStars
                        ? "fill-yellow-400 text-yellow-400"
                        : "fill-gray-200 text-gray-200"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-500">
                ({tutor.reviewCount})
              </span>
            </div>
          </section>

          {/* Experience */}
          <section>
            <h2 className="mb-2 text-lg font-semibold text-gray-900">
              {dictionary.profile.experience}
            </h2>
            <p className="text-base text-gray-700">
              {tutor.experience} {dictionary.profile.yearsExperience}
            </p>
          </section>

          {/* Book Session CTA */}
          <Link
            href={`/${lang}/tutors/${tutor.id}/book`}
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 min-h-[44px] text-base font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            {dictionary.profile.bookSession}
          </Link>
        </div>

        {/* Right column: Availability */}
        <div>
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              {dictionary.profile.availability}
            </h2>

            {tutor.availability.length === 0 ? (
              <p className="text-base text-gray-500">
                {dictionary.profile.noAvailability}
              </p>
            ) : (
              <div className="space-y-4">
                {tutor.availability.map((daySlot) => (
                  <div key={daySlot.date}>
                    <h3 className="mb-2 text-sm font-semibold text-gray-800">
                      {formatDate(daySlot.date)}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {daySlot.slots.map((slot) => (
                        <span
                          key={slot.id}
                          className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-700"
                        >
                          {slot.startTime} – {slot.endTime}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

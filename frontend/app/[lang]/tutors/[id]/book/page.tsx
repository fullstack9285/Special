import Link from "next/link";
import { getTutorById } from "@/data/tutors";
import { getDictionary, Locale } from "@/lib/i18n";
import BookingClient from "./_components/BookingClient";

export default async function BookingPage({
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

  return (
    <BookingClient
      tutor={tutor}
      lang={lang}
      dictionary={dictionary}
    />
  );
}

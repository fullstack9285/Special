import { tutors } from "@/data/tutors";
import TutorCard from "@/components/features/TutorCard";

interface FeaturedTutorsProps {
  lang: string;
  dictionary: any;
}

export default function FeaturedTutors({ lang, dictionary }: FeaturedTutorsProps) {
  const featuredTutors = [...tutors]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 6);

  return (
    <section className="py-16 md:py-24">
      <div className="container-page">
        <div className="mb-12 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
            {dictionary.tutors.title}
          </h2>
          <p className="mt-3 text-base text-gray-500 max-w-xl mx-auto">
            {dictionary.tutors.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredTutors.map((tutor) => (
            <TutorCard
              key={tutor.id}
              tutor={tutor}
              lang={lang}
              perHourLabel={dictionary.tutors.perHour}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

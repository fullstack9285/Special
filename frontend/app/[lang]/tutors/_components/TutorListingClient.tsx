"use client";

import { useState, useMemo } from "react";
import { tutors, getAllSubjects, getMaxPrice, FilterState } from "@/data/tutors";
import SearchInput from "@/components/features/SearchInput";
import FilterSystem from "@/components/features/FilterSystem";
import TutorCard from "@/components/features/TutorCard";

interface TutorListingClientProps {
  lang: string;
  dictionary: any;
}

export default function TutorListingClient({
  lang,
  dictionary,
}: TutorListingClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterState>({
    subjects: [],
    priceRange: [0, getMaxPrice()],
    minRating: 0,
  });

  const subjects = useMemo(() => getAllSubjects(), []);
  const maxPrice = useMemo(() => getMaxPrice(), []);

  const filteredTutors = useMemo(() => {
    return tutors.filter((tutor) => {
      // Search: case-insensitive substring match on name and subjects
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const nameMatch = tutor.name.toLowerCase().includes(query);
        const subjectMatch = tutor.subjects.some((s) =>
          s.toLowerCase().includes(query)
        );
        if (!nameMatch && !subjectMatch) return false;
      }

      // Filter: subjects (AND with other filters, OR within subjects)
      if (filters.subjects.length > 0) {
        const hasMatchingSubject = tutor.subjects.some((s) =>
          filters.subjects.includes(s)
        );
        if (!hasMatchingSubject) return false;
      }

      // Filter: price range
      if (
        tutor.hourlyRate < filters.priceRange[0] ||
        tutor.hourlyRate > filters.priceRange[1]
      ) {
        return false;
      }

      // Filter: minimum rating
      if (filters.minRating > 0 && tutor.rating < filters.minRating) {
        return false;
      }

      return true;
    });
  }, [searchQuery, filters]);

  const t = dictionary.tutors;

  return (
    <div className="container-page py-8">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
          {t.title}
        </h1>
        <p className="mt-1 text-base text-gray-500">{t.subtitle}</p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={t.searchPlaceholder}
        />
      </div>

      {/* Filters + Grid */}
      <div className="flex flex-col gap-6 md:flex-row">
        {/* Filter sidebar */}
        <div className="w-full shrink-0 md:w-60 lg:w-64">
          <FilterSystem
            subjects={subjects}
            maxPrice={maxPrice}
            filters={filters}
            onFilterChange={setFilters}
            dictionary={t}
          />
        </div>

        {/* Tutor grid or empty state */}
        <div className="flex-1">
          {filteredTutors.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredTutors.map((tutor) => (
                <TutorCard
                  key={tutor.id}
                  tutor={tutor}
                  lang={lang}
                  perHourLabel={t.perHour}
                />
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center rounded-xl border border-gray-100 bg-gray-50 px-6 py-16">
              <p className="text-center text-base text-gray-500">
                {t.noResults}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

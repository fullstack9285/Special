"use client";

import { useState } from "react";
import { SlidersHorizontal, Star, X } from "lucide-react";
import { FilterState } from "@/data/tutors";

interface FilterSystemProps {
  subjects: string[];
  maxPrice: number;
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  dictionary: any;
}

export default function FilterSystem({
  subjects,
  maxPrice,
  filters,
  onFilterChange,
  dictionary,
}: FilterSystemProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSubjectToggle = (subject: string) => {
    const updated = filters.subjects.includes(subject)
      ? filters.subjects.filter((s) => s !== subject)
      : [...filters.subjects, subject];
    onFilterChange({ ...filters, subjects: updated });
  };

  const handleMinPriceChange = (value: string) => {
    const min = Math.max(0, Math.min(Number(value) || 0, filters.priceRange[1]));
    onFilterChange({ ...filters, priceRange: [min, filters.priceRange[1]] });
  };

  const handleMaxPriceChange = (value: string) => {
    const max = Math.min(maxPrice, Math.max(Number(value) || 0, filters.priceRange[0]));
    onFilterChange({ ...filters, priceRange: [filters.priceRange[0], max] });
  };

  const handleRatingSelect = (rating: number) => {
    const newRating = filters.minRating === rating ? 0 : rating;
    onFilterChange({ ...filters, minRating: newRating });
  };

  const handleClearAll = () => {
    onFilterChange({ subjects: [], priceRange: [0, maxPrice], minRating: 0 });
  };

  const hasActiveFilters =
    filters.subjects.length > 0 ||
    filters.priceRange[0] > 0 ||
    filters.priceRange[1] < maxPrice ||
    filters.minRating > 0;

  const filterContent = (
    <div className="space-y-6">
      {/* Subject Filter */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">
          {dictionary.filterBySubject}
        </h3>
        <div className="space-y-2">
          {subjects.map((subject) => (
            <label
              key={subject}
              className="flex items-center gap-3 cursor-pointer group min-h-[44px] py-1"
            >
              <input
                type="checkbox"
                checked={filters.subjects.includes(subject)}
                onChange={() => handleSubjectToggle(subject)}
                className="w-5 h-5 rounded border-gray-300 text-gray-900 focus:ring-gray-900 focus:ring-offset-0"
              />
              <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                {subject}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Price Range Filter */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">
          {dictionary.filterByPrice}
        </h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            max={filters.priceRange[1]}
            step={1}
            value={filters.priceRange[0]}
            onChange={(e) => handleMinPriceChange(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            aria-label="Minimum price"
          />
          <span className="text-gray-400 text-sm shrink-0">–</span>
          <input
            type="number"
            min={filters.priceRange[0]}
            max={maxPrice}
            step={1}
            value={filters.priceRange[1]}
            onChange={(e) => handleMaxPriceChange(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            aria-label="Maximum price"
          />
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Rating Filter */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">
          {dictionary.filterByRating}
        </h3>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => handleRatingSelect(rating)}
              className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded transition-colors hover:bg-gray-100"
              aria-label={`${rating} star${rating > 1 ? "s" : ""} minimum`}
              aria-pressed={filters.minRating >= rating}
            >
              <Star
                size={20}
                className={
                  filters.minRating >= rating
                    ? "fill-yellow-400 text-yellow-400"
                    : "fill-none text-gray-300"
                }
              />
            </button>
          ))}
        </div>
      </div>

      {/* Clear All */}
      {hasActiveFilters && (
        <>
          <div className="border-t border-gray-100" />
          <button
            type="button"
            onClick={handleClearAll}
            className="text-sm text-gray-500 hover:text-gray-900 transition-colors font-medium"
          >
            {dictionary.clearFilters}
          </button>
        </>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile toggle button */}
      <div className="md:hidden">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2 min-h-[44px] text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          aria-expanded={isOpen}
          aria-controls="filter-panel"
        >
          <SlidersHorizontal size={16} />
          <span>Filters</span>
          {hasActiveFilters && (
            <span className="w-2 h-2 rounded-full bg-gray-900" />
          )}
        </button>

        {/* Mobile collapsible panel */}
        {isOpen && (
          <div
            id="filter-panel"
            className="mt-3 p-4 bg-white border border-gray-200 rounded-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-gray-900">Filters</span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded hover:bg-gray-100 transition-colors"
                aria-label="Close filters"
              >
                <X size={16} className="text-gray-500" />
              </button>
            </div>
            {filterContent}
          </div>
        )}
      </div>

      {/* Desktop inline sidebar */}
      <aside className="hidden md:block p-5 bg-white border border-gray-200 rounded-xl">
        {filterContent}
      </aside>
    </>
  );
}

# Implementation Plan: Learnova Frontend Redesign

## Overview

Complete frontend rebrand from dark-themed "Edunex" to light-themed "Learnova" tutor marketplace. Implementation follows a bottom-up approach: data layer → design system → i18n → layout → pages. All work is frontend-only using mock data, Next.js 16 App Router with `[lang]` routing, Tailwind CSS v4, and TypeScript.

## Tasks

- [x] 1. Data layer setup
  - [x] 1.1 Create TypeScript interfaces and mock tutor data
    - Create `frontend/data/tutors.ts` with `Tutor`, `DaySlots`, `TimeSlot`, `FilterState`, and `BookingConfirmation` interfaces
    - Populate with 8–12 mock tutors covering diverse subjects (Mathematics, Physics, English, Programming, Chemistry, History), varied ratings (3.0–5.0), price ranges (10–80 AZN), and availability slots for the next 7 days
    - Export a `tutors` array and helper functions: `getTutorById(id: string)`, `getAllSubjects()`, `getMaxPrice()`
    - _Requirements: 6.2, 7.1, 8.1, 8.2, 9.1, 9.2, 10.1, 13.3_

- [x] 2. Global styles and design system foundation
  - [x] 2.1 Replace globals.css with light theme design system
    - Remove all dark theme CSS custom properties, glass-morphism utilities, glow effects, gradient utilities, dark scrollbar styles, and dark selection styles from `frontend/app/globals.css`
    - Replace with light theme: white backgrounds, neutral grays (#F9FAFB, #F3F4F6), Inter font stack, 8pt grid spacing utilities
    - Keep only essential animations (fadeIn, fadeInUp, slideInDown) with reduced motion preference support
    - Define new utility classes: `.card` (rounded-xl, soft shadow with blur ≤24px and opacity ≤0.1), `.container-page` (max-w-[1280px] mx-auto px-4)
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

  - [x] 2.2 Update root layout to light theme
    - Modify `frontend/app/layout.tsx`: remove `className="dark"` from `<html>`, update `<body>` to use `bg-white text-gray-900`, update metadata title/description to reference "Learnova"
    - Ensure Inter font is loaded via Google Fonts link (already present)
    - _Requirements: 1.1, 1.5, 1.6, 2.2, 2.3_

- [x] 3. i18n dictionary updates
  - [x] 3.1 Create complete Azerbaijani dictionary for Learnova
    - Rewrite `frontend/lib/dictionaries/az.json` with the full `Dictionary` interface structure from the design: `nav`, `hero`, `tutors`, `profile`, `booking`, `footer`, `languages` sections
    - Remove all "Edunex" references, replace with "Learnova"
    - Remove e-commerce keys (pricing, subscription, cart)
    - _Requirements: 2.2, 3.4, 14.1, 14.2, 14.3_

  - [x] 3.2 Create complete English dictionary for Learnova
    - Rewrite `frontend/lib/dictionaries/en.json` with the same structure as az.json but in English
    - Ensure all keys match the `Dictionary` TypeScript interface
    - _Requirements: 2.2, 3.4_

  - [x] 3.3 Create complete Russian dictionary for Learnova
    - Rewrite `frontend/lib/dictionaries/ru.json` with the same structure in Russian
    - Ensure all keys match the `Dictionary` TypeScript interface
    - _Requirements: 2.2, 3.4_

- [x] 4. Checkpoint - Verify data and style foundation
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Layout components
  - [x] 5.1 Create LanguageSwitcher component
    - Create `frontend/components/features/LanguageSwitcher.tsx` as a `"use client"` component
    - Render a globe icon (from Lucide) that opens a dropdown with three options: "Azərbaycan", "English", "Русский"
    - Highlight the currently active language with contrasting style
    - Navigate to new locale route preserving current path using `useRouter` and `usePathname`
    - Close dropdown on outside click or Escape key press
    - Add ARIA attributes: `aria-expanded`, `aria-haspopup`, `role="menu"`, `role="menuitem"`
    - _Requirements: 3.1, 3.2, 3.5, 3.6, 4.7_

  - [x] 5.2 Create Navbar component
    - Create `frontend/components/layout/Navbar.tsx` as a `"use client"` component (for mobile menu toggle)
    - Display "Learnova" text logo (font-weight 700+, min 44×44px tap target, min 100px width, max 2 colors)
    - Render navigation links: Home, Tutors (with active link highlighting)
    - Embed LanguageSwitcher component
    - Add primary CTA button ("Get Started" → `/{lang}/register`)
    - Fixed position at top with `z-50`, white background, subtle bottom border
    - Collapse to hamburger menu below 768px with accessible "Menu" label
    - Mobile overlay with all links, LanguageSwitcher, and close button
    - Full keyboard navigation support (Tab, Enter, Space)
    - No cart/shopping icons
    - _Requirements: 2.1, 2.5, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 14.1_

  - [x] 5.3 Create Footer component
    - Create `frontend/components/layout/Footer.tsx` as a server component
    - Use semantic `<footer>` element
    - Display "Learnova" brand name + short description (≤150 chars)
    - Render link groups: Product (Tutors, Search), Company (About, Contact), Legal (Privacy, Terms) — each with heading label and ≥2 links
    - Display copyright "© {current year} Learnova. All rights reserved."
    - Stack columns vertically below 768px
    - No cart/pricing/e-commerce links
    - _Requirements: 2.4, 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 14.1, 14.3_

  - [x] 5.4 Update [lang] layout to use Navbar and Footer
    - Modify `frontend/app/[lang]/layout.tsx` to import and render Navbar and Footer
    - Pass `lang` param and dictionary to both components
    - Wrap page content in `<main>` semantic element
    - _Requirements: 4.1, 13.4_

- [x] 6. Landing page
  - [x] 6.1 Build Hero section for landing page
    - Create `frontend/app/[lang]/_components/HeroSection.tsx` as a server component
    - Display headline (≤80 chars) referencing connecting students with tutors
    - Display subheadline (≤150 chars) describing platform benefit
    - Primary CTA button navigating to `/{lang}/tutors`
    - Use Inter font, 8pt grid spacing, light color palette
    - Single-column below 768px, wider layout with larger heading at 768px+
    - Fully visible above the fold on 1280×800 desktop
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

  - [x] 6.2 Build Featured Tutors section for landing page
    - Create `frontend/app/[lang]/_components/FeaturedTutors.tsx` as a server component
    - Import mock data and display top 3–6 tutors (highest rated) as TutorCard components
    - Responsive grid: 1 col <768px, 2 cols 768–1023px, 3 cols 1024px+
    - Section heading with brief intro text
    - _Requirements: 7.1, 7.2, 7.4, 12.3_

  - [x] 6.3 Create TutorCard component
    - Create `frontend/components/features/TutorCard.tsx` as a server component (uses Link for navigation)
    - Display: avatar placeholder (48×48 circular), tutor name (truncate at 30 chars with ellipsis), primary subject, star rating (numeric X.X/5.0), hourly price with "AZN" currency
    - Wrap in Next.js `<Link>` to `/{lang}/tutors/{id}`
    - Apply design system: rounded-xl (16px), soft shadow, 8pt spacing
    - _Requirements: 7.1, 7.2, 7.3, 12.2_

  - [x] 6.4 Assemble landing page
    - Rewrite `frontend/app/[lang]/page.tsx` to compose HeroSection + FeaturedTutors
    - Remove all existing Edunex landing page content
    - Pass dictionary and lang props
    - _Requirements: 5.1, 5.3, 6.4, 14.1, 14.2, 14.3_

- [x] 7. Tutor listing page
  - [x] 7.1 Create SearchInput component
    - Create `frontend/components/features/SearchInput.tsx` as a `"use client"` component
    - Render text input with search icon (Lucide), placeholder text, max length 100
    - Debounce input by 300ms before calling `onChange`
    - Show clear button when input has value
    - Accessible label via `aria-label`
    - _Requirements: 6.1, 6.2, 12.2_

  - [x] 7.2 Create FilterSystem component
    - Create `frontend/components/features/FilterSystem.tsx` as a `"use client"` component
    - Subject filter: multi-select checkboxes for all available subjects
    - Price range filter: min/max inputs (0 to max hourly rate, whole-number increments)
    - Rating filter: minimum star rating selector (1–5 whole stars)
    - "Clear All" button to reset filters
    - Inline layout at ≥768px, collapsible panel (collapsed by default) at <768px
    - Emit filter changes immediately on interaction (no "Apply" button)
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

  - [x] 7.3 Build tutor listing page
    - Create `frontend/app/[lang]/tutors/page.tsx` as a `"use client"` page
    - Import mock data, render SearchInput + FilterSystem + TutorCard grid
    - Implement client-side filtering: case-insensitive substring match on name/subjects for search, AND logic for combined filters
    - Responsive grid: 1 col <768px, 2 cols 768–1023px, 3 cols 1024px+
    - Empty state message when no tutors match
    - Display all tutors when search is empty and no filters active
    - _Requirements: 6.2, 6.3, 6.5, 7.4, 7.5, 8.4, 8.5, 8.8_

  - [ ]* 7.4 Write property tests for search and filter logic
    - **Property 1: Search Consistency** — For any query q, displayed set equals tutors where name or subjects contain q as case-insensitive substring; empty q shows all
    - **Property 2: Filter AND Logic** — For any filter combination, displayed set equals intersection of all individual filter matches
    - **Property 7: Empty State Exclusivity** — Empty state message and tutor grid are mutually exclusive
    - **Validates: Requirements 6.2, 6.3, 8.4, 8.5, 7.5**

- [x] 8. Checkpoint - Verify listing page functionality
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Tutor profile page
  - [x] 9.1 Build tutor profile page
    - Create `frontend/app/[lang]/tutors/[id]/page.tsx`
    - Look up tutor by ID from mock data; show "Tutor not found" with back link if not found
    - Display: name, avatar placeholder, bio (truncate at 500 chars with "Read more" expansion), subjects as tags, hourly rate (formatted with currency and 2 decimal places), average rating (numeric + 5-star visual)
    - Display available time slots grouped by day for next 7 days (start/end time per slot)
    - Show "No availability" message if no slots
    - "Book Session" CTA button navigating to `/{lang}/tutors/[id]/book`
    - Two-column layout at ≥768px (profile info + time slots side by side), single-column below
    - Design system compliance: 8pt spacing, 12–20px border radius, soft shadows
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 10.7_

- [x] 10. Booking UI page
  - [x] 10.1 Create BookingSlots component
    - Create `frontend/components/features/BookingSlots.tsx` as a `"use client"` component
    - Group slots by day, display each as date + time range
    - Single selection only: highlight selected slot, deselect previous on new selection
    - Show empty state when no slots available
    - Keyboard accessible slot selection
    - _Requirements: 10.1, 10.2_

  - [x] 10.2 Build booking page
    - Create `frontend/app/[lang]/tutors/[id]/book/page.tsx` as a `"use client"` page
    - Load tutor by ID from mock data
    - Render BookingSlots with tutor's availability
    - "Confirm Booking" button: disabled when no slot selected, enabled when one slot selected
    - On confirm: display confirmation message with tutor name, date, and time
    - No payment form or transaction processing
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 14.1, 14.2_

  - [ ]* 10.3 Write property tests for booking logic
    - **Property 3: Single Slot Selection** — At most one slot is selected at any time; selecting a new slot deselects the previous
    - **Property 5: Booking Button State** — Confirm button is enabled iff exactly one slot is selected
    - **Validates: Requirements 10.2, 10.3, 10.5**

- [x] 11. Checkpoint - Verify profile and booking flow
  - Ensure all tests pass, ask the user if questions arise.

- [x] 12. Responsive design polish and final integration
  - [x] 12.1 Responsive polish pass across all pages
    - Verify all interactive elements have 44×44px minimum touch targets on mobile
    - Ensure no horizontal overflow at 320px viewport width
    - Verify body text ≥16px and headings ≥20px on mobile
    - Confirm grid layouts adapt correctly at all three breakpoints (320–767, 768–1023, 1024+)
    - Test collapsible navigation on mobile
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6_

  - [x] 12.2 Remove legacy Edunex pages and references
    - Remove or repurpose old route pages that are no longer needed (admin, student, teacher pages can remain as stubs)
    - Ensure zero occurrences of "Edunex" in any user-visible text across all components
    - Verify no cart/e-commerce elements remain anywhere
    - _Requirements: 2.2, 14.1, 14.2, 14.3, 14.4, 14.5_

  - [ ]* 12.3 Write property test for locale route preservation
    - **Property 4: Locale Route Preservation** — When switching from locale L1 to L2, resulting URL equals current path with only [lang] segment replaced
    - **Validates: Requirements 3.2**

  - [ ]* 12.4 Write unit tests for TutorCard and data helpers
    - Test TutorCard renders all fields and truncates names >30 chars
    - Test `getTutorById` returns correct tutor or undefined
    - Test `getAllSubjects` returns deduplicated subject list
    - Test `getMaxPrice` returns highest hourly rate
    - **Property 6: Tutor Data Integrity** — Every rendered TutorCard corresponds to exactly one entry in mock data, clicking navigates to correct profile
    - **Validates: Requirements 7.1, 7.3**

- [x] 13. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- All components use Tailwind CSS v4 utility classes — no new dependencies needed
- Only components requiring interactivity (search, filters, booking slots, language switcher, navbar mobile menu) use `"use client"`
- Mock data in `data/tutors.ts` serves as the single source of truth for all tutor information

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "3.1", "3.2", "3.3"] },
    { "id": 2, "tasks": ["2.2", "5.1"] },
    { "id": 3, "tasks": ["5.2", "5.3", "6.3"] },
    { "id": 4, "tasks": ["5.4", "6.1", "6.2", "7.1", "7.2"] },
    { "id": 5, "tasks": ["6.4", "7.3"] },
    { "id": 6, "tasks": ["7.4", "9.1", "10.1"] },
    { "id": 7, "tasks": ["10.2"] },
    { "id": 8, "tasks": ["10.3", "12.1", "12.2"] },
    { "id": 9, "tasks": ["12.3", "12.4"] }
  ]
}
```

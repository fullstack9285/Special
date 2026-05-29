# Design Document: Learnova Frontend Redesign

## Overview

Learnova is a complete frontend rebrand and redesign of the existing Edunex education platform, transforming it from a dark-themed e-commerce-style application into a clean, light-themed SaaS tutor marketplace. The redesign focuses on connecting students with tutors through a streamlined browse → search → filter → book workflow, using mock data with client-side filtering. The architecture preserves the existing Next.js App Router structure with `[lang]` parameter-based i18n routing while replacing all page content, components, and styling with a new design system inspired by Linear, Notion, and Stripe aesthetics.

The frontend is entirely self-contained with no backend integration — all tutor data is sourced from a local TypeScript mock file, and all filtering/search operations happen client-side. The booking flow captures user intent without processing payments.

## Architecture

```mermaid
graph TD
    subgraph "Next.js App Router"
        RootLayout["app/layout.tsx<br/>(Inter font, global CSS)"]
        LangLayout["app/[lang]/layout.tsx<br/>(Navbar + Footer shell)"]
        
        Landing["app/[lang]/page.tsx<br/>Landing Page"]
        TutorList["app/[lang]/tutors/page.tsx<br/>Tutor Listing"]
        TutorProfile["app/[lang]/tutors/[id]/page.tsx<br/>Tutor Profile"]
        BookingPage["app/[lang]/tutors/[id]/book/page.tsx<br/>Booking UI"]
    end

    subgraph "Layout Components"
        Navbar["components/layout/Navbar.tsx"]
        Footer["components/layout/Footer.tsx"]
    end

    subgraph "Feature Components"
        TutorCard["components/features/TutorCard.tsx"]
        FilterSystem["components/features/FilterSystem.tsx"]
        SearchInput["components/features/SearchInput.tsx"]
        BookingSlots["components/features/BookingSlots.tsx"]
        LangSwitcher["components/features/LanguageSwitcher.tsx"]
    end

    subgraph "Data Layer"
        MockData["data/tutors.ts<br/>(Types + Mock Data)"]
    end

    subgraph "i18n"
        I18nLib["lib/i18n.ts"]
        Dicts["lib/dictionaries/{az,en,ru}.json"]
    end

    RootLayout --> LangLayout
    LangLayout --> Landing
    LangLayout --> TutorList
    LangLayout --> TutorProfile
    LangLayout --> BookingPage

    LangLayout --> Navbar
    LangLayout --> Footer
    Navbar --> LangSwitcher

    Landing --> TutorCard
    TutorList --> TutorCard
    TutorList --> FilterSystem
    TutorList --> SearchInput
    TutorProfile --> BookingSlots
    BookingPage --> BookingSlots

    TutorList --> MockData
    TutorProfile --> MockData
    BookingPage --> MockData

    LangLayout --> I18nLib
    I18nLib --> Dicts
```

## Sequence Diagrams

### User Flow: Browse and Book a Tutor

```mermaid
sequenceDiagram
    participant User
    participant Landing as Landing Page
    participant TutorList as Tutor Listing
    participant TutorProfile as Tutor Profile
    participant BookingPage as Booking UI

    User->>Landing: Visits /{lang}
    Landing->>User: Renders hero + featured tutors
    User->>Landing: Clicks "Find Tutors" CTA
    Landing->>TutorList: Navigate to /{lang}/tutors

    TutorList->>TutorList: Load mock data from data/tutors.ts
    TutorList->>User: Renders search + filters + tutor grid

    User->>TutorList: Types search query
    TutorList->>TutorList: Client-side filter (name/subject match)
    TutorList->>User: Updates grid with matching tutors

    User->>TutorList: Clicks a TutorCard
    TutorList->>TutorProfile: Navigate to /{lang}/tutors/[id]
    TutorProfile->>TutorProfile: Find tutor by ID from mock data
    TutorProfile->>User: Renders full profile + availability

    User->>TutorProfile: Clicks "Book Session"
    TutorProfile->>BookingPage: Navigate to /{lang}/tutors/[id]/book
    BookingPage->>User: Renders available time slots
    User->>BookingPage: Selects a slot + confirms
    BookingPage->>User: Shows confirmation message
```

### Language Switching Flow

```mermaid
sequenceDiagram
    participant User
    participant LangSwitcher as LanguageSwitcher
    participant Router as Next.js Router
    participant I18n as i18n System

    User->>LangSwitcher: Clicks globe icon
    LangSwitcher->>User: Opens dropdown (az/en/ru)
    User->>LangSwitcher: Selects "English"
    LangSwitcher->>Router: Navigate to /en/{current-path}
    Router->>I18n: getDictionary('en')
    I18n->>Router: Returns English translations
    Router->>User: Re-renders page in English
```

### Client-Side Filtering Flow

```mermaid
sequenceDiagram
    participant User
    participant SearchInput
    participant FilterSystem
    participant TutorList as Tutor Listing Page
    participant Data as data/tutors.ts

    TutorList->>Data: Import tutors array
    Data->>TutorList: Tutor[] (all mock tutors)
    TutorList->>User: Render full grid

    User->>SearchInput: Types "math"
    SearchInput->>TutorList: onSearch("math")
    TutorList->>TutorList: Filter by name/subject substring
    TutorList->>User: Update grid (matching tutors)

    User->>FilterSystem: Selects subject "Mathematics"
    FilterSystem->>TutorList: onFilterChange({ subjects: ["Mathematics"] })
    TutorList->>TutorList: Apply AND logic with search
    TutorList->>User: Update grid (intersection of filters)

    User->>FilterSystem: Clicks "Clear Filters"
    FilterSystem->>TutorList: onFilterChange({ subjects: [], priceRange: [0, max], minRating: 0 })
    TutorList->>TutorList: Reset to full list
    TutorList->>User: Render all tutors
```

## Components and Interfaces

### Component 1: Navbar

**Purpose**: Persistent top navigation providing brand identity, page links, language switching, and primary CTA. Fixed to viewport top.

```typescript
interface NavbarProps {
  lang: string;
  dictionary: Dictionary;
}
```

**Responsibilities**:
- Display Learnova logo (text-based, font-weight 700+)
- Render navigation links (Home, Tutors)
- Embed LanguageSwitcher component
- Show primary CTA button ("Get Started" → register)
- Collapse to hamburger menu below 768px
- Maintain fixed position with z-50
- Support full keyboard navigation

**Visual Spec**:
- Background: white with subtle bottom border (`border-b border-gray-100`)
- Height: 64px (desktop), 56px (mobile)
- Max-width container: 1280px centered
- Shadow on scroll: `shadow-sm` when scrolled

---

### Component 2: Footer

**Purpose**: Page footer with brand info, navigation link groups, and copyright.

```typescript
interface FooterProps {
  lang: string;
  dictionary: Dictionary;
}
```

**Responsibilities**:
- Display Learnova brand name + short description
- Render link groups: Product, Company, Legal
- Display copyright "© {year} Learnova"
- Use semantic `<footer>` element
- Stack columns vertically below 768px

---

### Component 3: TutorCard

**Purpose**: Compact card displaying tutor summary for grid listings. Clickable to navigate to profile.

```typescript
interface TutorCardProps {
  tutor: Tutor;
  lang: string;
}
```

**Responsibilities**:
- Display avatar placeholder (48×48 circular)
- Show tutor name (truncate at 30 chars with ellipsis)
- Show primary subject
- Show star rating (numeric, 1 decimal)
- Show hourly price with currency
- Navigate to `/{lang}/tutors/{id}` on click
- Apply design system: rounded-xl, soft shadow, 8pt spacing

---

### Component 4: FilterSystem

**Purpose**: Multi-criteria filter panel for narrowing tutor listings.

```typescript
interface FilterSystemProps {
  subjects: string[];
  maxPrice: number;
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
}

interface FilterState {
  subjects: string[];
  priceRange: [number, number];
  minRating: number;
}
```

**Responsibilities**:
- Subject multi-select (checkboxes or tag toggles)
- Price range slider (0 to max hourly rate)
- Minimum rating selector (1–5 stars)
- "Clear All" reset action
- Inline layout ≥768px, collapsible panel <768px
- Emit filter changes immediately (no "Apply" button)

---

### Component 5: SearchInput

**Purpose**: Text input for keyword search with debounced filtering.

```typescript
interface SearchInputProps {
  value: string;
  onChange: (query: string) => void;
  placeholder?: string;
}
```

**Responsibilities**:
- Render text input with search icon
- Debounce input (300ms) before emitting
- Max length: 100 characters
- Clear button when input has value
- Accessible label and placeholder

---

### Component 6: BookingSlots

**Purpose**: Display available time slots and handle slot selection.

```typescript
interface BookingSlotsProps {
  slots: TimeSlot[];
  selectedSlot: TimeSlot | null;
  onSelectSlot: (slot: TimeSlot) => void;
}
```

**Responsibilities**:
- Group slots by day (next 7 days)
- Display each slot as date + time range
- Highlight selected slot (single selection only)
- Show empty state when no slots available
- Accessible keyboard selection

---

### Component 7: LanguageSwitcher

**Purpose**: Globe-icon dropdown for switching between az/en/ru locales.

```typescript
interface LanguageSwitcherProps {
  currentLang: string;
  currentPath: string;
}
```

**Responsibilities**:
- Render globe icon trigger (from Lucide)
- Open dropdown with three options: Azərbaycan, English, Русский
- Highlight currently active language
- Navigate to new locale route preserving path
- Close on outside click or Escape key
- Accessible: aria-expanded, aria-haspopup, role="menu"

## Data Models

### Tutor

```typescript
interface Tutor {
  id: string;
  name: string;
  avatar: string;          // Placeholder URL or initials
  bio: string;
  subjects: string[];
  hourlyRate: number;
  currency: string;        // "AZN"
  rating: number;          // 0.0 – 5.0
  reviewCount: number;
  experience: number;      // Years
  languages: string[];     // e.g. ["az", "en", "ru"]
  availability: DaySlots[];
}
```

**Validation Rules**:
- `id`: Non-empty string, unique across dataset
- `name`: 1–60 characters
- `bio`: 1–1000 characters
- `subjects`: At least 1 subject
- `hourlyRate`: Positive number
- `rating`: 0.0–5.0, one decimal precision
- `availability`: Array of 0–7 DaySlots entries

---

### DaySlots

```typescript
interface DaySlots {
  date: string;            // ISO date string "YYYY-MM-DD"
  slots: TimeSlot[];
}
```

---

### TimeSlot

```typescript
interface TimeSlot {
  id: string;
  startTime: string;       // "HH:mm" format
  endTime: string;         // "HH:mm" format
  available: boolean;
}
```

**Validation Rules**:
- `startTime` must be before `endTime`
- Both in 24-hour "HH:mm" format
- `available`: boolean indicating if slot is bookable

---

### FilterState

```typescript
interface FilterState {
  subjects: string[];           // Selected subjects (empty = all)
  priceRange: [number, number]; // [min, max] inclusive
  minRating: number;            // 0–5, 0 means no filter
}
```

---

### BookingConfirmation

```typescript
interface BookingConfirmation {
  tutorId: string;
  tutorName: string;
  date: string;
  startTime: string;
  endTime: string;
  confirmedAt: string;     // ISO timestamp
}
```

---

### Dictionary (i18n)

```typescript
interface Dictionary {
  nav: {
    home: string;
    tutors: string;
    getStarted: string;
    menu: string;
  };
  hero: {
    headline: string;
    subheadline: string;
    cta: string;
  };
  tutors: {
    searchPlaceholder: string;
    filterBySubject: string;
    filterByPrice: string;
    filterByRating: string;
    clearFilters: string;
    noResults: string;
    perHour: string;
  };
  profile: {
    bookSession: string;
    subjects: string;
    rating: string;
    experience: string;
    yearsExperience: string;
    availability: string;
    noAvailability: string;
    readMore: string;
  };
  booking: {
    selectSlot: string;
    confirmBooking: string;
    bookingConfirmed: string;
    bookingDetails: string;
  };
  footer: {
    description: string;
    product: string;
    company: string;
    legal: string;
    copyright: string;
  };
  languages: {
    az: string;
    en: string;
    ru: string;
  };
}
```

## Correctness Properties

### Property 1: Search Consistency

For any search query `q`, the displayed tutor set equals the subset of all tutors where `tutor.name` or any element of `tutor.subjects` contains `q` as a case-insensitive substring. When `q` is empty, all tutors are displayed.

**Validates: Requirements 6.2, 6.3**

### Property 2: Filter AND Logic

For any combination of active filters `F`, the displayed tutor set equals the intersection of tutors matching each individual filter criterion. A tutor is shown if and only if it satisfies ALL active filters simultaneously.

**Validates: Requirements 8.4, 8.5**

### Property 3: Single Slot Selection

At any point in the booking flow, at most one time slot is in the "selected" state. Selecting a new slot deselects the previously selected slot.

**Validates: Requirements 10.2**

### Property 4: Locale Route Preservation

When switching language from locale `L1` to `L2`, the resulting URL path equals the current path with only the `[lang]` segment replaced. All other path segments remain unchanged.

**Validates: Requirements 3.2**

### Property 5: Booking Button State

The confirm booking button is enabled if and only if exactly one time slot is selected. It is disabled in all other states.

**Validates: Requirements 10.3, 10.5**

### Property 6: Tutor Data Integrity

Every TutorCard rendered on the listing page corresponds to exactly one entry in the `data/tutors.ts` array, and clicking it navigates to the profile page for that same tutor ID.

**Validates: Requirements 7.3**

### Property 7: Empty State Exclusivity

The empty state message and the tutor grid are mutually exclusive — exactly one is rendered at any time on the listing page.

**Validates: Requirements 7.5**

### Property 8: Design System Compliance

All card elements use border-radius between 12px and 20px, all spacing values are multiples of 8px (within Tailwind's spacing scale), and all elevated cards have box-shadow with blur ≤ 24px and opacity ≤ 0.1.

**Validates: Requirements 1.2, 1.3, 1.4**

## Error Handling

### Scenario 1: Tutor Not Found

**Condition**: User navigates to `/tutors/[id]` with an ID not present in mock data
**Response**: Render a "Tutor not found" message with a link back to the tutor listing
**Recovery**: User clicks back link to return to browsable list

### Scenario 2: Empty Search Results

**Condition**: Search query or filter combination matches zero tutors
**Response**: Display empty state with message "No tutors found" and suggestion to adjust filters
**Recovery**: User clears search/filters to restore full listing

### Scenario 3: No Available Slots

**Condition**: Tutor has no availability entries for the next 7 days
**Response**: Display message "No availability for this period" on profile and booking pages
**Recovery**: Informational only — user can browse other tutors

### Scenario 4: Invalid Locale

**Condition**: URL contains a `[lang]` value not in `['az', 'en', 'ru']`
**Response**: Redirect to `/az/` (default locale) preserving the rest of the path
**Recovery**: Automatic — user lands on valid locale route

## Testing Strategy

### Unit Testing Approach

- Test each component in isolation with mock props
- Verify TutorCard renders all fields correctly and truncates long names
- Verify FilterSystem emits correct FilterState on interaction
- Verify SearchInput debounces and emits after 300ms
- Verify BookingSlots allows single selection only
- Verify LanguageSwitcher opens/closes and navigates correctly

### Integration Testing Approach

- Test tutor listing page loads mock data and renders grid
- Test search + filter combination produces correct subset
- Test navigation flow: landing → listing → profile → booking
- Test language switching preserves current page path
- Test booking confirmation displays correct tutor/slot info

### Accessibility Testing

- Verify all interactive elements have 44×44px minimum touch targets on mobile
- Verify keyboard navigation through Navbar, filters, and booking slots
- Verify WCAG 2.1 AA contrast ratios on all text
- Verify screen reader announces dropdown states (expanded/collapsed)
- Verify semantic landmarks: `<nav>`, `<main>`, `<footer>`

## Performance Considerations

- **Static Generation**: Landing page and tutor listing can be statically generated since data is mock (no server calls)
- **Client Components**: Only interactive components (FilterSystem, SearchInput, BookingSlots, LanguageSwitcher) need `"use client"` directive
- **Image Optimization**: Avatar placeholders use CSS-generated initials (no image loading)
- **Bundle Size**: No additional dependencies — Lucide icons are tree-shaken, Tailwind CSS purges unused styles
- **Debounced Search**: 300ms debounce prevents excessive re-renders during typing
- **Responsive Images**: Not applicable (no real images in MVP — placeholder circles only)

## Security Considerations

- **No sensitive data**: Mock data only, no user credentials or PII stored
- **No API calls**: No network requests to protect, no CORS concerns
- **XSS Prevention**: React's default JSX escaping handles all rendered text
- **Route Validation**: Locale parameter validated against allowed values before dictionary lookup
- **No Forms Submitting to Server**: Booking confirmation is client-side state only

## Dependencies

| Dependency | Version | Purpose |
|---|---|---|
| next | 16.2.6 | App Router, file-based routing, SSR/SSG |
| react | 19.2.4 | UI component library |
| react-dom | 19.2.4 | DOM rendering |
| typescript | ^5 | Type safety |
| tailwindcss | ^4 | Utility-first CSS styling |
| lucide-react | ^1.16.0 | Icon library (Globe, Search, Star, Menu, X, etc.) |
| @tailwindcss/postcss | ^4 | PostCSS integration for Tailwind |

No additional dependencies required. The existing stack covers all needs for this frontend-only redesign.

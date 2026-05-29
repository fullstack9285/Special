# Requirements Document

## Introduction

Learnova is a complete frontend redesign and rebrand of the existing "Edunex" education/tutor marketplace platform. The goal is to deliver a clean, modern, production-level SaaS-style MVP focused on connecting students with tutors. The redesign switches from a dark theme to a light theme, removes all e-commerce/cart elements, and establishes a premium brand identity inspired by Linear, Notion, and Stripe aesthetics. The platform supports three languages (Azerbaijani, English, Russian) and is built with Next.js 16, React 19, Tailwind CSS v4, and TypeScript.

## Glossary

- **Learnova_App**: The Next.js frontend application serving the Learnova tutor marketplace
- **Navbar**: The persistent top navigation bar containing logo, navigation links, language switcher, and CTA buttons
- **Language_Switcher**: The globe-icon dropdown component in the Navbar that allows users to change the interface language
- **Hero_Section**: The primary above-the-fold section on the landing page communicating the Learnova value proposition
- **Tutor_Search**: The search interface allowing students to find tutors by name or keyword
- **Tutor_Card**: A card component displaying a tutor's summary information (name, subject, rating, price)
- **Filter_System**: The UI controls for narrowing tutor listings by subject, price range, and rating
- **Tutor_Profile**: The dedicated page displaying a tutor's full information, qualifications, and availability
- **Booking_UI**: The interface allowing students to select a time slot and request a session with a tutor
- **Footer**: The bottom section of the page containing links, branding, and legal information
- **Design_System**: The set of visual rules including 8pt grid spacing, 12-20px border radius, soft shadows, Inter font, and light color palette
- **i18n_System**: The existing internationalization infrastructure using file-based JSON dictionaries for az/en/ru locales

## Requirements

### Requirement 1: Light Theme and Design System Foundation

**User Story:** As a user, I want the platform to have a clean, light, modern SaaS aesthetic, so that it feels professional and trustworthy like a real tech product.

#### Acceptance Criteria

1. THE Learnova_App SHALL render all page backgrounds using white (#FFFFFF) for primary surfaces and neutral gray (#F9FAFB to #F3F4F6) for secondary/section backgrounds
2. THE Design_System SHALL use 8pt grid spacing (multiples of 8px) for all layout margins, paddings, and gap values
3. THE Design_System SHALL apply border-radius values between 12px and 20px to all card and container elements, where cards are defined as interactive or content-grouping surfaces and containers are defined as page-section wrappers
4. THE Design_System SHALL apply box-shadow with a maximum blur radius of 24px, vertical offset between 1px and 8px, and opacity no greater than 0.1 to elevated card elements that are visually raised above the page background
5. THE Learnova_App SHALL use the Inter font family with a fallback stack of system-ui, -apple-system, sans-serif for all text rendering
6. THE Learnova_App SHALL remove all dark theme artifacts from the existing codebase, including the "dark" class on the html element, CSS custom properties using dark background values (e.g., #0A0F1C, #111827), rgba(255,255,255,*) surface colors, glass-morphism utilities, glow effects, and any Tailwind dark-mode variant classes
7. THE Design_System SHALL ensure all text rendered on light backgrounds meets WCAG 2.1 AA contrast ratio (minimum 4.5:1 for normal text, 3:1 for large text)

### Requirement 2: Learnova Branding and Logo

**User Story:** As a visitor, I want to see a premium, minimal brand identity, so that I trust the platform as a legitimate tech company.

#### Acceptance Criteria

1. THE Navbar SHALL display a "Learnova" logo as text-based or icon-plus-text, rendered in a single sans-serif font weight of 700 or higher, with a minimum tap target of 44×44 pixels and a minimum visible width of 100 pixels
2. THE Learnova_App SHALL contain zero occurrences of the string "Edunex" in any user-visible text, placeholder attributes, generated documents (including certificates), and HTML metadata across all components
3. THE Learnova_App SHALL set the HTML document title to contain "Learnova" within 60 characters total, and set the meta description to contain "Learnova" within 160 characters total
4. THE Footer SHALL display the "Learnova" brand name and a copyright notice including the current calendar year
5. WHEN the Navbar logo is rendered, THE Navbar SHALL limit the logo to a maximum of 2 colors (including text color) and shall not display decorative borders, shadows, or gradients on the logo element itself

### Requirement 3: Language Switching

**User Story:** As a multilingual user, I want to switch the interface language between Azerbaijani, English, and Russian, so that I can use the platform in my preferred language.

#### Acceptance Criteria

1. THE Navbar SHALL display a globe icon that, when clicked, opens a dropdown listing three language options: "Azərbaycan", "English", and "Русский"
2. WHEN a user selects a language from the Language_Switcher, THE Learnova_App SHALL navigate to the corresponding locale route while preserving the current page path and render all UI text in the selected language within 1 second
3. WHEN no locale segment is present in the URL, THE Learnova_App SHALL redirect to the Azerbaijani locale route and THE Language_Switcher SHALL display Azerbaijani as the selected language
4. THE i18n_System SHALL provide translations for all visible UI text in Azerbaijani, English, and Russian, and IF a translation key is missing for the selected locale, THEN THE i18n_System SHALL fall back to the Azerbaijani translation for that key
5. THE Language_Switcher SHALL distinguish the currently active language from inactive options by applying a visually differentiated style (such as contrasting text color or font weight) to the active language label
6. WHEN the Language_Switcher dropdown is open, IF the user clicks outside the dropdown or presses the Escape key, THEN THE Language_Switcher SHALL close the dropdown without changing the selected language

### Requirement 4: Responsive Navigation Bar

**User Story:** As a user on any device, I want a clear and accessible navigation bar, so that I can move through the platform without confusion.

#### Acceptance Criteria

1. THE Navbar SHALL contain the Learnova logo, navigation links, Language_Switcher, and a primary CTA button
2. THE Navbar SHALL remain fixed at the top of the viewport during scroll and maintain a visible z-index above all page content
3. WHEN the viewport width is below 768px, THE Navbar SHALL collapse navigation links into a hamburger menu icon with an accessible label of "Menu"
4. WHEN a user taps the hamburger menu icon, THE Navbar SHALL display a mobile navigation overlay with all links and the Language_Switcher
5. WHEN the mobile navigation overlay is open, THE Navbar SHALL provide a visible close button and dismiss the overlay when the user taps the close button or navigates to a link
6. THE Navbar SHALL visually distinguish the currently active navigation link from inactive links
7. THE Navbar SHALL support full keyboard navigation, allowing users to tab through all interactive elements and activate them with Enter or Space keys
8. THE Navbar SHALL NOT contain any cart icon, shopping bag icon, or e-commerce related elements

### Requirement 5: Landing Page Hero Section

**User Story:** As a first-time visitor, I want to immediately understand what Learnova offers, so that I can decide whether to explore further.

#### Acceptance Criteria

1. THE Hero_Section SHALL display a headline of no more than 80 characters that references connecting students with tutors or the tutor marketplace concept
2. THE Hero_Section SHALL display a subheadline of no more than 150 characters that elaborates on the headline by describing a specific benefit of the platform
3. THE Hero_Section SHALL contain a primary CTA button with a visible text label that navigates the user to the Tutor_Search interface when clicked
4. THE Hero_Section SHALL use the Inter font family, 8pt grid spacing, and the light color palette defined in the Design_System
5. THE Hero_Section SHALL adapt its layout across three breakpoints: single-column stacked layout below 768px, and a wider layout with increased heading font size at 768px and above
6. THE Hero_Section SHALL be fully visible within the initial viewport (above the fold) on a 1280x800 desktop screen without requiring the user to scroll

### Requirement 6: Tutor Search

**User Story:** As a student, I want to search for tutors by keyword, so that I can quickly find relevant educators.

#### Acceptance Criteria

1. THE Tutor_Search SHALL display a text input field with placeholder text indicating search functionality and a maximum input length of 100 characters
2. WHEN a user types a query of at least 1 character into the Tutor_Search input, THE Learnova_App SHALL filter the displayed tutor list using case-insensitive substring matching against tutor names and subjects within 300 milliseconds of the last keystroke
3. WHEN the search query is empty, THE Learnova_App SHALL display all available tutors
4. THE Tutor_Search SHALL be accessible from the landing page and the tutor listing page
5. IF the search query matches no tutors, THEN THE Learnova_App SHALL display an empty state message indicating no tutors were found for the entered query

### Requirement 7: Tutor Listing Cards

**User Story:** As a student, I want to browse tutors displayed as visual cards, so that I can compare options at a glance.

#### Acceptance Criteria

1. THE Tutor_Card SHALL display the tutor's name (truncated with ellipsis if exceeding 30 characters), primary subject, star rating as a numeric value out of 5.0 with one decimal place, hourly price with currency symbol, and a profile avatar placeholder rendered as a 48x48 pixel circular container
2. THE Tutor_Card SHALL follow the Design_System with rounded corners, soft shadow, and 8pt grid spacing
3. WHEN a user clicks a Tutor_Card, THE Learnova_App SHALL navigate to that tutor's Tutor_Profile page
4. THE Learnova_App SHALL display Tutor_Cards in a responsive grid layout: 1 column on viewports below 768px, 2 columns on viewports from 768px to 1023px, and 3 columns on viewports 1024px and above
5. IF no tutors are available to display, THEN THE Learnova_App SHALL render an empty state message indicating that no tutors were found, in place of the card grid

### Requirement 8: Filter System

**User Story:** As a student, I want to filter tutors by subject, price range, and rating, so that I can narrow results to my preferences.

#### Acceptance Criteria

1. THE Filter_System SHALL provide a subject filter displaying all subject categories available in the tutor data as multi-select options, allowing the user to select one or more subjects simultaneously
2. THE Filter_System SHALL provide a price range filter with a minimum bound of 0 and a maximum bound equal to the highest hourly rate in the tutor data, adjustable in whole-number increments
3. THE Filter_System SHALL provide a rating filter allowing selection of a minimum star rating from 1 to 5 in whole-star increments
4. WHEN a user applies filters, THE Learnova_App SHALL immediately update the tutor listing to show only tutors matching all active filter criteria combined with AND logic
5. WHEN a user clears all filters, THE Learnova_App SHALL display the complete unfiltered tutor listing
6. WHEN the viewport width is 768px or above, THE Filter_System SHALL display inline alongside the tutor listing
7. WHEN the viewport width is below 768px, THE Filter_System SHALL display as a collapsible panel that is collapsed by default
8. IF no tutors match the active filter criteria, THEN THE Learnova_App SHALL display an empty-state message indicating no tutors were found and the filters should be adjusted

### Requirement 9: Tutor Profile Page

**User Story:** As a student, I want to view a tutor's full profile, so that I can evaluate their qualifications before booking.

#### Acceptance Criteria

1. THE Tutor_Profile SHALL display the tutor's name, avatar placeholder, bio (maximum 500 characters visible, with a "read more" expansion if longer), subjects taught (displayed as tag elements), hourly rate (formatted with currency symbol and two decimal places), and average rating (displayed as a numeric value with one decimal place alongside a 5-star visual indicator)
2. THE Tutor_Profile SHALL display available time slots grouped by day for the upcoming 7 days, with each slot showing a start time and end time
3. IF a tutor has no available time slots, THEN THE Tutor_Profile SHALL display a message indicating no availability for the selected period
4. WHEN a user clicks the booking CTA button, THE Learnova_App SHALL navigate the user to the Booking_UI page for that tutor
5. THE Tutor_Profile SHALL follow the Design_System layout and spacing rules including 8pt grid spacing, 12-20px border radius on card elements, and soft box-shadow on elevated sections
6. THE Tutor_Profile SHALL adapt its layout to a single-column stacked arrangement on viewports below 768px, and a two-column layout (profile info and time slots side by side) on viewports at or above 768px

### Requirement 10: Booking Interface

**User Story:** As a student, I want to select a time slot and request a session with a tutor, so that I can schedule a lesson.

#### Acceptance Criteria

1. THE Booking_UI SHALL display available time slots for the selected tutor, where each slot shows the date and a time range
2. WHEN a user selects a time slot, THE Booking_UI SHALL visually highlight the selected slot and allow only one slot to be selected at a time
3. WHEN a user selects a time slot, THE Booking_UI SHALL enable a confirm booking button
4. WHEN a user confirms a booking, THE Booking_UI SHALL display a confirmation message indicating the booking request was submitted, including the tutor name and the selected date and time
5. IF a user attempts to confirm a booking without selecting a time slot, THEN THE Booking_UI SHALL keep the confirm button disabled and not submit a request
6. THE Booking_UI SHALL NOT include any payment form, credit card input, or transaction processing
7. THE Booking_UI SHALL be accessible from the Tutor_Profile page

### Requirement 11: Footer

**User Story:** As a user, I want a footer with relevant links and brand information, so that I can access secondary navigation and legal pages.

#### Acceptance Criteria

1. THE Footer SHALL display the "Learnova" brand name and a description of no more than 150 characters
2. THE Footer SHALL contain navigation link groups for product, company, and legal sections, each with a visible group heading label and at least 2 links
3. THE Footer SHALL display copyright text in the format "© [current year] Learnova" followed by a rights statement
4. THE Footer SHALL NOT contain any cart, pricing, or e-commerce related links
5. WHILE the viewport width is below 768px, THE Footer SHALL stack link columns vertically in a single-column layout
6. THE Footer SHALL use a semantic `<footer>` landmark element so that assistive technologies can identify it as the page footer

### Requirement 12: Mobile-First Responsive Design

**User Story:** As a mobile user, I want the entire platform to be usable on my phone, so that I can find and book tutors on the go.

#### Acceptance Criteria

1. THE Learnova_App SHALL render all pages using a mobile-first responsive layout that adapts across three breakpoints: mobile (320px–767px), tablet (768px–1023px), and desktop (1024px and above)
2. WHILE the viewport width is 767px or narrower, THE Learnova_App SHALL ensure all interactive elements (buttons, links, form inputs) have a minimum touch target size of 44x44 pixels
3. THE Learnova_App SHALL adapt grid layouts from a single-column layout on viewports 767px or narrower, to a 2-column layout on viewports 768px–1023px, and up to a 3-column or wider layout on viewports 1024px and above
4. THE Learnova_App SHALL ensure no horizontal overflow or content clipping on viewports as narrow as 320px
5. WHILE the viewport width is 767px or narrower, THE Learnova_App SHALL display body text at a minimum font size of 16px and heading text at a minimum font size of 20px without requiring user zoom
6. WHILE the viewport width is 767px or narrower, THE Learnova_App SHALL provide a collapsible navigation menu that is accessible via a single tap and does not obscure page content when collapsed

### Requirement 13: Component Architecture

**User Story:** As a developer, I want a clean modular component structure, so that the codebase is maintainable and scalable.

#### Acceptance Criteria

1. THE Learnova_App SHALL organize UI elements as React components within a top-level `components` directory, where each component that is used in 2 or more pages resides as a dedicated file exporting a single named component
2. THE Learnova_App SHALL separate layout components (Navbar, Footer) into a `components/layout` subdirectory and page-specific components (Tutor_Card, Filter_System, Booking_UI) into a `components/features` subdirectory
3. THE Learnova_App SHALL define a TypeScript interface for the props of every component that accepts 1 or more props (excluding components that only accept `children` via `React.ReactNode`)
4. THE Learnova_App SHALL maintain the existing Next.js App Router file-based routing structure where every new page is created as a `page.tsx` file within the `app/[lang]/` directory hierarchy
5. WHEN a component is used exclusively within a single route, THE Learnova_App SHALL co-locate that component in a `_components` subdirectory within that route's folder rather than in the top-level `components` directory

### Requirement 14: No E-Commerce Elements

**User Story:** As a product owner, I want all shopping and cart UI removed, so that the platform clearly communicates it is a tutor marketplace and not an online store.

#### Acceptance Criteria

1. THE Learnova_App SHALL NOT render any cart icon, shopping bag icon, "Add to Cart" button, or "Buy Now" call-to-action button on any page
2. THE Learnova_App SHALL NOT display any checkout flow, order summary, subscription purchase flow, or payment redirect interface for buying plans
3. THE Learnova_App SHALL NOT include pricing plan subscription cards, pricing comparison sections, or navigation links that reference pricing or subscription purchase pages
4. THE Learnova_App SHALL present tutor or course rates as read-only text without any adjacent interactive purchase element such as a button, link, or form that initiates a transaction
5. WHEN a teacher sets a course price, THE Learnova_App SHALL treat the price field as an informational rate indicator displayed to students and SHALL NOT attach any purchase or checkout action to it

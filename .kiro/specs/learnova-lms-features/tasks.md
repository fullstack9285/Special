# Implementation Plan: Learnova LMS Features

## Overview

This plan implements the full LMS frontend feature set for Learnova — connecting to the existing Edunex backend REST API and SignalR hubs. Tasks are ordered to build foundational infrastructure first (SignalR client, i18n keys, shared components), then layer pages on top, and finish with real-time features and responsive polish.

## Tasks

- [x] 1. Install dependencies and create SignalR connection manager
  - [x] 1.1 Install `@microsoft/signalr` package
    - Run `npm install @microsoft/signalr` in the frontend directory
    - Verify package appears in `package.json` dependencies
    - _Requirements: 9.1, 13.1_

  - [x] 1.2 Create `lib/signalr.ts` — singleton SignalR connection manager
    - Implement `SignalRManager` with `connect`, `disconnect`, and `getConnection` methods
    - Support two hubs: `"live-class"` (at `/hubs/live-class`) and `"notifications"` (at `/hubs/notifications`)
    - Read JWT from `localStorage` via `accessTokenFactory`
    - Use `withAutomaticReconnect([0, 2000, 5000, 10000, 30000])` for exponential backoff
    - Maintain singleton connections per hub — calling `connect` twice returns same instance
    - Accept `ConnectionOptions` with `queryParams`, `onReconnecting`, `onReconnected`, `onClose` callbacks
    - Export typed interfaces: `SignalRManager`, `ConnectionOptions`
    - _Requirements: 9.1, 13.1, 13.5, 13.6_

- [x] 2. Update i18n dictionaries with LMS translation keys
  - [x] 2.1 Add LMS keys to `lib/dictionaries/en.json`
    - Add keys under `lms` namespace: teacher dashboard headings, student dashboard headings, class detail labels, live classroom labels, notification labels, form placeholders, error messages, button labels
    - Include keys for: `createClass`, `startLive`, `joinLive`, `raiseHand`, `lowerHand`, `chat`, `participants`, `attendance`, `materials`, `students`, `notifications`, `noClasses`, `errorRetry`, `accessDenied`, `connecting`, `reconnecting`
    - _Requirements: 14.1, 14.3_

  - [x] 2.2 Add LMS keys to `lib/dictionaries/az.json`
    - Mirror all keys from 2.1 with Azerbaijani translations
    - _Requirements: 14.1, 14.3, 14.4_

  - [x] 2.3 Add LMS keys to `lib/dictionaries/ru.json`
    - Mirror all keys from 2.1 with Russian translations
    - _Requirements: 14.1, 14.3_

- [x] 3. Create shared feature components
  - [x] 3.1 Create `components/features/ClassCard.tsx`
    - Accept props: `{ classData: ClassData, lang: string, role: "teacher" | "student", dictionary: any }`
    - Render title, description, category as card with Tailwind rounded/shadow styling
    - When role is `"teacher"`: show creation date
    - When role is `"student"`: show teacher's full name
    - Wrap in `Link` to navigate to appropriate detail page based on role
    - Use Lucide `BookOpen` icon for category badge
    - Mark as `"use client"` (click interaction)
    - _Requirements: 1.2, 1.3, 6.2, 6.3, 15.1_

  - [x] 3.2 Create `components/features/MaterialList.tsx`
    - Accept props: `{ classId: string, canUpload: boolean, lang: string, dictionary: any }`
    - Fetch materials from `classesApi.getMaterials(classId)` on mount
    - Sort materials by `uploadedAt` descending (newest first)
    - Render each material with file name, upload date, and distinct icon per `fileType` (FileText for pdf, Video for video, Image for image, File for document)
    - If `canUpload` is true: render file upload form using `classesApi.uploadMaterial`
    - Show loading spinner during upload, disable additional uploads while in progress
    - Show error message on upload failure
    - Clicking a material opens/downloads via `fileUrl`
    - Mark as `"use client"`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 7.1, 7.2, 7.3_

  - [x] 3.3 Create `components/features/StudentRoster.tsx`
    - Accept props: `{ classId: string, lang: string, dictionary: any }`
    - Fetch students from `classesApi.getStudents(classId)` on mount
    - Display each student's full name, email, payment status, enrollment date
    - Provide add-student form (email input + submit) calling `classesApi.addStudent`
    - Provide remove button per student calling `classesApi.removeStudent`
    - Show specific API error messages (student not found, already enrolled, no subscription)
    - Update roster optimistically on add/remove success
    - Mark as `"use client"`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [ ]* 3.4 Write property tests for ClassCard component
    - **Property 1: ClassCard renders all required fields**
    - **Validates: Requirements 1.2, 3.6, 6.2**
    - Use fast-check to generate arbitrary `ClassData` objects and verify title, description, category always render; teacher role shows date; student role shows teacher name

  - [ ]* 3.5 Write property tests for MaterialList sort order and icon mapping
    - **Property 3: Materials display in chronological order (newest first)**
    - **Property 4: Material renders correct file type icon and all fields**
    - **Validates: Requirements 4.1, 4.5, 7.2**
    - Use fast-check to generate arbitrary `MaterialData[]` arrays and verify descending sort; verify distinct icon per fileType

- [x] 4. Checkpoint — Verify shared infrastructure
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement Teacher Dashboard page
  - [x] 5.1 Rewrite `app/[lang]/teacher/page.tsx` as server component with i18n
    - Load dictionary via `getDictionary(lang)`
    - Pass dictionary and lang to client component
    - _Requirements: 1.6, 14.1_

  - [x] 5.2 Rewrite `app/[lang]/teacher/TeacherDashboardClient.tsx`
    - Fetch classes from `classesApi.getAll()` on mount
    - Render grid of `ClassCard` components with `role="teacher"`
    - Show "Create Class" button that toggles a creation form
    - Creation form: title, description, category, price fields
    - Validate title is non-empty before submission
    - Submit via `classesApi.create(data)`, append new class to list on success
    - Show field-level validation errors from API 400 responses
    - Disable submit button + show spinner during request
    - Show error state with retry button on fetch failure
    - Responsive: single-column below 768px, multi-column grid on desktop
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.7, 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ]* 5.3 Write property test for whitespace title rejection
    - **Property 2: Empty/whitespace title rejection**
    - **Validates: Requirements 2.5**
    - Use fast-check to generate arbitrary whitespace-only strings and verify form rejects submission

- [x] 6. Implement Teacher Class Detail page
  - [x] 6.1 Create `app/[lang]/teacher/classes/[id]/page.tsx` server component
    - Load dictionary, extract `id` param
    - Pass to client component
    - _Requirements: 14.1_

  - [x] 6.2 Create `app/[lang]/teacher/classes/[id]/TeacherClassDetailClient.tsx`
    - Fetch class data from `classesApi.getById(id)`
    - Render class title, description, category header
    - Include `StudentRoster` component for student management
    - Include `MaterialList` component with `canUpload={true}`
    - Render "Start Live Lesson" button (primary blue style) that navigates to `/[lang]/live/[classId]`
    - Show 404 state if class not found, error state with retry on failure
    - _Requirements: 3.1, 4.1, 5.1, 5.2, 5.3, 15.1_

- [x] 7. Implement Student Dashboard page
  - [x] 7.1 Rewrite `app/[lang]/student/page.tsx` as server component with i18n
    - Load dictionary via `getDictionary(lang)`
    - Pass dictionary and lang to client component
    - _Requirements: 6.5, 14.1_

  - [x] 7.2 Rewrite `app/[lang]/student/StudentDashboardClient.tsx`
    - Fetch enrolled classes from `classesApi.getAll()` on mount
    - Render grid of `ClassCard` components with `role="student"`
    - Show error state with retry button on fetch failure
    - Responsive: single-column below 768px, multi-column grid on desktop
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.6_

- [x] 8. Implement Student Class Detail page
  - [x] 8.1 Create `app/[lang]/student/classes/[id]/page.tsx` server component
    - Load dictionary, extract `id` param
    - Pass to client component
    - _Requirements: 14.1_

  - [x] 8.2 Create `app/[lang]/student/classes/[id]/StudentClassDetailClient.tsx`
    - Fetch class data from `classesApi.getById(id)`
    - Include `MaterialList` component with `canUpload={false}`
    - Render "Join Live Lesson" button
    - On click: call `classesApi.joinCheck(id)` first; on success navigate to `/[lang]/live/[classId]`; on 403 show access-denied message
    - Show 403 access-denied state if materials API returns 403
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 8.1, 8.2, 8.3, 8.4_

- [x] 9. Checkpoint — Verify dashboard and detail pages
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 10. Implement Live Classroom page
  - [-] 10.1 Create `app/[lang]/live/[classId]/page.tsx` server component
    - Load dictionary, extract `classId` param
    - Pass to client component
    - _Requirements: 14.1_

  - [~] 10.2 Create `app/[lang]/live/[classId]/LiveClassroomClient.tsx` — main layout and SignalR connection
    - Connect to LiveClassHub via `signalrManager.connect("live-class", { queryParams: { classId } })`
    - Handle `AccessDenied` event: show modal, redirect to dashboard after 3s
    - Handle connection failure: show "connecting..." overlay with auto-retry
    - Handle reconnection: show reconnecting banner
    - Disconnect on unmount (page leave / tab close)
    - Layout: video/content area top, chat panel and participant list side-by-side (stacked on mobile)
    - Get current user info from `localStorage` (userId, fullName, role)
    - _Requirements: 9.1, 9.2, 9.5, 9.6, 15.2_

  - [-] 10.3 Create `components/features/ChatPanel.tsx`
    - Accept props: `{ connection: HubConnection, classId: string, currentUserId: string, dictionary: any }`
    - Subscribe to `ReceiveMessage` event, maintain messages in local state
    - Render each message with sender name, text, formatted timestamp
    - Mark messages where `senderId === currentUserId` with distinct "own" styling (right-aligned, blue bg)
    - Provide input + send button; invoke `SendMessage` on hub
    - Auto-scroll to newest message on arrival
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

  - [~] 10.4 Create `components/features/ParticipantList.tsx`
    - Accept props: `{ connection: HubConnection, currentUserId: string, dictionary: any }`
    - Subscribe to `UserJoined`, `UserLeft`, `HandStatusChanged` events
    - Maintain participant list in local state
    - Render each participant with name, role badge, and hand-raised indicator (Hand icon when raised)
    - _Requirements: 9.3, 9.4, 11.3_

  - [x] 10.5 Create `components/features/AttendanceTracker.tsx`
    - Accept props: `{ connection: HubConnection, dictionary: any }`
    - Subscribe to `UserJoined` and `UserLeft` events
    - Record join/leave timestamps per participant
    - Calculate and display duration (live-updating counter for connected users)
    - Show name, join time, leave time (or "Still connected"), total duration
    - Only visible to teacher role
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

  - [~] 10.6 Implement hand-raise toggle button in LiveClassroomClient
    - Show "Raise Hand" / "Lower Hand" toggle for student role
    - Invoke `RaiseHand` method on hub with classId and raised boolean
    - _Requirements: 11.1, 11.2, 11.4_

  - [ ]* 10.7 Write property tests for ParticipantList event handling
    - **Property 5: Participant list reflects join/leave event sequence**
    - **Validates: Requirements 9.3, 9.4**
    - Use fast-check to generate arbitrary sequences of UserJoined/UserLeft events and verify displayed set matches joined-but-not-left users

  - [ ]* 10.8 Write property tests for ChatPanel rendering
    - **Property 6: Chat messages render completely**
    - **Property 7: Own-message styling distinction**
    - **Validates: Requirements 10.1, 10.3, 10.5**
    - Use fast-check to generate arbitrary message sequences and verify all render with name/text/timestamp; verify own vs other styling based on senderId

  - [ ]* 10.9 Write property tests for hand raise and attendance
    - **Property 8: Hand raise indicator reflects event state**
    - **Property 9: Attendance duration calculation**
    - **Validates: Requirements 11.3, 12.1, 12.2, 12.3**
    - Use fast-check to generate arbitrary HandStatusChanged sequences and verify indicator state; generate timestamp pairs and verify duration arithmetic

- [ ] 11. Implement NotificationBell component and navbar integration
  - [~] 11.1 Create `components/features/NotificationBell.tsx`
    - Connect to NotificationHub via `signalrManager.connect("notifications")`
    - Maintain notifications array in local state
    - Show bell icon (Lucide `Bell`) with unread count badge (count of `read === false` items)
    - Hide badge when all notifications are read
    - On click: toggle dropdown showing recent notifications (title, message, timestamp, type icon)
    - Clicking a notification marks it as read and navigates if `classId` present
    - Show toast on new notification arrival
    - Handle silent reconnection on connection loss
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6_

  - [~] 11.2 Integrate `NotificationBell` into `components/layout/Navbar.tsx`
    - Add `NotificationBell` to the right section of the navbar (before language switcher)
    - Only render when user is authenticated (check localStorage for token)
    - _Requirements: 13.3_

  - [ ]* 11.3 Write property test for notification unread count
    - **Property 10: Notification unread count**
    - **Validates: Requirements 13.3**
    - Use fast-check to generate arbitrary NotificationItem arrays and verify badge count equals items where `read === false`; verify badge hidden when all read

- [ ] 12. Responsive polish and final integration
  - [~] 12.1 Apply responsive layout polish across all LMS pages
    - Verify Teacher/Student Dashboard: single-column below 768px, multi-column grid at 768px+
    - Verify Live Classroom: stacked layout on mobile (content → chat → participants)
    - Verify Class Detail pages: proper spacing and readability on mobile
    - Use Tailwind responsive prefixes (`md:`, `lg:`) consistently
    - Ensure consistent design system: rounded-xl cards, soft shadows, Inter font, 8pt spacing grid
    - Use Lucide React icons throughout (no mixing icon libraries)
    - Remove any cart/e-commerce/payment UI from LMS pages
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6_

- [~] 13. Final checkpoint — Full integration verification
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The frontend connects to the existing Edunex backend — no backend changes needed
- SignalR hubs are at `/hubs/live-class` and `/hubs/notifications` (relative to API base URL)
- All text must use i18n dictionary keys — no hardcoded strings in components
- `"use client"` directive only on components requiring interactivity (state, effects, event handlers)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "2.1", "2.2", "2.3"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3"] },
    { "id": 3, "tasks": ["3.4", "3.5", "5.1", "7.1"] },
    { "id": 4, "tasks": ["5.2", "5.3", "7.2", "6.1", "8.1"] },
    { "id": 5, "tasks": ["6.2", "8.2"] },
    { "id": 6, "tasks": ["10.1"] },
    { "id": 7, "tasks": ["10.2", "10.3", "10.4", "10.5"] },
    { "id": 8, "tasks": ["10.6", "10.7", "10.8", "10.9"] },
    { "id": 9, "tasks": ["11.1"] },
    { "id": 10, "tasks": ["11.2", "11.3"] },
    { "id": 11, "tasks": ["12.1"] }
  ]
}
```

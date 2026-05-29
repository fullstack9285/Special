# Requirements Document

## Introduction

This document specifies the frontend requirements for adding full LMS (Learning Management System) functionality to the Learnova platform. The existing backend (Edunex.Backend) already provides REST API endpoints via ClassesController and real-time communication via LiveClassHub and NotificationHub (SignalR). This feature set builds the frontend pages and components that connect to those existing services, enabling teachers to manage classes and students to participate in live lessons, access materials, and receive real-time notifications.

## Glossary

- **Teacher_Dashboard**: The frontend page at `/[lang]/teacher` where teachers manage their classes, students, and materials
- **Student_Dashboard**: The frontend page at `/[lang]/student` where students view enrolled classes, access materials, and join live lessons
- **Class_Detail_Page**: The frontend page at `/[lang]/teacher/classes/[id]` or `/[lang]/student/classes/[id]` showing full class information
- **Live_Classroom**: The frontend page at `/[lang]/live/[classId]` providing real-time video, chat, and participant tracking
- **Material_Panel**: The UI section within a class detail page that displays uploaded files (PDFs, videos, documents)
- **Participant_List**: The UI component in the Live_Classroom showing connected users and their join/leave status
- **Notification_System**: The frontend service that connects to NotificationHub via SignalR and displays real-time alerts
- **Attendance_Tracker**: The UI component that records and displays how long each student stayed in a live lesson
- **API_Client**: The existing axios-based HTTP client in `lib/api.ts` used for all backend communication
- **SignalR_Client**: The frontend client library used to connect to LiveClassHub and NotificationHub
- **i18n_System**: The internationalization system supporting Azerbaijani (az), English (en), and Russian (ru) locales

## Requirements

### Requirement 1: Teacher Dashboard — Class List View

**User Story:** As a teacher, I want to see all my classes on a dashboard page, so that I can quickly navigate to manage any class.

#### Acceptance Criteria

1. WHEN the Teacher_Dashboard page loads, THE Teacher_Dashboard SHALL fetch the teacher's classes from the `GET /api/classes` endpoint using the API_Client
2. WHEN the API returns class data, THE Teacher_Dashboard SHALL render each class as a card displaying the class title, description, category, and creation date
3. WHEN the teacher clicks a class card, THE Teacher_Dashboard SHALL navigate to the Class_Detail_Page for that class at `/[lang]/teacher/classes/[id]`
4. THE Teacher_Dashboard SHALL display a "Create Class" button that opens a class creation form
5. WHEN the API request fails, THE Teacher_Dashboard SHALL display a user-friendly error state with a retry button
6. THE Teacher_Dashboard SHALL render all visible text using the i18n_System in the current locale (az, en, or ru)
7. THE Teacher_Dashboard SHALL be responsive, displaying a single-column layout on mobile (below 768px) and a multi-column grid on desktop

### Requirement 2: Teacher Dashboard — Class Creation

**User Story:** As a teacher, I want to create a new class from my dashboard, so that I can start organizing students and materials.

#### Acceptance Criteria

1. WHEN the teacher submits the class creation form with a title, description, category, and price, THE Teacher_Dashboard SHALL send a `POST /api/classes` request with the form data using the API_Client
2. WHEN the API returns a successful response, THE Teacher_Dashboard SHALL add the new class to the displayed list without a full page reload
3. WHEN the API returns a validation error, THE Teacher_Dashboard SHALL display the error message adjacent to the relevant form field
4. THE Teacher_Dashboard SHALL disable the submit button and show a loading indicator while the creation request is in progress
5. THE Teacher_Dashboard SHALL validate that the title field is non-empty before allowing form submission

### Requirement 3: Teacher Class Detail — Student Management

**User Story:** As a teacher, I want to view, add, and remove students from my class, so that I can control class enrollment.

#### Acceptance Criteria

1. WHEN the Class_Detail_Page loads for a teacher, THE Class_Detail_Page SHALL fetch the student roster from `GET /api/classes/{id}/students` using the API_Client
2. WHEN the teacher submits a student email in the add-student form, THE Class_Detail_Page SHALL send a `POST /api/classes/{id}/students` request with the email
3. WHEN the API returns a success response for adding a student, THE Class_Detail_Page SHALL append the new student to the displayed roster
4. WHEN the API returns an error (student not found, already enrolled, or no active subscription), THE Class_Detail_Page SHALL display the specific error message from the API response
5. WHEN the teacher clicks the remove button for a student, THE Class_Detail_Page SHALL send a `DELETE /api/classes/{id}/students/{studentId}` request and remove the student from the displayed list upon success
6. THE Class_Detail_Page SHALL display each student's full name, email, payment status, and enrollment date

### Requirement 4: Teacher Class Detail — Material Upload and Display

**User Story:** As a teacher, I want to upload learning materials (PDFs, videos, documents) to my class, so that students can access them.

#### Acceptance Criteria

1. WHEN the Class_Detail_Page loads, THE Material_Panel SHALL fetch materials from `GET /api/classes/{id}/materials` and display them sorted by upload date (newest first)
2. WHEN the teacher selects a file via the upload input, THE Material_Panel SHALL send a `POST /api/classes/{id}/materials` request with the file as multipart form data including the fileType field
3. WHEN the upload succeeds, THE Material_Panel SHALL add the new material to the displayed list without a full page reload
4. WHILE a file upload is in progress, THE Material_Panel SHALL display a progress indicator and disable additional uploads
5. THE Material_Panel SHALL display each material's file name, file type icon (distinct icons for PDF, video, and document), and upload date
6. IF the file upload fails, THEN THE Material_Panel SHALL display an error message indicating the failure reason

### Requirement 5: Teacher Class Detail — Start Live Lesson

**User Story:** As a teacher, I want to start a live lesson from my class detail page, so that I can teach students in real time.

#### Acceptance Criteria

1. THE Class_Detail_Page SHALL display a "Start Live Lesson" button for the teacher
2. WHEN the teacher clicks "Start Live Lesson", THE Class_Detail_Page SHALL navigate to the Live_Classroom page at `/[lang]/live/[classId]`
3. THE Class_Detail_Page SHALL render the "Start Live Lesson" button with a distinct visual style (primary action color) to differentiate it from other actions

### Requirement 6: Student Dashboard — Enrolled Classes View

**User Story:** As a student, I want to see all classes I am enrolled in, so that I can access my learning materials and join live lessons.

#### Acceptance Criteria

1. WHEN the Student_Dashboard page loads, THE Student_Dashboard SHALL fetch enrolled classes from `GET /api/classes` using the API_Client (the backend returns only paid-enrolled classes for students)
2. WHEN the API returns class data, THE Student_Dashboard SHALL render each class as a card displaying the class title, description, category, and teacher name
3. WHEN the student clicks a class card, THE Student_Dashboard SHALL navigate to the student Class_Detail_Page at `/[lang]/student/classes/[id]`
4. WHEN the API request fails, THE Student_Dashboard SHALL display a user-friendly error state with a retry button
5. THE Student_Dashboard SHALL render all visible text using the i18n_System in the current locale
6. THE Student_Dashboard SHALL be responsive, displaying a single-column layout on mobile and a multi-column grid on desktop

### Requirement 7: Student Class Detail — Materials Access

**User Story:** As a student, I want to view and download materials uploaded by my teacher, so that I can study the course content.

#### Acceptance Criteria

1. WHEN the student Class_Detail_Page loads, THE Material_Panel SHALL fetch materials from `GET /api/classes/{id}/materials` using the API_Client
2. THE Material_Panel SHALL display each material with its file name, file type icon, file size, and upload date
3. WHEN the student clicks a material item, THE Material_Panel SHALL open or download the file using the material's fileUrl
4. IF the API returns a 403 status (access denied), THEN THE Material_Panel SHALL display a message indicating the student does not have paid access to this class

### Requirement 8: Student Class Detail — Join Live Lesson

**User Story:** As a student, I want to join a live lesson from my class detail page, so that I can participate in real-time instruction.

#### Acceptance Criteria

1. THE student Class_Detail_Page SHALL display a "Join Live Lesson" button
2. WHEN the student clicks "Join Live Lesson", THE Class_Detail_Page SHALL first call `GET /api/classes/{id}/join-check` to verify access
3. WHEN the join-check returns success, THE Class_Detail_Page SHALL navigate to the Live_Classroom page at `/[lang]/live/[classId]`
4. IF the join-check returns a 403 status, THEN THE Class_Detail_Page SHALL display an access-denied message without navigating

### Requirement 9: Live Classroom — SignalR Connection and Participant Tracking

**User Story:** As a teacher or student, I want to join a live classroom with real-time communication, so that I can participate in or conduct a lesson.

#### Acceptance Criteria

1. WHEN the Live_Classroom page loads, THE Live_Classroom SHALL establish a SignalR connection to the LiveClassHub with the classId as a query parameter
2. WHEN the SignalR connection is established, THE Participant_List SHALL display the current user as connected
3. WHEN a "UserJoined" event is received from SignalR, THE Participant_List SHALL add the user (with their name and role) to the displayed list
4. WHEN a "UserLeft" event is received from SignalR, THE Participant_List SHALL remove the user from the displayed list
5. IF the SignalR connection receives an "AccessDenied" event, THEN THE Live_Classroom SHALL display an access-denied message and redirect the user back to their dashboard
6. WHEN the user leaves the Live_Classroom page (navigates away or closes the tab), THE Live_Classroom SHALL gracefully disconnect from the SignalR hub

### Requirement 10: Live Classroom — Real-Time Chat

**User Story:** As a participant in a live lesson, I want to send and receive chat messages, so that I can communicate during the lesson.

#### Acceptance Criteria

1. THE Live_Classroom SHALL display a chat panel showing all messages received via the "ReceiveMessage" SignalR event
2. WHEN the user submits a message in the chat input, THE Live_Classroom SHALL invoke the "SendMessage" method on the LiveClassHub with the classId and message text
3. THE Live_Classroom SHALL display each chat message with the sender's name, message text, and timestamp
4. THE Live_Classroom SHALL auto-scroll the chat panel to the most recent message when a new message arrives
5. THE Live_Classroom SHALL distinguish visually between messages sent by the current user and messages from other participants

### Requirement 11: Live Classroom — Hand Raise Feature

**User Story:** As a student in a live lesson, I want to raise my hand to signal the teacher, so that I can ask a question without interrupting.

#### Acceptance Criteria

1. THE Live_Classroom SHALL display a "Raise Hand" toggle button for student participants
2. WHEN the student clicks "Raise Hand", THE Live_Classroom SHALL invoke the "RaiseHand" method on the LiveClassHub with the classId and raised status (true)
3. WHEN a "HandStatusChanged" event is received, THE Participant_List SHALL display a visual indicator next to the participant who raised their hand
4. WHEN the student clicks "Lower Hand", THE Live_Classroom SHALL invoke the "RaiseHand" method with raised status (false) and the visual indicator SHALL be removed

### Requirement 12: Attendance Tracking Display

**User Story:** As a teacher, I want to see which students joined my live lesson and how long they stayed, so that I can track attendance.

#### Acceptance Criteria

1. WHEN a "UserJoined" event is received in the Live_Classroom, THE Attendance_Tracker SHALL record the join timestamp for that participant
2. WHEN a "UserLeft" event is received, THE Attendance_Tracker SHALL record the leave timestamp and calculate the duration the participant was present
3. THE Attendance_Tracker SHALL display a list of all participants who joined the session, including their name, join time, leave time (or "Still connected"), and total duration
4. THE Attendance_Tracker SHALL be visible only to the teacher role within the Live_Classroom
5. WHILE a participant is still connected, THE Attendance_Tracker SHALL display a live-updating duration counter for that participant

### Requirement 13: Real-Time Notification System

**User Story:** As a student, I want to receive real-time notifications when a live lesson starts or new materials are uploaded, so that I stay informed without refreshing the page.

#### Acceptance Criteria

1. WHEN the application loads for an authenticated user, THE Notification_System SHALL establish a SignalR connection to the NotificationHub
2. WHEN a notification event is received from the NotificationHub, THE Notification_System SHALL display a toast notification with the message content
3. THE Notification_System SHALL display a notification bell icon in the navigation bar showing the count of unread notifications
4. WHEN the user clicks the notification bell, THE Notification_System SHALL display a dropdown list of recent notifications
5. IF the SignalR connection is lost, THEN THE Notification_System SHALL attempt to reconnect automatically with exponential backoff
6. THE Notification_System SHALL persist the connection across page navigations within the application

### Requirement 14: Internationalization for LMS Pages

**User Story:** As a user, I want all LMS pages to be available in Azerbaijani, English, and Russian, so that I can use the platform in my preferred language.

#### Acceptance Criteria

1. THE Teacher_Dashboard, Student_Dashboard, Class_Detail_Page, and Live_Classroom SHALL load text content from the i18n_System dictionary for the active locale
2. WHEN the user switches locale via the language selector, THE i18n_System SHALL reload the page content in the selected language without losing application state
3. THE i18n_System SHALL include translation keys for all static text in the LMS pages including button labels, headings, error messages, and placeholder text
4. THE i18n_System SHALL fall back to Azerbaijani (az) locale when a requested locale is not available

### Requirement 15: Responsive Layout and Design Consistency

**User Story:** As a user, I want the LMS pages to be visually consistent with the existing Learnova design and work well on all screen sizes, so that I have a seamless experience.

#### Acceptance Criteria

1. THE Teacher_Dashboard, Student_Dashboard, Class_Detail_Page, and Live_Classroom SHALL use the existing design system (light theme, Inter font, 8pt spacing grid, rounded cards with soft shadows)
2. THE Live_Classroom SHALL adapt its layout for mobile by stacking the video area, chat panel, and participant list vertically
3. WHILE the viewport width is below 768px, THE Teacher_Dashboard and Student_Dashboard SHALL display class cards in a single-column layout
4. WHILE the viewport width is 768px or above, THE Teacher_Dashboard and Student_Dashboard SHALL display class cards in a multi-column grid layout
5. THE LMS pages SHALL use Lucide React icons consistently with the rest of the application
6. THE LMS pages SHALL not include any cart, e-commerce, or payment UI elements

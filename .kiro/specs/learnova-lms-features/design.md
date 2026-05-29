# Design Document: Learnova LMS Features

## Overview

This design covers the frontend architecture for the Learnova LMS feature set — a collection of Next.js pages and React components that connect to the existing Edunex backend REST API and SignalR hubs. The system enables teachers to manage classes/students/materials and conduct live lessons, while students can access enrolled classes, view materials, and participate in real-time sessions with chat and hand-raise capabilities.

The frontend is built on Next.js 16 (App Router), React 19, Tailwind CSS v4, and TypeScript. Real-time communication uses `@microsoft/signalr` connecting to two hubs: `LiveClassHub` (live classroom events) and `NotificationHub` (push notifications).

**Key Design Decisions:**
- **Singleton SignalR manager** — A single connection manager handles lifecycle, reconnection, and token injection for both hubs, avoiding duplicate connections across page navigations.
- **Client components with server layout** — Pages use Next.js server components for layout/i18n dictionary loading, with `"use client"` boundaries for interactive content that needs SignalR and state.
- **Colocated feature components** — All LMS-specific components live under `components/features/` to maintain separation from layout primitives.
- **No global state library** — React context + `useRef` for SignalR connections; component-local state for UI. The app is not complex enough to warrant Redux/Zustand overhead.

## Architecture

```mermaid
graph TB
    subgraph "Next.js Frontend"
        subgraph "Pages (App Router)"
            TD["/[lang]/teacher"]
            TCD["/[lang]/teacher/classes/[id]"]
            SD["/[lang]/student"]
            SCD["/[lang]/student/classes/[id]"]
            LC["/[lang]/live/[classId]"]
        end

        subgraph "Shared Services"
            API["lib/api.ts (axios)"]
            SR["lib/signalr.ts (connection manager)"]
            I18N["lib/i18n.ts (dictionaries)"]
        end

        subgraph "Feature Components"
            CC["ClassCard"]
            ML["MaterialList"]
            SRO["StudentRoster"]
            CP["ChatPanel"]
            PL["ParticipantList"]
            AT["AttendanceTracker"]
            NB["NotificationBell"]
        end
    end

    subgraph "Backend (Edunex)"
        REST["REST API (/api/classes/*)"]
        LCH["LiveClassHub (/hubs/live-class)"]
        NH["NotificationHub (/hubs/notifications)"]
    end

    TD --> API
    TCD --> API
    SD --> API
    SCD --> API
    LC --> SR
    NB --> SR

    API --> REST
    SR --> LCH
    SR --> NH
```

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Page as Next.js Page
    participant API as lib/api.ts
    participant SR as lib/signalr.ts
    participant Backend as Edunex API
    participant Hub as SignalR Hub

    Note over User,Hub: Page Load Flow (Teacher/Student Dashboard)
    User->>Page: Navigate to dashboard
    Page->>API: GET /api/classes
    API->>Backend: HTTP GET (JWT in header)
    Backend-->>API: Class[] response
    API-->>Page: Render ClassCard grid

    Note over User,Hub: Live Classroom Flow
    User->>Page: Navigate to /live/[classId]
    Page->>SR: connect("live-class", {classId})
    SR->>Hub: WebSocket handshake + JWT
    Hub-->>SR: Connection established
    Hub-->>SR: UserJoined event (broadcast)
    SR-->>Page: onUserJoined callback
    Page->>Page: Update ParticipantList

    User->>Page: Type chat message
    Page->>SR: invoke("SendMessage", classId, text)
    SR->>Hub: SendMessage
    Hub-->>SR: ReceiveMessage (broadcast)
    SR-->>Page: onReceiveMessage callback
    Page->>Page: Append to ChatPanel
```

### SignalR Connection Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Disconnected
    Disconnected --> Connecting: connect()
    Connecting --> Connected: onConnected
    Connecting --> Reconnecting: connection failed
    Connected --> Disconnected: disconnect()
    Connected --> Reconnecting: connection lost
    Reconnecting --> Connected: reconnected
    Reconnecting --> Disconnected: max retries exceeded
```

## Components and Interfaces

### lib/signalr.ts — SignalR Connection Manager

```typescript
interface SignalRManager {
  // Connect to a specific hub. Returns cleanup function.
  connect(hub: "live-class" | "notifications", options?: ConnectionOptions): Promise<HubConnection>;
  
  // Disconnect from a specific hub
  disconnect(hub: "live-class" | "notifications"): Promise<void>;
  
  // Get existing connection (or null)
  getConnection(hub: "live-class" | "notifications"): HubConnection | null;
}

interface ConnectionOptions {
  queryParams?: Record<string, string>;  // e.g., { classId: "..." }
  onReconnecting?: () => void;
  onReconnected?: () => void;
  onClose?: (error?: Error) => void;
}
```

**Behavior:**
- Reads JWT from `localStorage` and passes as `accessTokenFactory`
- Uses `withAutomaticReconnect([0, 2000, 5000, 10000, 30000])` for exponential backoff
- Maintains singleton connections per hub — calling `connect` twice returns the same instance
- `disconnect` removes all listeners and stops the connection

### Pages

| Page | Route | Role | Data Source |
|------|-------|------|-------------|
| TeacherDashboard | `/[lang]/teacher` | Teacher | `GET /api/classes` |
| TeacherClassDetail | `/[lang]/teacher/classes/[id]` | Teacher | `GET /api/classes/{id}`, students, materials |
| StudentDashboard | `/[lang]/student` | Student | `GET /api/classes` |
| StudentClassDetail | `/[lang]/student/classes/[id]` | Student | `GET /api/classes/{id}`, materials |
| LiveClassroom | `/[lang]/live/[classId]` | Both | SignalR LiveClassHub |

### Feature Components

| Component | Props | Responsibility |
|-----------|-------|----------------|
| `ClassCard` | `{ class: ClassData, lang: string, role: "teacher" \| "student" }` | Renders a single class as a card with title, description, category, date. Click navigates to detail. |
| `MaterialList` | `{ classId: string, canUpload: boolean, lang: string }` | Fetches and displays materials. If `canUpload`, shows upload form. |
| `StudentRoster` | `{ classId: string, lang: string }` | Fetches student list, provides add/remove actions. Teacher-only. |
| `ChatPanel` | `{ connection: HubConnection, classId: string, currentUserId: string }` | Subscribes to `ReceiveMessage`, renders messages, sends via `SendMessage`. |
| `ParticipantList` | `{ connection: HubConnection, currentUserId: string }` | Subscribes to `UserJoined`/`UserLeft`/`HandStatusChanged`, renders participant list. |
| `AttendanceTracker` | `{ connection: HubConnection }` | Records join/leave timestamps, calculates durations. Teacher-only visibility. |
| `NotificationBell` | `{ lang: string }` | Connects to NotificationHub, shows unread count badge, dropdown of recent notifications. |

### SignalR Event Schemas

#### LiveClassHub Events (Server → Client)

```typescript
// Received when a user joins the class group
interface UserJoinedEvent {
  userId: string;
  fullName: string;
  role: "Teacher" | "Student" | "Admin";
}

// Received when a user disconnects
interface UserLeftEvent {
  userId: string;
}

// Received when a message is sent to the class
interface ReceiveMessageEvent {
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string; // ISO 8601
}

// Received when a student raises/lowers hand
interface HandStatusChangedEvent {
  userId: string;
  userName: string;
  isRaised: boolean;
}

// Received when access is denied during connection
interface AccessDeniedEvent {
  message: string;
}
```

#### LiveClassHub Methods (Client → Server)

```typescript
// Send a chat message to the class group
hub.invoke("SendMessage", classId: string, message: string): Promise<void>

// Raise or lower hand
hub.invoke("RaiseHand", classId: string, raised: boolean): Promise<void>
```

#### NotificationHub Events (Server → Client)

```typescript
// Received when a notification is pushed to the user
interface NotificationEvent {
  id: string;
  title: string;
  message: string;
  type: "live-started" | "material-uploaded" | "general";
  timestamp: string; // ISO 8601
  classId?: string;
}
```

## Data Models

### Frontend TypeScript Interfaces

```typescript
// Mirrors backend Class entity
interface ClassData {
  id: string;
  teacherId: string;
  title: string;
  description: string;
  category: string;
  price: number;
  createdAt: string;
  teacher?: {
    id: string;
    fullName: string;
    email: string;
  };
}

// Mirrors backend Material entity
interface MaterialData {
  id: string;
  classId: string;
  fileUrl: string;
  fileName: string;
  fileType: "video" | "pdf" | "image" | "document";
  uploadedAt: string;
}

// Student roster item (from GET /classes/{id}/students)
interface StudentEnrollment {
  enrollmentId: string;
  studentId: string;
  fullName: string;
  email: string;
  paymentStatus: "Paid" | "Unpaid";
  enrolledAt: string;
}

// Chat message (local state)
interface ChatMessage {
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isOwn: boolean; // computed client-side
}

// Participant in live classroom (local state)
interface Participant {
  userId: string;
  fullName: string;
  role: "Teacher" | "Student" | "Admin";
  handRaised: boolean;
  joinedAt: string; // ISO timestamp recorded client-side
}

// Attendance record (teacher-only local state)
interface AttendanceRecord {
  userId: string;
  fullName: string;
  joinedAt: Date;
  leftAt: Date | null;
  duration: number; // seconds, live-updated
}

// Notification item
interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "live-started" | "material-uploaded" | "general";
  timestamp: string;
  classId?: string;
  read: boolean;
}
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: ClassCard renders all required fields

*For any* valid `ClassData` object and any role ("teacher" or "student"), the `ClassCard` component SHALL render the class title, description, and category. When role is "teacher", it SHALL also render the creation date. When role is "student", it SHALL also render the teacher's full name.

**Validates: Requirements 1.2, 3.6, 6.2**

### Property 2: Empty/whitespace title rejection

*For any* string composed entirely of whitespace characters (including empty string), the class creation form SHALL reject submission and the form SHALL not trigger an API request.

**Validates: Requirements 2.5**

### Property 3: Materials display in chronological order (newest first)

*For any* array of `MaterialData` objects with distinct `uploadedAt` timestamps, the `MaterialList` component SHALL render them in descending order by `uploadedAt` (newest first).

**Validates: Requirements 4.1**

### Property 4: Material renders correct file type icon and all fields

*For any* valid `MaterialData` object, the `MaterialList` component SHALL render the file name, upload date, and a file type icon that is distinct per `fileType` value (PDF icon for "pdf", video icon for "video", image icon for "image", document icon for "document").

**Validates: Requirements 4.5, 7.2**

### Property 5: Participant list reflects join/leave event sequence

*For any* sequence of `UserJoined` and `UserLeft` events, the `ParticipantList` component SHALL display exactly the set of users who have joined but not yet left — each with their correct `fullName` and `role`.

**Validates: Requirements 9.3, 9.4**

### Property 6: Chat messages render completely

*For any* sequence of `ReceiveMessage` events, the `ChatPanel` component SHALL display all received messages, and each message SHALL include the sender's name, message text, and a formatted timestamp.

**Validates: Requirements 10.1, 10.3**

### Property 7: Own-message styling distinction

*For any* chat message, if the message's `senderId` equals the current user's ID, the message SHALL be rendered with a visually distinct "own message" style class. If `senderId` does not equal the current user's ID, it SHALL be rendered with the "other message" style class.

**Validates: Requirements 10.5**

### Property 8: Hand raise indicator reflects event state

*For any* `HandStatusChanged` event where `isRaised` is true, the `ParticipantList` SHALL display a hand-raised visual indicator next to the corresponding participant. When a subsequent event sets `isRaised` to false for the same user, the indicator SHALL be removed.

**Validates: Requirements 11.3**

### Property 9: Attendance duration calculation

*For any* pair of `UserJoined` and `UserLeft` events for the same user, the `AttendanceTracker` SHALL compute the duration as the difference between the leave timestamp and the join timestamp (in seconds). The displayed record SHALL include the participant's name, join time, leave time, and computed duration.

**Validates: Requirements 12.1, 12.2, 12.3**

### Property 10: Notification unread count

*For any* array of `NotificationItem` objects, the notification bell badge SHALL display a count equal to the number of items where `read === false`. If all items are read, the badge SHALL not be displayed.

**Validates: Requirements 13.3**

## Error Handling

| Scenario | Component | Behavior |
|----------|-----------|----------|
| API fetch fails (network/5xx) | Dashboard pages | Show error card with retry button; no crash |
| API returns 403 | Student pages | Show "access denied" message with link to subscription |
| API returns 404 | Class detail pages | Show "class not found" state |
| API validation error (400) | Create class form | Display field-level error messages from response |
| File upload fails | MaterialList | Show inline error toast; re-enable upload button |
| SignalR connection fails | Live Classroom | Show "connecting..." overlay; auto-retry via manager |
| SignalR AccessDenied event | Live Classroom | Show access-denied modal; redirect to dashboard after 3s |
| SignalR connection lost mid-session | Live Classroom | Show reconnecting banner; auto-reconnect with backoff |
| NotificationHub connection lost | NotificationBell | Silent reconnect; no user-facing error unless persistent |
| Invalid classId in URL | Live Classroom | Redirect to dashboard with error toast |

**Error Boundary Strategy:**
- Each page wraps its content in a React error boundary that catches render errors and shows a fallback UI
- API errors are caught in `try/catch` within `useEffect` or event handlers — never thrown to boundary
- SignalR errors are handled by the connection manager's `onClose` callback

## Testing Strategy

### Unit Tests (Example-Based)

- **Component rendering**: Verify each component renders correctly with mock data
- **Navigation**: Verify click handlers produce correct router.push calls
- **Loading states**: Verify spinners/disabled states during async operations
- **Error states**: Verify error messages for 403, 404, network failures
- **Responsive layout**: Verify correct CSS classes at breakpoints
- **i18n**: Verify text matches dictionary for each locale
- **Role-based visibility**: Verify teacher-only components hidden for students

### Property-Based Tests

**Library:** [fast-check](https://github.com/dubzzz/fast-check) (TypeScript PBT library, well-maintained, integrates with Vitest)

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with: `Feature: learnova-lms-features, Property {N}: {title}`

**Properties to implement:**
1. ClassCard field rendering (arbitrary ClassData)
2. Whitespace title validation (arbitrary whitespace strings)
3. Material sort order (arbitrary MaterialData arrays)
4. Material icon mapping (arbitrary fileType values)
5. Participant list state from event sequences (arbitrary join/leave sequences)
6. Chat message completeness (arbitrary message sequences)
7. Own-message styling (arbitrary senderId vs currentUserId)
8. Hand raise indicator state (arbitrary HandStatusChanged sequences)
9. Attendance duration arithmetic (arbitrary timestamp pairs)
10. Notification unread count (arbitrary NotificationItem arrays)

### Integration Tests

- **API client calls**: Verify correct endpoints called with correct payloads (mocked axios)
- **SignalR connection**: Verify connection established with correct URL and query params (mocked @microsoft/signalr)
- **Page-level flows**: Mount full page with mocked API, verify end-to-end user flows (create class, add student, join live)

### What Is NOT Property-Tested (and why)

- **Responsive CSS**: Layout is determined by Tailwind classes, not computed from input — use snapshot/visual tests
- **i18n text loading**: Finite set of 3 locales — example tests cover all cases
- **SignalR reconnection backoff**: Configured intervals, not computed — integration test with timer mocks
- **Navigation routing**: Template string interpolation — example tests sufficient

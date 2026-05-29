# Design Document: Learnova Backend Microservices

## Overview

This design describes the decomposition of the existing Edunex monolithic .NET backend into 5 independent microservices plus an API Gateway. The architecture follows Clean Architecture per service, database-per-service isolation, and event-driven asynchronous communication via RabbitMQ.

The system migrates from a single PostgreSQL database with shared Entity Framework context to 5 isolated databases, each owned exclusively by one service. The existing Payriff payment integration, JWT authentication, and SignalR real-time capabilities are preserved and distributed across the appropriate services.

**Key Design Decisions:**
- **YARP** for API Gateway (native .NET reverse proxy, no external dependency)
- **RabbitMQ** with MassTransit for event-driven messaging (mature .NET library with retry, dead-letter, and saga support)
- **MediatR** for CQRS in Booking and Payment services (separates command/query concerns cleanly)
- **Redis** for distributed caching (tutor profiles, session data)
- **FluentValidation** for request validation (declarative, testable validation rules)
- **Serilog** for structured logging with correlation ID propagation

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        FE[Frontend - Next.js]
    end

    subgraph "API Gateway (Port 5000)"
        GW[YARP Reverse Proxy]
        RL[Rate Limiter]
        AM[Auth Middleware]
    end

    subgraph "Microservices"
        AUTH[Auth Service :5001]
        TUTOR[Tutor Service :5002]
        BOOK[Booking Service :5003]
        PAY[Payment Service :5004]
        NOTIF[Notification Service :5005]
    end

    subgraph "Data Stores"
        DB1[(auth_db)]
        DB2[(tutor_db)]
        DB3[(booking_db)]
        DB4[(payment_db)]
        DB5[(notification_db)]
        REDIS[(Redis Cache)]
    end

    subgraph "Messaging"
        RMQ[RabbitMQ]
    end

    FE --> GW
    GW --> RL --> AM
    AM --> AUTH
    AM --> TUTOR
    AM --> BOOK
    AM --> PAY
    AM --> NOTIF

    AUTH --> DB1
    TUTOR --> DB2
    BOOK --> DB3
    PAY --> DB4
    NOTIF --> DB5

    AUTH --> REDIS
    TUTOR --> REDIS
    BOOK --> REDIS

    AUTH -.->|UserRegistered| RMQ
    BOOK -.->|BookingConfirmed/Cancelled/Completed| RMQ
    PAY -.->|PaymentCompleted/RefundInitiated| RMQ
    RMQ -.-> PAY
    RMQ -.-> NOTIF
    RMQ -.-> TUTOR

    BOOK -->|Sync: Check Availability| TUTOR
```

### Service Interaction Flows

```mermaid
sequenceDiagram
    participant C as Client
    participant GW as API Gateway
    participant A as Auth Service
    participant T as Tutor Service
    participant B as Booking Service
    participant P as Payment Service
    participant N as Notification Service
    participant MQ as RabbitMQ

    Note over C,N: Booking Flow (Happy Path)

    C->>GW: POST /api/bookings
    GW->>GW: Validate JWT, extract claims
    GW->>B: Forward + X-User-Id, X-User-Role
    B->>T: GET /api/internal/tutors/{id}/availability
    T-->>B: Available slots
    B->>B: Validate no conflict, create booking (Pending)
    B-->>GW: 201 Created (Booking)
    GW-->>C: 201 Created

    Note over B,N: Tutor Confirms Booking

    C->>GW: PUT /api/bookings/{id}/confirm
    GW->>B: Forward
    B->>B: Transition Pending → Confirmed
    B->>MQ: Publish BookingConfirmedEvent
    B-->>GW: 200 OK
    GW-->>C: 200 OK

    MQ->>P: BookingConfirmedEvent
    P->>P: Initialize Payriff payment
    P->>MQ: Publish PaymentInitializedEvent

    MQ->>N: BookingConfirmedEvent
    N->>N: Send email + in-app notification

    Note over P,N: Payment Webhook

    P->>P: Receive Payriff webhook (Success)
    P->>MQ: Publish PaymentCompletedEvent
    MQ->>N: PaymentCompletedEvent
    N->>N: Send payment receipt notification
```

### Request Flow Through Gateway

```mermaid
flowchart LR
    A[Incoming Request] --> B{Anonymous Route?}
    B -->|Yes| C[Rate Limit: 100/min/IP]
    B -->|No| D[Validate JWT]
    D -->|Invalid| E[401 Unauthorized]
    D -->|Valid| F[Rate Limit: 300/min/user]
    C --> G[Route to Service]
    F --> H[Add X-User-Id, X-User-Role Headers]
    H --> G
    G --> I[Return Response]
```

## Components and Interfaces

### 1. API Gateway (Learnova.Gateway)

**Technology:** ASP.NET Core 8 + YARP

| Component | Responsibility |
|-----------|---------------|
| `ReverseProxyConfig` | YARP route/cluster configuration for all services |
| `JwtValidationMiddleware` | Validates tokens, extracts claims, sets forwarding headers |
| `RateLimitingMiddleware` | IP-based and user-based rate limiting via `System.Threading.RateLimiting` |
| `HealthAggregator` | Calls `/health` on all services, returns aggregated status |
| `ErrorStandardizer` | Catches downstream errors, returns uniform error envelope |

**Route Configuration:**
```
/api/auth/*       → http://auth-service:5001
/api/tutors/*     → http://tutor-service:5002
/api/bookings/*   → http://booking-service:5003
/api/payments/*   → http://payment-service:5004
/api/notifications/* → http://notification-service:5005
```

### 2. Auth Service (Learnova.Auth)

**Layers:**

| Layer | Key Types |
|-------|-----------|
| Domain | `User` entity, `UserRole` enum, `IUserRepository` |
| Application | `RegisterCommand`, `LoginCommand`, `RefreshTokenCommand`, handlers |
| Infrastructure | `AuthDbContext`, `UserRepository`, `JwtTokenGenerator`, `BCryptHasher` |
| API | `AuthController` (register, login, refresh, me) |

**Public API:**
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Authenticate, return tokens
- `POST /api/auth/refresh` — Refresh access token
- `GET /api/auth/me` — Get current user profile

**Events Published:** `UserRegisteredEvent { UserId, Email, FullName, Role, Timestamp }`

### 3. Tutor Service (Learnova.Tutor)

**Layers:**

| Layer | Key Types |
|-------|-----------|
| Domain | `TutorProfile`, `Availability`, `Review`, `ITutorRepository` |
| Application | `CreateProfileCommand`, `UpdateAvailabilityCommand`, `SearchTutorsQuery`, `SubmitReviewCommand` |
| Infrastructure | `TutorDbContext`, `TutorRepository`, Redis cache integration |
| API | `TutorsController`, `AvailabilityController`, `ReviewsController` |

**Public API:**
- `GET /api/tutors` — Search tutors (paginated, filtered)
- `GET /api/tutors/{id}` — Get tutor profile (public)
- `PUT /api/tutors/profile` — Create/update own profile
- `GET /api/tutors/{id}/availability` — Get availability slots
- `PUT /api/tutors/availability` — Update own availability
- `POST /api/tutors/{id}/reviews` — Submit review

**Internal API:**
- `GET /api/internal/tutors/{id}/availability` — Used by Booking Service (no auth)

**Events Consumed:** `BookingCompletedEvent` (unlocks review capability)

### 4. Booking Service (Learnova.Booking)

**Layers (CQRS):**

| Layer | Key Types |
|-------|-----------|
| Domain | `Booking` entity, `BookingStatus` enum, `IBookingRepository` |
| Application/Commands | `CreateBookingCommand`, `ConfirmBookingCommand`, `CancelBookingCommand`, `CompleteBookingCommand` + handlers |
| Application/Queries | `GetBookingQuery`, `ListBookingsQuery` + handlers |
| Infrastructure | `BookingDbContext`, `BookingRepository`, `TutorServiceClient` (HTTP) |
| API | `BookingsController` |

**Public API:**
- `POST /api/bookings` — Create booking
- `GET /api/bookings` — List bookings (filtered)
- `GET /api/bookings/{id}` — Get booking details
- `PUT /api/bookings/{id}/confirm` — Confirm (tutor only)
- `PUT /api/bookings/{id}/cancel` — Cancel
- `PUT /api/bookings/{id}/complete` — Mark completed (tutor only)

**Events Published:** `BookingConfirmedEvent`, `BookingCancelledEvent`, `BookingCompletedEvent`

### 5. Payment Service (Learnova.Payment)

**Layers (CQRS):**

| Layer | Key Types |
|-------|-----------|
| Domain | `Payment` entity, `PaymentStatus` enum, `IPaymentRepository` |
| Application/Commands | `InitializePaymentCommand`, `ProcessWebhookCommand`, `InitiateRefundCommand` + handlers |
| Application/Queries | `GetPaymentHistoryQuery` + handler |
| Infrastructure | `PaymentDbContext`, `PaymentRepository`, `PayriffClient`, `WebhookSignatureValidator` |
| API | `PaymentsController`, `WebhookController` |

**Public API:**
- `GET /api/payments` — Payment history (filtered)
- `GET /api/payments/{id}` — Payment details
- `POST /api/payments/{id}/refund` — Initiate refund

**Webhook Endpoint:**
- `POST /api/payments/webhook` — Payriff callback (anonymous, signature-validated)

**Events Published:** `PaymentCompletedEvent`, `RefundInitiatedEvent`
**Events Consumed:** `BookingConfirmedEvent` (triggers payment initialization)

### 6. Notification Service (Learnova.Notification)

**Layers:**

| Layer | Key Types |
|-------|-----------|
| Domain | `Notification` entity, `NotificationType` enum, `NotificationTemplate` |
| Application | `SendNotificationCommand`, `MarkAsReadCommand`, `GetNotificationsQuery` |
| Infrastructure | `NotificationDbContext`, `SmtpEmailSender`, `TemplateEngine`, `ReminderScheduler` |
| API | `NotificationsController` |

**Public API:**
- `GET /api/notifications` — List user notifications (paginated)
- `PUT /api/notifications/{id}/read` — Mark single as read
- `PUT /api/notifications/read-batch` — Mark batch as read

**Events Consumed:** `BookingConfirmedEvent`, `BookingCancelledEvent`, `BookingCompletedEvent`, `PaymentCompletedEvent`, `UserRegisteredEvent`

### 7. Shared Contracts (Learnova.Shared)

A NuGet package referenced by all services containing:
- Event DTOs (`BookingConfirmedEvent`, `PaymentCompletedEvent`, etc.)
- Shared value objects (`Money`, `DateRange`)
- Common middleware (`CorrelationIdMiddleware`)
- Base exception types (`DomainException`, `ValidationException`)
- Health check contracts

## Data Models

### Auth Service Database (auth_db)

```mermaid
erDiagram
    users {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar role
        boolean is_active
        timestamp created_at
    }
    refresh_tokens {
        uuid id PK
        uuid user_id FK
        varchar token UK
        timestamp expires_at
        boolean is_revoked
        timestamp created_at
    }
    users ||--o{ refresh_tokens : has
```

### Tutor Service Database (tutor_db)

```mermaid
erDiagram
    tutor_profiles {
        uuid id PK
        uuid user_id UK
        varchar full_name
        text bio
        string[] subjects
        decimal hourly_rate
        string[] languages
        int years_experience
        decimal average_rating
        int review_count
        timestamp created_at
        timestamp updated_at
    }
    availability_slots {
        uuid id PK
        uuid tutor_profile_id FK
        int day_of_week
        time start_time
        time end_time
        boolean is_active
    }
    reviews {
        uuid id PK
        uuid tutor_profile_id FK
        uuid student_id
        uuid booking_id
        int rating
        text comment
        timestamp created_at
    }
    completed_bookings {
        uuid id PK
        uuid tutor_id
        uuid student_id
        uuid booking_id UK
        timestamp completed_at
    }
    tutor_profiles ||--o{ availability_slots : has
    tutor_profiles ||--o{ reviews : receives
```

### Booking Service Database (booking_db)

```mermaid
erDiagram
    bookings {
        uuid id PK
        uuid student_id
        uuid tutor_id
        date booking_date
        time start_time
        time end_time
        varchar status
        varchar cancellation_reason
        timestamp created_at
        timestamp updated_at
    }
    booking_events {
        uuid id PK
        uuid booking_id FK
        varchar event_type
        jsonb event_data
        timestamp occurred_at
    }
    bookings ||--o{ booking_events : tracks
```

### Payment Service Database (payment_db)

```mermaid
erDiagram
    payments {
        uuid id PK
        uuid booking_id
        uuid student_id
        uuid tutor_id
        decimal amount
        varchar currency
        varchar status
        varchar provider_tx_id UK
        varchar payment_url
        timestamp created_at
        timestamp updated_at
    }
    refunds {
        uuid id PK
        uuid payment_id FK
        decimal amount
        varchar status
        varchar reason
        timestamp created_at
    }
    payments ||--o{ refunds : has
```

### Notification Service Database (notification_db)

```mermaid
erDiagram
    notifications {
        uuid id PK
        uuid user_id
        varchar type
        varchar title
        text body
        jsonb metadata
        boolean is_read
        timestamp created_at
    }
    notification_templates {
        uuid id PK
        varchar event_type UK
        varchar channel
        varchar subject_template
        text body_template
    }
    scheduled_reminders {
        uuid id PK
        uuid booking_id UK
        uuid user_id
        timestamp remind_at
        boolean is_sent
    }
```

### Domain Event Schemas

```csharp
// Learnova.Shared/Events/

public record UserRegisteredEvent(
    Guid UserId,
    string Email,
    string FullName,
    string Role,
    DateTime Timestamp
);

public record BookingConfirmedEvent(
    Guid BookingId,
    Guid StudentId,
    Guid TutorId,
    DateTime BookingDate,
    TimeSpan StartTime,
    TimeSpan EndTime,
    decimal Amount,
    DateTime Timestamp
);

public record BookingCancelledEvent(
    Guid BookingId,
    Guid StudentId,
    Guid TutorId,
    string CancelledBy,
    string Reason,
    DateTime Timestamp
);

public record BookingCompletedEvent(
    Guid BookingId,
    Guid StudentId,
    Guid TutorId,
    DateTime Timestamp
);

public record PaymentCompletedEvent(
    Guid PaymentId,
    Guid BookingId,
    Guid StudentId,
    decimal Amount,
    string Currency,
    string TransactionId,
    DateTime Timestamp
);

public record RefundInitiatedEvent(
    Guid RefundId,
    Guid PaymentId,
    Guid BookingId,
    Guid StudentId,
    decimal Amount,
    string Reason,
    DateTime Timestamp
);
```

### Docker Compose Configuration

```yaml
version: '3.8'

services:
  # --- API Gateway ---
  gateway:
    build:
      context: .
      dockerfile: src/Learnova.Gateway/Dockerfile
    ports:
      - "5000:5000"
    environment:
      - ASPNETCORE_URLS=http://+:5000
      - ReverseProxy__Clusters__auth__Destinations__default__Address=http://auth-service:5001
      - ReverseProxy__Clusters__tutor__Destinations__default__Address=http://tutor-service:5002
      - ReverseProxy__Clusters__booking__Destinations__default__Address=http://booking-service:5003
      - ReverseProxy__Clusters__payment__Destinations__default__Address=http://payment-service:5004
      - ReverseProxy__Clusters__notification__Destinations__default__Address=http://notification-service:5005
    depends_on:
      - auth-service
      - tutor-service
      - booking-service
      - payment-service
      - notification-service

  # --- Auth Service ---
  auth-service:
    build:
      context: .
      dockerfile: src/Learnova.Auth/Learnova.Auth.API/Dockerfile
    ports:
      - "5001:5001"
    environment:
      - ASPNETCORE_URLS=http://+:5001
      - ConnectionStrings__DefaultConnection=Host=postgres;Database=auth_db;Username=postgres;Password=postgres
      - Jwt__Key=${JWT_SECRET_KEY}
      - Jwt__Issuer=LearnovaAPI
      - Jwt__Audience=LearnovaFrontend
      - RabbitMQ__Host=rabbitmq
      - Redis__Connection=redis:6379
    depends_on:
      - postgres
      - rabbitmq
      - redis

  # --- Tutor Service ---
  tutor-service:
    build:
      context: .
      dockerfile: src/Learnova.Tutor/Learnova.Tutor.API/Dockerfile
    ports:
      - "5002:5002"
    environment:
      - ASPNETCORE_URLS=http://+:5002
      - ConnectionStrings__DefaultConnection=Host=postgres;Database=tutor_db;Username=postgres;Password=postgres
      - RabbitMQ__Host=rabbitmq
      - Redis__Connection=redis:6379
    depends_on:
      - postgres
      - rabbitmq
      - redis

  # --- Booking Service ---
  booking-service:
    build:
      context: .
      dockerfile: src/Learnova.Booking/Learnova.Booking.API/Dockerfile
    ports:
      - "5003:5003"
    environment:
      - ASPNETCORE_URLS=http://+:5003
      - ConnectionStrings__DefaultConnection=Host=postgres;Database=booking_db;Username=postgres;Password=postgres
      - RabbitMQ__Host=rabbitmq
      - Redis__Connection=redis:6379
      - Services__TutorService=http://tutor-service:5002
    depends_on:
      - postgres
      - rabbitmq
      - redis

  # --- Payment Service ---
  payment-service:
    build:
      context: .
      dockerfile: src/Learnova.Payment/Learnova.Payment.API/Dockerfile
    ports:
      - "5004:5004"
    environment:
      - ASPNETCORE_URLS=http://+:5004
      - ConnectionStrings__DefaultConnection=Host=postgres;Database=payment_db;Username=postgres;Password=postgres
      - RabbitMQ__Host=rabbitmq
      - Payriff__MerchantKey=${PAYRIFF_MERCHANT_KEY}
      - Payriff__SecretKey=${PAYRIFF_SECRET_KEY}
      - Payriff__ApiUrl=https://api.payriff.com/api/v2/createOrder
    depends_on:
      - postgres
      - rabbitmq

  # --- Notification Service ---
  notification-service:
    build:
      context: .
      dockerfile: src/Learnova.Notification/Learnova.Notification.API/Dockerfile
    ports:
      - "5005:5005"
    environment:
      - ASPNETCORE_URLS=http://+:5005
      - ConnectionStrings__DefaultConnection=Host=postgres;Database=notification_db;Username=postgres;Password=postgres
      - RabbitMQ__Host=rabbitmq
      - Smtp__Host=${SMTP_HOST}
      - Smtp__Port=${SMTP_PORT}
      - Smtp__Username=${SMTP_USERNAME}
      - Smtp__Password=${SMTP_PASSWORD}
    depends_on:
      - postgres
      - rabbitmq

  # --- Infrastructure ---
  postgres:
    image: postgres:15-alpine
    restart: always
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./init-databases.sql:/docker-entrypoint-initdb.d/init.sql

  rabbitmq:
    image: rabbitmq:3-management-alpine
    restart: always
    ports:
      - "5672:5672"
      - "15672:15672"
    environment:
      RABBITMQ_DEFAULT_USER: guest
      RABBITMQ_DEFAULT_PASS: guest
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq

  redis:
    image: redis:7-alpine
    restart: always
    ports:
      - "6379:6379"

volumes:
  pgdata:
  rabbitmq_data:
```

**Database Initialization Script (init-databases.sql):**
```sql
CREATE DATABASE auth_db;
CREATE DATABASE tutor_db;
CREATE DATABASE booking_db;
CREATE DATABASE payment_db;
CREATE DATABASE notification_db;
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Gateway routing correctness

*For any* HTTP request with a URL path starting with a known service prefix (`/api/auth/`, `/api/tutors/`, `/api/bookings/`, `/api/payments/`, `/api/notifications/`), the API Gateway SHALL route it to the correct downstream service, and requests with unknown prefixes SHALL receive a 404 response.

**Validates: Requirements 1.1**

### Property 2: JWT validation and claims forwarding

*For any* incoming request to a protected endpoint, if the JWT token is valid the Gateway SHALL forward the request with correct `X-User-Id` and `X-User-Role` headers matching the token claims; if the token is invalid or missing, the Gateway SHALL return 401 Unauthorized.

**Validates: Requirements 1.2, 1.5**

### Property 3: Standardized error envelope

*For any* error response produced by any service, the API Gateway SHALL return a JSON body containing `statusCode`, `errorCode`, and `message` fields, regardless of which downstream service generated the error.

**Validates: Requirements 1.4**

### Property 4: Authentication token round-trip

*For any* valid registration or login request, the Auth Service SHALL return a JWT access token (with 15-minute expiry) and a refresh token (with 7-day expiry), and using the refresh token SHALL produce a new valid access token without re-authentication.

**Validates: Requirements 2.1, 2.2, 2.3**

### Property 5: Password hashing round-trip

*For any* password string, hashing it with BCrypt (work factor ≥ 12) and then verifying the original password against the hash SHALL return true, and verifying any different password SHALL return false.

**Validates: Requirements 2.4**

### Property 6: Registration input validation

*For any* registration request, the Auth Service SHALL reject it if: the email format is invalid, the email already exists, or the password has fewer than 8 characters or lacks at least one uppercase letter, one lowercase letter, and one digit. Valid inputs SHALL be accepted.

**Validates: Requirements 2.8**

### Property 7: Domain event publication on state change

*For any* successful user registration, the Auth Service SHALL publish a `UserRegisteredEvent` containing the correct userId, email, fullName, and role matching the created user.

**Validates: Requirements 2.6**

### Property 8: Tutor profile round-trip

*For any* valid tutor profile data (bio, subjects, hourly rate, languages, years of experience), creating or updating a profile and then retrieving it SHALL return data identical to what was submitted.

**Validates: Requirements 3.1**

### Property 9: Tutor search filter correctness

*For any* search query with filter criteria (subject, price range, minimum rating, language, keyword) applied to a dataset of tutor profiles, all returned results SHALL satisfy every specified filter criterion, and no matching tutor SHALL be excluded from results within the requested page.

**Validates: Requirements 3.3**

### Property 10: Average rating calculation

*For any* set of reviews submitted for a tutor, the stored average rating SHALL equal the arithmetic mean of all review ratings (rounded to 2 decimal places), and the review count SHALL equal the total number of reviews.

**Validates: Requirements 3.4**

### Property 11: Review precondition enforcement

*For any* student-tutor pair, a review submission SHALL be accepted only if a `BookingCompletedEvent` has been processed for that exact pair. Without a completed booking record, the review SHALL be rejected.

**Validates: Requirements 3.5, 3.7**

### Property 12: Booking conflict detection

*For any* new booking request, if there exists a confirmed booking for the same tutor whose time range overlaps with the requested time range, the Booking Service SHALL reject the new booking. Non-overlapping time ranges SHALL be accepted.

**Validates: Requirements 4.2**

### Property 13: Booking state machine validity

*For any* booking in a given status, only the following transitions by authorized actors SHALL succeed: Pending→Confirmed (tutor only), Pending→Cancelled (student or tutor), Confirmed→Completed (tutor only), Confirmed→Cancelled (student or tutor). All other transition attempts SHALL be rejected.

**Validates: Requirements 4.3, 4.4, 4.5**

### Property 14: Booking events on transition

*For any* valid booking status transition, the Booking Service SHALL publish the corresponding domain event (`BookingConfirmedEvent`, `BookingCancelledEvent`, or `BookingCompletedEvent`) with correct booking data. Invalid transitions SHALL not produce events.

**Validates: Requirements 4.6**

### Property 15: Webhook signature validation and payment processing

*For any* incoming Payriff webhook, if the signature is valid and the payload indicates success, the Payment Service SHALL update the payment status to "Success" and publish a `PaymentCompletedEvent`. If the signature is invalid, the webhook SHALL be rejected without modifying payment state.

**Validates: Requirements 5.2, 5.3, 5.8**

### Property 16: Payment history filter correctness

*For any* payment history query with date range and status filters, all returned payment records SHALL fall within the specified date range and match the specified status. No matching records SHALL be excluded from the result set within the requested page.

**Validates: Requirements 5.5**

### Property 17: Refund creation for cancelled bookings

*For any* cancelled booking where payment status is "Success", initiating a refund SHALL create a refund record with correct amount and publish a `RefundInitiatedEvent`. Refund attempts on bookings without completed payments SHALL be rejected.

**Validates: Requirements 5.6**

### Property 18: Notification template variable substitution

*For any* notification template with placeholder variables (tutor name, student name, date, time, amount) and a set of variable values, rendering the template SHALL produce output containing all provided variable values with no unresolved placeholders remaining.

**Validates: Requirements 6.7**

### Property 19: Notification read status lifecycle

*For any* set of stored notifications for a user, marking them as read (single or batch) SHALL update their `is_read` status to true, and subsequent retrieval SHALL reflect the updated status. Unread notifications SHALL remain unread until explicitly marked.

**Validates: Requirements 6.3, 6.5**

### Property 20: Notification pagination correctness

*For any* user with N notifications, requesting page P with size S SHALL return at most S notifications sorted by creation date descending, and iterating through all pages SHALL yield exactly N total notifications with no duplicates or omissions.

**Validates: Requirements 6.4**

### Property 21: Event handler idempotence

*For any* domain event, processing it exactly once and processing it multiple times SHALL produce identical system state. The second and subsequent processings SHALL not create duplicate records or trigger duplicate side effects.

**Validates: Requirements 7.5**

### Property 22: Request validation rejects malformed input

*For any* request DTO that violates FluentValidation rules (missing required fields, invalid formats, out-of-range values, or containing SQL injection/XSS payloads), the system SHALL return 400 Bad Request before reaching business logic. Valid DTOs SHALL pass validation.

**Validates: Requirements 10.3, 10.5**

### Property 23: Service header authentication

*For any* request to a protected microservice endpoint, if the `X-User-Id` or `X-User-Role` headers are missing or contain invalid values, the service SHALL reject the request with 401 Unauthorized. Valid headers SHALL allow the request to proceed.

**Validates: Requirements 10.2**

## Error Handling

### Error Response Format

All services return errors in a standardized envelope:

```json
{
  "statusCode": 400,
  "errorCode": "VALIDATION_FAILED",
  "message": "One or more validation errors occurred.",
  "errors": [
    { "field": "email", "message": "Email format is invalid." }
  ],
  "traceId": "abc123-correlation-id"
}
```

### Error Categories

| HTTP Status | Error Code | Usage |
|-------------|-----------|-------|
| 400 | `VALIDATION_FAILED` | FluentValidation rejection |
| 401 | `UNAUTHORIZED` | Missing/invalid JWT or headers |
| 403 | `FORBIDDEN` | Valid auth but insufficient role |
| 404 | `NOT_FOUND` | Resource doesn't exist |
| 409 | `CONFLICT` | Booking time conflict, duplicate email |
| 422 | `BUSINESS_RULE_VIOLATION` | Domain rule violation (e.g., invalid state transition) |
| 429 | `RATE_LIMITED` | Rate limit exceeded |
| 500 | `INTERNAL_ERROR` | Unhandled exception |
| 502 | `SERVICE_UNAVAILABLE` | Downstream service unreachable |

### Resilience Patterns

- **Circuit Breaker**: HTTP calls between services (Booking → Tutor) use Polly circuit breaker (5 failures → open for 30s)
- **Retry with Backoff**: RabbitMQ message processing retries 3 times with exponential backoff (1s, 5s, 25s) before dead-lettering
- **Timeout**: Inter-service HTTP calls timeout after 5 seconds
- **Graceful Degradation**: If Notification Service is down, booking/payment flows continue; notifications are retried from DLQ

### Dead Letter Queue Strategy

```
Exchange: learnova.dlx
Queue per service: {service-name}.dlq
```

Messages in DLQ include:
- Original message body
- Exception details
- Retry count
- Timestamp of last failure

A background worker periodically inspects DLQ messages for manual review or automated re-processing.

## Testing Strategy

### Dual Testing Approach

This system uses both unit tests and property-based tests for comprehensive coverage:

**Property-Based Testing (PBT):**
- Library: **FsCheck** (mature .NET PBT library with xUnit integration)
- Minimum 100 iterations per property test
- Each property test references its design document property
- Tag format: `// Feature: learnova-backend-microservices, Property {N}: {title}`
- Focus: Universal properties (validation, state machines, conflict detection, round-trips, idempotence)

**Unit Tests (xUnit + Moq):**
- Specific examples and edge cases
- Integration points between components
- Error conditions and boundary values
- Mock external dependencies (Payriff, SMTP, RabbitMQ)

**Integration Tests:**
- Testcontainers for PostgreSQL, RabbitMQ, Redis
- End-to-end event flow verification
- API contract testing between services
- Webhook processing with real HTTP calls

### Test Organization Per Service

```
Learnova.{Service}.Tests/
├── Unit/
│   ├── Domain/           (entity behavior, value objects)
│   ├── Application/      (command/query handlers with mocks)
│   └── Validators/       (FluentValidation rule tests)
├── Property/
│   ├── ValidationProperties.cs
│   ├── StateTransitionProperties.cs
│   └── RoundTripProperties.cs
└── Integration/
    ├── Api/              (controller integration tests)
    ├── Persistence/      (EF Core repository tests)
    └── Messaging/        (event publish/consume tests)
```

### Key Property Tests by Service

| Service | Properties | Focus |
|---------|-----------|-------|
| Gateway | 1, 2, 3 | Routing, JWT validation, error format |
| Auth | 4, 5, 6, 7 | Token round-trip, BCrypt, validation, events |
| Tutor | 8, 9, 10, 11 | Profile CRUD, search filters, rating math, review precondition |
| Booking | 12, 13, 14 | Conflict detection, state machine, event publishing |
| Payment | 15, 16, 17 | Webhook processing, history filters, refund logic |
| Notification | 18, 19, 20 | Template rendering, read status, pagination |
| Cross-cutting | 21, 22, 23 | Idempotence, validation, header auth |

### CI Pipeline

1. **Build** → All services compile
2. **Unit + Property Tests** → Fast feedback (< 2 min)
3. **Integration Tests** → Testcontainers (< 5 min)
4. **Docker Build** → All service images
5. **Compose Smoke Test** → `docker-compose up` + health checks


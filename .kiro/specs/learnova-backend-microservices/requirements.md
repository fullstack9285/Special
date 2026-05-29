# Requirements Document

## Introduction

Learnova Backend Microservices is a complete architectural refactoring of the existing monolithic Edunex .NET backend into a professional microservice architecture. The system will consist of 5 independent services (Auth, Tutor, Booking, Payment, Notification) communicating via an API Gateway, with asynchronous event-driven messaging for cross-service operations. Each service follows Clean Architecture principles with its own database, enabling independent deployment, scaling, and development.

## Glossary

- **API_Gateway**: The single entry point for all client requests, handling routing, rate limiting, and authentication token validation
- **Auth_Service**: Microservice responsible for user registration, login, JWT token management, and role-based access control
- **Tutor_Service**: Microservice managing tutor profiles, subjects, availability schedules, ratings, and search functionality
- **Booking_Service**: Microservice handling session booking, calendar management, scheduling conflicts, and booking status lifecycle
- **Payment_Service**: Microservice managing payment processing via Payriff, invoices, payment history, and refund operations
- **Notification_Service**: Microservice responsible for sending email, in-app, and push notifications triggered by system events
- **Message_Bus**: RabbitMQ-based asynchronous communication layer for inter-service events
- **Service_Database**: Individual PostgreSQL database instance owned exclusively by one microservice
- **Domain_Event**: An event published to the Message_Bus when a significant state change occurs within a service
- **Clean_Architecture**: Layered architecture pattern with Domain → Application → Infrastructure → API layers per service
- **CQRS**: Command Query Responsibility Segregation pattern separating read and write operations

## Requirements

### Requirement 1: API Gateway

**User Story:** As a frontend client, I want a single endpoint to access all backend services, so that I don't need to know individual service addresses.

#### Acceptance Criteria

1. THE API_Gateway SHALL route incoming HTTP requests to the appropriate microservice based on URL path prefix: `/api/auth/*` → Auth_Service, `/api/tutors/*` → Tutor_Service, `/api/bookings/*` → Booking_Service, `/api/payments/*` → Payment_Service, `/api/notifications/*` → Notification_Service
2. THE API_Gateway SHALL validate JWT tokens on all requests except routes explicitly marked as anonymous (login, register, public tutor search)
3. THE API_Gateway SHALL apply rate limiting of 100 requests per minute per IP address for anonymous endpoints and 300 requests per minute per authenticated user
4. THE API_Gateway SHALL return standardized error responses with HTTP status codes, error codes, and human-readable messages across all services
5. THE API_Gateway SHALL forward the authenticated user's claims (userId, role) to downstream services via HTTP headers
6. THE API_Gateway SHALL expose a health check endpoint at `/health` that aggregates health status from all downstream services

### Requirement 2: Auth Service

**User Story:** As a user, I want to register, login, and manage my account securely, so that I can access the platform with appropriate permissions.

#### Acceptance Criteria

1. THE Auth_Service SHALL allow user registration with email, password, full name, and role (Student or Teacher), returning a JWT access token and refresh token upon successful registration
2. THE Auth_Service SHALL authenticate users via email and password, returning a JWT access token (15-minute expiry) and refresh token (7-day expiry) upon successful login
3. THE Auth_Service SHALL support token refresh by accepting a valid refresh token and returning a new access token without requiring re-authentication
4. THE Auth_Service SHALL hash all passwords using BCrypt with a minimum work factor of 12 before storing them
5. THE Auth_Service SHALL enforce role-based access control with three roles: Student, Teacher, and Admin
6. THE Auth_Service SHALL publish a `UserRegistered` domain event to the Message_Bus when a new user is successfully created
7. THE Auth_Service SHALL store user data in its own dedicated PostgreSQL database, separate from all other services
8. THE Auth_Service SHALL validate registration input: email must be unique and valid format, password must be minimum 8 characters with at least one uppercase, one lowercase, and one digit

### Requirement 3: Tutor Service

**User Story:** As a student, I want to search and browse tutor profiles with their qualifications and availability, so that I can find the right tutor for my needs.

#### Acceptance Criteria

1. THE Tutor_Service SHALL allow teachers to create and update their tutor profile including bio, subjects, hourly rate, languages spoken, and years of experience
2. THE Tutor_Service SHALL allow tutors to manage their weekly availability schedule with time slots (day of week, start time, end time)
3. THE Tutor_Service SHALL provide a search endpoint that filters tutors by subject, price range, minimum rating, language, and keyword (name or bio substring), supporting pagination with limit and offset
4. THE Tutor_Service SHALL calculate and store an average rating for each tutor based on submitted reviews, updated whenever a new review is added
5. THE Tutor_Service SHALL allow students to submit a review (1-5 stars + optional text) for a tutor only after completing at least one booking with that tutor
6. THE Tutor_Service SHALL store all tutor data in its own dedicated PostgreSQL database
7. THE Tutor_Service SHALL listen for `BookingCompleted` events from the Message_Bus to unlock the review capability for the student-tutor pair
8. THE Tutor_Service SHALL expose a public endpoint for retrieving a single tutor profile by ID without authentication

### Requirement 4: Booking Service

**User Story:** As a student, I want to book sessions with tutors and track their status, so that I can schedule and manage my learning sessions.

#### Acceptance Criteria

1. THE Booking_Service SHALL allow students to create a booking by specifying tutor ID, date, start time, and end time, with initial status set to "Pending"
2. THE Booking_Service SHALL validate that the requested time slot does not conflict with the tutor's existing confirmed bookings before accepting a new booking
3. THE Booking_Service SHALL support booking status transitions: Pending → Confirmed, Pending → Cancelled, Confirmed → Completed, Confirmed → Cancelled
4. THE Booking_Service SHALL allow only the tutor to transition a booking from Pending to Confirmed
5. THE Booking_Service SHALL allow either the student or tutor to cancel a booking that is in Pending or Confirmed status
6. THE Booking_Service SHALL publish `BookingConfirmed`, `BookingCancelled`, and `BookingCompleted` domain events to the Message_Bus on each status transition
7. THE Booking_Service SHALL store all booking data in its own dedicated PostgreSQL database
8. THE Booking_Service SHALL provide endpoints to list bookings filtered by status, date range, and role (student's bookings or tutor's bookings)
9. THE Booking_Service SHALL implement CQRS pattern separating booking commands (create, confirm, cancel, complete) from booking queries (list, get by ID)

### Requirement 5: Payment Service

**User Story:** As a student, I want to pay for booked sessions securely, so that I can confirm my booking and the tutor gets compensated.

#### Acceptance Criteria

1. THE Payment_Service SHALL initialize a payment session via Payriff API when a booking is confirmed, returning a payment URL to the client
2. THE Payment_Service SHALL process Payriff webhook callbacks to update payment status (Success, Failed, Pending)
3. THE Payment_Service SHALL publish a `PaymentCompleted` domain event to the Message_Bus when a payment is successfully processed
4. THE Payment_Service SHALL store payment records including amount, currency (AZN), status, transaction ID, and timestamps in its own dedicated PostgreSQL database
5. THE Payment_Service SHALL provide an endpoint to retrieve payment history for a user, filtered by date range and status
6. THE Payment_Service SHALL support refund initiation for cancelled bookings where payment was already completed, publishing a `RefundInitiated` event
7. THE Payment_Service SHALL listen for `BookingConfirmed` events to automatically trigger payment initialization
8. THE Payment_Service SHALL validate webhook signatures to prevent fraudulent payment status updates

### Requirement 6: Notification Service

**User Story:** As a user, I want to receive timely notifications about booking updates and important events, so that I stay informed without manually checking the platform.

#### Acceptance Criteria

1. THE Notification_Service SHALL listen for domain events on the Message_Bus: `BookingConfirmed`, `BookingCancelled`, `BookingCompleted`, `PaymentCompleted`, `UserRegistered`
2. THE Notification_Service SHALL send email notifications using SMTP for booking confirmations, cancellations, and payment receipts
3. THE Notification_Service SHALL store in-app notifications in its own dedicated PostgreSQL database with read/unread status per user
4. THE Notification_Service SHALL provide an endpoint to retrieve a user's in-app notifications with pagination, sorted by creation date descending
5. THE Notification_Service SHALL provide an endpoint to mark notifications as read (single or batch)
6. THE Notification_Service SHALL send booking reminder notifications 1 hour before a confirmed session's start time
7. THE Notification_Service SHALL support notification templates with variable substitution for tutor name, student name, date, time, and amount

### Requirement 7: Inter-Service Communication

**User Story:** As a system architect, I want services to communicate asynchronously via events, so that services remain loosely coupled and independently deployable.

#### Acceptance Criteria

1. THE Message_Bus SHALL use RabbitMQ as the message broker with durable queues and persistent messages to prevent message loss on service restart
2. THE Message_Bus SHALL implement a publish-subscribe pattern where services publish domain events to topic exchanges and consuming services bind queues to relevant topics
3. EACH microservice SHALL implement a dead-letter queue for messages that fail processing after 3 retry attempts
4. THE system SHALL use a shared contracts NuGet package containing event DTOs (e.g., `BookingConfirmedEvent`, `PaymentCompletedEvent`) used by both publishers and consumers
5. EACH microservice SHALL implement idempotent event handlers to safely process duplicate messages without side effects
6. THE system SHALL use Redis for distributed caching of frequently accessed data (tutor profiles, user sessions) with a maximum TTL of 5 minutes

### Requirement 8: Infrastructure and DevOps

**User Story:** As a developer, I want the entire microservice system to run locally with a single command, so that I can develop and test efficiently.

#### Acceptance Criteria

1. THE system SHALL provide a Docker Compose configuration that starts all 5 microservices, API Gateway, PostgreSQL (5 databases), RabbitMQ, and Redis with a single `docker-compose up` command
2. EACH microservice SHALL expose a `/health` endpoint returning service status, database connectivity, and message bus connectivity
3. EACH microservice SHALL use Serilog for structured JSON logging with correlation IDs propagated across service boundaries
4. EACH microservice SHALL apply database migrations automatically on startup using Entity Framework Core migrations
5. THE system SHALL use .NET 8 as the target framework for all services
6. EACH microservice SHALL follow Clean Architecture with four layers: Domain (entities, value objects), Application (commands, queries, handlers), Infrastructure (EF Core, RabbitMQ, external APIs), and API (controllers, middleware)

### Requirement 9: Data Isolation and Consistency

**User Story:** As a system architect, I want each service to own its data exclusively, so that services can evolve independently without shared database coupling.

#### Acceptance Criteria

1. EACH microservice SHALL have its own dedicated PostgreSQL database that no other service can access directly
2. THE system SHALL use eventual consistency for cross-service data: when a service needs data owned by another service, it SHALL either call that service's API synchronously or maintain a local read-only projection updated via domain events
3. THE Auth_Service SHALL be the single source of truth for user identity; other services SHALL store only the user ID and cache minimal user info (name, email) locally
4. THE Booking_Service SHALL validate tutor availability by calling the Tutor_Service API synchronously before confirming a booking
5. EACH microservice SHALL use Entity Framework Core with code-first migrations for database schema management

### Requirement 10: Security

**User Story:** As a platform operator, I want all services to be secure by default, so that user data and transactions are protected.

#### Acceptance Criteria

1. THE API_Gateway SHALL be the only publicly accessible endpoint; all microservices SHALL reject direct external connections
2. EACH microservice SHALL validate the `X-User-Id` and `X-User-Role` headers forwarded by the API_Gateway before processing authorized requests
3. THE system SHALL use FluentValidation for all incoming request DTOs, rejecting malformed requests with 400 Bad Request before reaching business logic
4. THE Payment_Service SHALL never store raw credit card numbers or sensitive payment credentials; all payment processing SHALL be delegated to Payriff
5. EACH microservice SHALL sanitize all user inputs to prevent SQL injection and XSS attacks
6. THE system SHALL use HTTPS for all inter-service HTTP communication in production environments

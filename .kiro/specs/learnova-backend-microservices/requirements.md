# Requirements Document

## Introduction

This document defines the requirements for refactoring the existing Edunex monolithic .NET backend into a professional microservice architecture for the Learnova tutor marketplace platform. The system decomposes into five bounded services (Auth, Tutor, Booking, Payment, Notification) fronted by an API Gateway, each owning its database and communicating via synchronous HTTP and asynchronous RabbitMQ messaging. The existing Edunex codebase serves as a reference for domain logic while the new architecture is built from scratch using Clean Architecture, CQRS, and event-driven patterns.

## Glossary

- **API_Gateway**: The single entry point that routes client requests to downstream microservices, enforces rate limiting, and performs JWT validation
- **Auth_Service**: The microservice responsible for user registration, authentication, token management, and role-based access control
- **Tutor_Service**: The microservice responsible for tutor profile management, subject cataloging, availability scheduling, and ratings
- **Booking_Service**: The microservice responsible for session booking, calendar management, scheduling conflict detection, and session lifecycle tracking
- **Payment_Service**: The microservice responsible for Payriff payment processing, invoice generation, refund handling, and subscription management
- **Notification_Service**: The microservice responsible for delivering email, in-app, and push notifications triggered by domain events
- **Message_Broker**: The RabbitMQ instance used for asynchronous inter-service communication via domain events
- **Cache_Store**: The Redis instance used for caching, session storage, and distributed locking
- **Clean_Architecture**: A layered architecture pattern with Domain, Application, Infrastructure, and API layers enforcing dependency inversion
- **CQRS**: Command Query Responsibility Segregation pattern separating read and write operations
- **Domain_Event**: An asynchronous message published to the Message_Broker when a significant state change occurs in a service
- **Health_Check**: An HTTP endpoint exposed by each service reporting its operational status and dependency connectivity
- **Booking_Status**: The lifecycle state of a session booking: Pending, Confirmed, Cancelled, or Completed
- **Refresh_Token**: A long-lived token used to obtain new access tokens without re-authentication

## Requirements

### Requirement 1: API Gateway Routing and Middleware

**User Story:** As a client application, I want a single entry point for all backend services, so that I do not need to know individual service addresses.

#### Acceptance Criteria

1. WHEN a client sends a request to the API_Gateway, THE API_Gateway SHALL route the request to the appropriate downstream microservice based on the URL path prefix
2. WHEN a request requires authentication, THE API_Gateway SHALL validate the JWT access token before forwarding the request to the downstream service
3. WHEN a JWT token is expired or malformed, THE API_Gateway SHALL return HTTP 401 with a structured error response without forwarding the request
4. WHILE the API_Gateway is operational, THE API_Gateway SHALL enforce rate limiting of 100 requests per minute per client IP address
5. IF a downstream service is unreachable, THEN THE API_Gateway SHALL return HTTP 503 with a service unavailable error message
6. THE API_Gateway SHALL forward authenticated user claims as HTTP headers to downstream services
7. THE API_Gateway SHALL expose a Health_Check endpoint at `/health` that reports connectivity to all downstream services

### Requirement 2: User Registration and Authentication

**User Story:** As a user, I want to register and authenticate with the platform, so that I can access role-specific features securely.

#### Acceptance Criteria

1. WHEN a registration request is received with valid email, password, and full name, THE Auth_Service SHALL create a new user account with the specified role (Student, Teacher, or Admin)
2. WHEN a registration request contains an email that already exists, THE Auth_Service SHALL return HTTP 409 with a conflict error message
3. WHEN a login request is received with valid credentials, THE Auth_Service SHALL return a JWT access token with a 15-minute expiry and a Refresh_Token with a 7-day expiry
4. WHEN a login request is received with invalid credentials, THE Auth_Service SHALL return HTTP 401 without revealing whether the email or password was incorrect
5. WHEN a valid Refresh_Token is presented, THE Auth_Service SHALL issue a new JWT access token and rotate the Refresh_Token
6. WHEN an expired or revoked Refresh_Token is presented, THE Auth_Service SHALL return HTTP 401 and invalidate all tokens for that user session
7. THE Auth_Service SHALL hash passwords using BCrypt with a minimum work factor of 11
8. WHEN a password reset is requested for a registered email, THE Auth_Service SHALL generate a time-limited reset token valid for 30 minutes and publish a password reset Domain_Event to the Message_Broker

### Requirement 3: Role-Based Access Control

**User Story:** As a platform administrator, I want role-based access enforcement, so that users can only access features appropriate to their role.

#### Acceptance Criteria

1. THE Auth_Service SHALL support three roles: Student, Teacher, and Admin
2. WHEN a Teacher registers, THE Auth_Service SHALL set the account status to inactive until an Admin approves the account
3. WHEN an Admin approves a Teacher account, THE Auth_Service SHALL set the account status to active and publish an account-activated Domain_Event
4. WHEN a request is made to a role-restricted endpoint with insufficient permissions, THE API_Gateway SHALL return HTTP 403 with an access denied error message
5. THE Auth_Service SHALL include the user role, user ID, and account status in the JWT access token claims

### Requirement 4: Tutor Profile Management

**User Story:** As a teacher, I want to manage my tutor profile, so that students can discover me and book sessions.

#### Acceptance Criteria

1. WHEN a Teacher creates a profile, THE Tutor_Service SHALL store the profile with bio, subjects, hourly rate, and profile image URL
2. WHEN a Teacher updates their profile, THE Tutor_Service SHALL validate that the requesting user owns the profile before applying changes
3. WHEN a Student searches for tutors, THE Tutor_Service SHALL return paginated results filterable by subject, price range, and minimum rating
4. THE Tutor_Service SHALL calculate and store the average rating for each tutor based on completed session reviews
5. WHEN a tutor search request includes a text query, THE Tutor_Service SHALL perform full-text search across tutor name, bio, and subjects
6. THE Tutor_Service SHALL cache frequently accessed tutor profiles in the Cache_Store with a 5-minute time-to-live

### Requirement 5: Tutor Availability Management

**User Story:** As a teacher, I want to define my available time slots, so that students can only book sessions when I am free.

#### Acceptance Criteria

1. WHEN a Teacher sets availability, THE Tutor_Service SHALL store recurring weekly time slots with day-of-week, start time, and end time
2. WHEN a Teacher adds a one-time availability override, THE Tutor_Service SHALL store the specific date and time range as an exception to the recurring schedule
3. WHEN a Teacher marks a time slot as unavailable, THE Tutor_Service SHALL prevent new bookings for that slot and publish an availability-changed Domain_Event
4. WHEN availability is queried for a specific tutor and date range, THE Tutor_Service SHALL return the merged view of recurring slots minus booked sessions and overrides
5. THE Tutor_Service SHALL validate that availability start time is strictly before end time and that time slots do not overlap for the same tutor

### Requirement 6: Tutor Ratings and Reviews

**User Story:** As a student, I want to rate and review tutors after completed sessions, so that other students can make informed decisions.

#### Acceptance Criteria

1. WHEN a session reaches Completed status, THE Tutor_Service SHALL allow the student to submit a rating between 1 and 5 with an optional text review
2. WHEN a student attempts to review a session that is not in Completed status, THE Tutor_Service SHALL return HTTP 400 with an invalid state error
3. WHEN a student attempts to submit a second review for the same session, THE Tutor_Service SHALL return HTTP 409 with a duplicate review error
4. WHEN a new review is submitted, THE Tutor_Service SHALL recalculate the tutor average rating and update the cached profile
5. THE Tutor_Service SHALL validate that the reviewing student was the participant in the completed session

### Requirement 7: Session Booking Creation

**User Story:** As a student, I want to book tutoring sessions, so that I can schedule learning time with my chosen tutor.

#### Acceptance Criteria

1. WHEN a Student submits a booking request with tutor ID, date, start time, and duration, THE Booking_Service SHALL create a booking with Pending status
2. WHEN a booking request conflicts with an existing confirmed booking for the same tutor and time slot, THE Booking_Service SHALL return HTTP 409 with a scheduling conflict error
3. WHEN a booking request is for a time slot outside the tutor availability, THE Booking_Service SHALL return HTTP 400 with an unavailable slot error
4. THE Booking_Service SHALL use the CQRS pattern with MediatR to separate booking commands from booking queries
5. WHEN a booking is created, THE Booking_Service SHALL publish a booking-created Domain_Event to the Message_Broker
6. THE Booking_Service SHALL validate that the booking start time is at least 2 hours in the future

### Requirement 8: Session Booking Lifecycle

**User Story:** As a user, I want to track and manage booking status, so that I can confirm, cancel, or complete sessions.

#### Acceptance Criteria

1. WHEN a Tutor confirms a pending booking, THE Booking_Service SHALL transition the Booking_Status to Confirmed and publish a booking-confirmed Domain_Event
2. WHEN a Student or Tutor cancels a booking at least 24 hours before the session start time, THE Booking_Service SHALL transition the Booking_Status to Cancelled and publish a booking-cancelled Domain_Event
3. WHEN a cancellation is attempted less than 24 hours before the session start time, THE Booking_Service SHALL return HTTP 400 with a late cancellation error
4. WHEN the session end time has passed and the booking is in Confirmed status, THE Booking_Service SHALL allow transition to Completed status
5. IF a booking status transition is invalid (e.g., Cancelled to Confirmed), THEN THE Booking_Service SHALL return HTTP 400 with an invalid transition error
6. THE Booking_Service SHALL store the complete status transition history with timestamps for audit purposes

### Requirement 9: Payment Processing

**User Story:** As a student, I want to pay for tutoring sessions securely, so that I can confirm my bookings.

#### Acceptance Criteria

1. WHEN a booking is confirmed, THE Payment_Service SHALL create an invoice with the session amount based on the tutor hourly rate and session duration
2. WHEN a Student initiates payment for an invoice, THE Payment_Service SHALL call the Payriff API to create a payment session and return the payment URL to the client
3. WHEN the Payriff webhook confirms a successful payment, THE Payment_Service SHALL mark the invoice as paid and publish a payment-completed Domain_Event
4. WHEN the Payriff webhook reports a failed payment, THE Payment_Service SHALL mark the invoice as failed and publish a payment-failed Domain_Event
5. THE Payment_Service SHALL use the CQRS pattern with MediatR to separate payment commands from payment queries
6. THE Payment_Service SHALL validate webhook signatures to prevent fraudulent payment confirmations
7. THE Payment_Service SHALL store all payment transactions with provider transaction ID, amount, currency, and status for audit purposes

### Requirement 10: Refund Processing

**User Story:** As a student, I want to receive refunds for cancelled sessions, so that I am not charged for services not rendered.

#### Acceptance Criteria

1. WHEN a booking-cancelled Domain_Event is received and the session was already paid, THE Payment_Service SHALL initiate a refund through the Payriff API
2. WHEN a refund is successfully processed, THE Payment_Service SHALL update the invoice status to refunded and publish a refund-completed Domain_Event
3. IF the Payriff refund API returns an error, THEN THE Payment_Service SHALL mark the refund as failed and publish a refund-failed Domain_Event for manual resolution
4. THE Payment_Service SHALL store refund records linked to the original payment transaction

### Requirement 11: Subscription Management

**User Story:** As a student, I want to subscribe to monthly or yearly plans, so that I can access platform features at a discounted rate.

#### Acceptance Criteria

1. THE Payment_Service SHALL support Monthly and Yearly subscription plans with configurable pricing
2. WHEN a Student purchases a subscription plan, THE Payment_Service SHALL create a subscription record with start date, end date, and active status
3. WHEN a subscription end date is reached, THE Payment_Service SHALL transition the subscription status to expired and publish a subscription-expired Domain_Event
4. WHEN a subscription is active, THE Payment_Service SHALL include subscription status in the user context accessible to other services
5. THE Payment_Service SHALL run a background worker that checks for expired subscriptions every hour

### Requirement 12: Email Notifications

**User Story:** As a user, I want to receive email notifications for important events, so that I stay informed about my bookings and payments.

#### Acceptance Criteria

1. WHEN a booking-confirmed Domain_Event is received, THE Notification_Service SHALL send a confirmation email to both the student and the tutor
2. WHEN a booking-cancelled Domain_Event is received, THE Notification_Service SHALL send a cancellation email to both parties
3. WHEN a payment-completed Domain_Event is received, THE Notification_Service SHALL send a payment receipt email to the student
4. WHEN a password reset Domain_Event is received, THE Notification_Service SHALL send a password reset email with the reset link to the user
5. WHEN an account-activated Domain_Event is received, THE Notification_Service SHALL send a welcome email to the Teacher

### Requirement 13: In-App and Push Notifications

**User Story:** As a user, I want to receive real-time in-app notifications, so that I am immediately aware of booking updates and messages.

#### Acceptance Criteria

1. WHEN any Domain_Event relevant to a user is received, THE Notification_Service SHALL store an in-app notification record with title, body, read status, and timestamp
2. WHEN a new in-app notification is created, THE Notification_Service SHALL deliver the notification in real-time via SignalR to connected clients
3. WHEN a user marks a notification as read, THE Notification_Service SHALL update the read status and timestamp
4. THE Notification_Service SHALL support paginated retrieval of notification history with filtering by read status
5. WHILE a booking start time is within 1 hour, THE Notification_Service SHALL send a reminder notification to both the student and the tutor

### Requirement 14: Inter-Service Communication

**User Story:** As a system architect, I want reliable inter-service communication, so that services remain decoupled and resilient.

#### Acceptance Criteria

1. THE Message_Broker SHALL use RabbitMQ with durable queues and persistent message delivery to prevent message loss
2. WHEN a service publishes a Domain_Event, THE Message_Broker SHALL deliver the event to all subscribed services
3. IF a consumer fails to process a message, THEN THE Message_Broker SHALL retry delivery up to 3 times with exponential backoff before routing to a dead-letter queue
4. WHEN synchronous inter-service HTTP calls are required, THE calling service SHALL use typed HTTP clients with circuit breaker pattern and a 5-second timeout
5. THE shared contracts library SHALL define all Domain_Event schemas and inter-service DTOs as a NuGet package referenced by all services

### Requirement 15: Database Per Service

**User Story:** As a system architect, I want each service to own its data, so that services can be deployed and scaled independently.

#### Acceptance Criteria

1. THE Auth_Service SHALL use a dedicated PostgreSQL database for user accounts, roles, and refresh tokens
2. THE Tutor_Service SHALL use a dedicated PostgreSQL database for tutor profiles, availability, subjects, and reviews
3. THE Booking_Service SHALL use a dedicated PostgreSQL database for bookings, session history, and status transitions
4. THE Payment_Service SHALL use a dedicated PostgreSQL database for invoices, payments, refunds, and subscriptions
5. THE Notification_Service SHALL use a dedicated PostgreSQL database for notification records and delivery status
6. WHEN a service requires data owned by another service, THE requesting service SHALL obtain the data via synchronous HTTP call or cached projection from Domain_Events

### Requirement 16: Clean Architecture and Project Structure

**User Story:** As a developer, I want a consistent project structure across all services, so that the codebase is maintainable and navigable.

#### Acceptance Criteria

1. THE each microservice SHALL follow Clean Architecture with four layers: Domain, Application, Infrastructure, and API
2. THE Domain layer SHALL contain entities, value objects, domain events, and repository interfaces with zero external dependencies
3. THE Application layer SHALL contain command handlers, query handlers, validators, and DTOs depending only on the Domain layer
4. THE Infrastructure layer SHALL contain Entity Framework Core DbContext, repository implementations, and external service integrations
5. THE API layer SHALL contain controllers, middleware, and dependency injection configuration
6. THE each service SHALL use FluentValidation for all incoming request validation in the Application layer
7. THE each service SHALL use MediatR for dispatching commands and queries from controllers to handlers

### Requirement 17: Observability and Health Monitoring

**User Story:** As a DevOps engineer, I want structured logging and health checks, so that I can monitor service health and diagnose issues.

#### Acceptance Criteria

1. THE each microservice SHALL use Serilog for structured logging with correlation IDs propagated across service boundaries
2. THE each microservice SHALL expose a Health_Check endpoint at `/health` reporting database connectivity, Message_Broker connectivity, and Cache_Store connectivity
3. WHEN a request is received, THE each microservice SHALL log the request method, path, response status code, and elapsed time
4. THE API_Gateway SHALL generate a unique correlation ID for each incoming request and propagate the correlation ID to all downstream service calls
5. IF a Health_Check dependency is unreachable, THEN THE Health_Check endpoint SHALL report degraded status with the name of the failing dependency

### Requirement 18: Containerization and Local Development

**User Story:** As a developer, I want to run the entire microservice stack locally with a single command, so that I can develop and test efficiently.

#### Acceptance Criteria

1. THE each microservice SHALL include a Dockerfile that builds a production-ready container image using multi-stage builds
2. THE Docker Compose configuration SHALL define all five microservices, the API_Gateway, PostgreSQL instances, RabbitMQ, and Redis as services
3. WHEN `docker-compose up` is executed, THE system SHALL start all services with correct networking, environment variables, and dependency ordering
4. THE Docker Compose configuration SHALL use health checks to ensure dependent services wait for database and Message_Broker readiness before starting
5. THE each microservice SHALL read configuration from environment variables with sensible development defaults

### Requirement 19: Data Validation and Error Handling

**User Story:** As a developer, I want consistent validation and error responses, so that clients receive predictable and actionable error information.

#### Acceptance Criteria

1. WHEN a request fails FluentValidation, THE microservice SHALL return HTTP 400 with a structured error response containing field names and validation messages
2. THE each microservice SHALL use a global exception handler middleware that catches unhandled exceptions and returns HTTP 500 with a generic error message without exposing internal details
3. WHEN a requested resource is not found, THE microservice SHALL return HTTP 404 with a structured error response containing the resource type and identifier
4. THE structured error response format SHALL include fields: statusCode, message, errors (array), and correlationId
5. IF a downstream service returns an error during synchronous communication, THEN THE calling service SHALL map the downstream error to an appropriate client-facing error response

### Requirement 20: Caching Strategy

**User Story:** As a system architect, I want strategic caching, so that frequently accessed data is served with low latency without overloading databases.

#### Acceptance Criteria

1. THE Tutor_Service SHALL cache tutor search results in the Cache_Store with a 2-minute time-to-live
2. THE Auth_Service SHALL cache validated JWT token claims in the Cache_Store to reduce token parsing overhead on repeated requests
3. WHEN cached data is invalidated by a write operation, THE owning service SHALL remove the corresponding cache entries from the Cache_Store
4. THE Booking_Service SHALL cache tutor availability snapshots in the Cache_Store with a 1-minute time-to-live to reduce cross-service calls
5. THE each service SHALL use a consistent cache key naming convention: `{service}:{entity}:{identifier}`

# Learnova — Education & Tutor Marketplace Platform

A modern, production-level education platform that connects students with tutors and provides a full LMS (Learning Management System) experience. Built with Next.js 16, React 19, and .NET microservices architecture.

---

## 🎯 Project Overview

Learnova is an MVP of an education + tutor marketplace platform designed for the Azerbaijani market. It supports three languages (Azerbaijani, English, Russian) and provides:

- **Tutor Marketplace** — Students search, filter, and book sessions with tutors
- **LMS (Learning Management System)** — Teachers create classes, manage students, upload materials, conduct live lessons
- **Real-time Communication** — Live classroom with chat, participant tracking, hand-raise, and attendance monitoring
- **Notifications** — Real-time push notifications via SignalR

---

## 🏗️ Project Structure

```
learnova/
├── frontend/                    # Next.js 16 Frontend (React 19, Tailwind CSS v4)
│   ├── app/
│   │   ├── [lang]/             # i18n routing (az/en/ru)
│   │   │   ├── page.tsx        # Landing page (Hero + Featured Tutors)
│   │   │   ├── tutors/         # Tutor marketplace
│   │   │   │   ├── page.tsx    # Tutor listing (search + filter)
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx    # Tutor profile
│   │   │   │       └── book/
│   │   │   │           └── page.tsx # Booking UI
│   │   │   ├── teacher/        # Teacher LMS
│   │   │   │   ├── page.tsx    # Teacher dashboard
│   │   │   │   └── classes/[id]/
│   │   │   │       └── page.tsx # Class detail (students, materials, live)
│   │   │   ├── student/        # Student LMS
│   │   │   │   ├── page.tsx    # Student dashboard
│   │   │   │   └── classes/[id]/
│   │   │   │       └── page.tsx # Class detail (materials, join live)
│   │   │   ├── live/[classId]/ # Live classroom
│   │   │   │   └── page.tsx    # Real-time class (chat, participants, attendance)
│   │   │   ├── login/          # Auth pages (stubs)
│   │   │   ├── register/
│   │   │   └── admin/
│   │   ├── layout.tsx          # Root layout (Inter font, metadata)
│   │   ├── globals.css         # Light theme design system
│   │   └── page.tsx            # Root redirect → /az
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx      # Fixed navbar (logo, nav, lang switcher, notifications)
│   │   │   └── Footer.tsx      # Footer with link groups
│   │   └── features/
│   │       ├── TutorCard.tsx       # Tutor card for listings
│   │       ├── SearchInput.tsx     # Debounced search input
│   │       ├── FilterSystem.tsx    # Multi-criteria filter (subject, price, rating)
│   │       ├── BookingSlots.tsx    # Time slot selection
│   │       ├── LanguageSwitcher.tsx # Globe icon dropdown (AZ/EN/RU)
│   │       ├── ClassCard.tsx       # Class card for dashboards
│   │       ├── MaterialList.tsx    # Material display + upload
│   │       ├── StudentRoster.tsx   # Student management (add/remove)
│   │       ├── ChatPanel.tsx       # Real-time chat
│   │       ├── ParticipantList.tsx # Live class participants
│   │       ├── AttendanceTracker.tsx # Duration tracking (teacher only)
│   │       └── NotificationBell.tsx  # Navbar notification icon + dropdown
│   ├── data/
│   │   └── tutors.ts           # Mock tutor data (12 tutors, TypeScript interfaces)
│   ├── lib/
│   │   ├── api.ts              # Axios HTTP client (all API endpoints)
│   │   ├── i18n.ts             # i18n dictionary loader
│   │   ├── signalr.ts          # SignalR connection manager (singleton)
│   │   └── dictionaries/
│   │       ├── az.json         # Azerbaijani translations
│   │       ├── en.json         # English translations
│   │       └── ru.json         # Russian translations
│   └── package.json
│
├── Edunex.Backend/              # .NET Backend (existing monolith)
│   ├── src/
│   │   ├── Edunex.API/         # REST API controllers
│   │   ├── Edunex.Core/        # Domain entities & enums
│   │   ├── Edunex.Infrastructure/ # EF Core DbContext
│   │   ├── Edunex.Services/    # Business logic services
│   │   └── Edunex.SignalR/     # Real-time hubs (LiveClass, Notifications)
│   ├── docker-compose.yml      # PostgreSQL + Redis
│   └── Edunex.sln
│
└── .kiro/specs/                 # Feature specifications
    ├── learnova-frontend-redesign/   # Frontend MVP spec
    ├── learnova-lms-features/        # LMS features spec
    └── learnova-backend-microservices/ # Backend microservices spec (planned)
```

---

## ✅ What's Been Built (Current State)

### Frontend (100% Complete)

| Feature | Status | Description |
|---------|--------|-------------|
| Landing Page | ✅ Done | Hero section + featured tutors grid |
| Tutor Search & Filter | ✅ Done | Real-time search, subject/price/rating filters |
| Tutor Profile | ✅ Done | Bio, subjects, rating, availability, booking CTA |
| Booking UI | ✅ Done | Time slot selection + confirmation (no payment) |
| Teacher Dashboard | ✅ Done | Class list, create class form |
| Teacher Class Detail | ✅ Done | Student management, material upload, start live |
| Student Dashboard | ✅ Done | Enrolled classes grid |
| Student Class Detail | ✅ Done | Materials access, join live lesson |
| Live Classroom | ✅ Done | SignalR chat, participants, attendance, hand raise |
| Notification System | ✅ Done | Bell icon, real-time notifications via SignalR |
| Language Switcher | ✅ Done | AZ/EN/RU with full translations |
| Responsive Design | ✅ Done | Mobile-first, 320px–1440px |
| Design System | ✅ Done | Light theme, Inter font, 8pt grid, soft shadows |

### Backend (Existing Monolith — Needs Refactoring)

| Feature | Status | Description |
|---------|--------|-------------|
| Auth (JWT) | ✅ Exists | Register, login, roles (Student/Teacher/Admin) |
| Classes CRUD | ✅ Exists | Create, list, get by ID |
| Student Management | ✅ Exists | Add/remove students from classes |
| Materials Upload | ✅ Exists | File upload to classes |
| Payment (Payriff) | ✅ Exists | Payment initialization + webhook |
| Live Class Hub | ✅ Exists | SignalR real-time communication |
| Notification Hub | ✅ Exists | SignalR push notifications |
| AI Test Generator | ✅ Exists | Google Gemini integration |

### Backend Microservices (Planned — Spec Ready)

| Service | Status | Description |
|---------|--------|-------------|
| API Gateway (YARP) | 📋 Planned | Routing, rate limiting, JWT validation |
| Auth Service | 📋 Planned | Dedicated auth with own database |
| Tutor Service | 📋 Planned | Profiles, search, reviews |
| Booking Service | 📋 Planned | CQRS, conflict detection |
| Payment Service | 📋 Planned | Payriff, invoices, refunds |
| Notification Service | 📋 Planned | Email, in-app, reminders |

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** Next.js 16.2.6 (App Router)
- **UI:** React 19.2.4
- **Styling:** Tailwind CSS v4
- **Language:** TypeScript 5
- **Icons:** Lucide React
- **Real-time:** @microsoft/signalr
- **HTTP Client:** Axios
- **i18n:** File-based JSON dictionaries (az/en/ru)

### Backend (Current)
- **Framework:** .NET 8 / ASP.NET Core
- **ORM:** Entity Framework Core
- **Database:** PostgreSQL 15
- **Cache:** Redis 7
- **Real-time:** SignalR
- **Auth:** JWT Bearer
- **Payment:** Payriff API
- **AI:** Google Gemini API
- **Storage:** Local file system (wwwroot)

### Backend (Planned Microservices)
- **Architecture:** Clean Architecture per service
- **Messaging:** RabbitMQ (MassTransit)
- **Gateway:** YARP reverse proxy
- **CQRS:** MediatR
- **Validation:** FluentValidation
- **Logging:** Serilog (structured JSON)
- **Containers:** Docker + Docker Compose

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Docker & Docker Compose (for backend)

### Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000 — redirects to `/az` (Azerbaijani).

### Run Backend (Docker)

```bash
cd Edunex.Backend
docker-compose up -d    # Starts PostgreSQL + Redis
dotnet run --project src/Edunex.API
```

Backend runs on http://localhost:5000

---

## 🌐 Available Pages

| Route | Role | Description |
|-------|------|-------------|
| `/az` | Public | Landing page |
| `/az/tutors` | Public | Tutor search & filter |
| `/az/tutors/[id]` | Public | Tutor profile |
| `/az/tutors/[id]/book` | Student | Book a session |
| `/az/teacher` | Teacher | Teacher dashboard |
| `/az/teacher/classes/[id]` | Teacher | Class management |
| `/az/student` | Student | Student dashboard |
| `/az/student/classes/[id]` | Student | Class materials & live |
| `/az/live/[classId]` | Both | Live classroom |
| `/az/login` | Public | Login (stub) |
| `/az/register` | Public | Register (stub) |

Replace `/az` with `/en` or `/ru` for other languages.

---

## 📋 MVP Features Summary

### For Students
- Browse and search tutors by subject, price, rating
- View tutor profiles with qualifications and availability
- Book sessions with time slot selection
- Access enrolled classes and materials
- Join live lessons with real-time chat
- Raise hand during live lessons
- Receive real-time notifications

### For Teachers
- Create and manage classes
- Add/remove students from classes
- Upload learning materials (PDF, video, documents)
- Start live lessons with video placeholder
- Monitor attendance (who joined, duration)
- See raised hands from students
- View real-time participant list

### Platform Features
- Three-language support (AZ/EN/RU)
- Mobile-first responsive design
- Clean SaaS-style UI (Linear/Notion/Stripe inspired)
- Real-time communication via SignalR
- JWT authentication ready
- Payment integration ready (Payriff)

---

## 📁 Design Specifications

Full technical specifications are available in `.kiro/specs/`:

- **Frontend Redesign** — 14 requirements, design doc, 39 tasks (completed)
- **LMS Features** — 15 requirements, design doc, 45 tasks (completed)
- **Backend Microservices** — 10 requirements, design doc (implementation pending)

---

## 🔮 Next Steps

1. **Backend Implementation** — Build microservices (Auth, Tutor, Booking, Payment, Notification)
2. **Frontend Polish** — Animations, loading skeletons, error boundaries
3. **Authentication Flow** — Login/register pages with JWT
4. **Payment Integration** — Connect Payriff for real payments
5. **Video Integration** — LiveKit/WebRTC for actual video in live classroom
6. **Deployment** — Docker, CI/CD, cloud hosting

---

## 📄 License

Private project. All rights reserved.

---

Built with ❤️ for the Azerbaijani education market.

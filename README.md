# MediSlot — Clinic Appointment Booking System

ITUE301 Set B Examination Project — Phase 1 & Phase 2 (React Glassmorphism Frontend + Production-Style Express/MongoDB/JWT Backend).

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM, Context API, Tailwind CSS, Lucide Icons
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT Authentication (`1h` expiry), bcryptjs

## Project Structure

```text
/
├── frontend/
│   ├── src/
│   │   ├── assets/        # Brand SVG logo
│   │   ├── components/    # AppointmentCard, NavBar, ProtectedRoute, GlassCard, StatusBadge, FormInput, LoadingSpinner
│   │   ├── context/       # AuthContext ({ user, token, role, login, logout })
│   │   ├── hooks/         # useAuth
│   │   ├── layouts/       # AuthLayout, MainLayout
│   │   ├── pages/         # LoginPage, BookAppointmentPage, MyAppointmentsPage, DoctorPanel (lazy-loaded)
│   │   ├── services/      # /api/v1 fetch client & domain services
│   │   ├── utils/         # Date formatting (DD/MM/YYYY), fee calculation, form validation
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/            # env.js & MongoDB connection (config/db.js)
│   ├── controllers/       # Auth, Doctor, Appointment, Health controllers
│   ├── events/            # Domain EventEmitter
│   ├── listeners/         # Event listeners
│   ├── middleware/        # requestLogger, authGuard, authorize, validateAppointment, errorMiddleware
│   ├── models/            # User, Doctor, Appointment schemas & indexes
│   ├── routes/            # /api/v1 Express routes
│   ├── services/          # Fee calculation & appointment slot/transition rules
│   ├── utils/             # asyncHandler, UTC date utils, seedDoctors
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── README.md
```

## Initial Setup Instructions

### 1. Prerequisites

- Node.js v18+ and npm
- MongoDB running locally (`mongodb://localhost:27017/medislot`) or a MongoDB Atlas connection string

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Set MONGO_URI, JWT_SECRET, and PORT=5000 inside backend/.env
# (On macOS, if AirPlay Receiver uses port 5000, disable it or set PORT=5001)
npm install
npm run seed
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev
```

## API Endpoint Documentation (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | API & MongoDB connection health status (`200`) |
| `POST` | `/api/v1/auth/register` | Public | Patient registration (always forces `role: "patient"`, returns JWT `1h`, `201` / `409`) |
| `POST` | `/api/v1/auth/login` | Public | Email/password verification & JWT issuance (`200` / `401`) |
| `GET` | `/api/v1/auth/me` | Authenticated | Returns current user profile excluding password (`200` / `401`) |
| `GET` | `/api/v1/doctors` | Public | Lists all doctors with `name`, `specialization`, `consultationFee`, `isAvailable` (`200`) |
| `PATCH` | `/api/v1/doctors/:id` | `doctor`, `admin` | Updates doctor availability, specialization, or fee (`200` / `400` / `403` / `404`) |
| `GET` | `/api/v1/appointments/slots` | Authenticated | Returns booked slots for `doctorId` + `date` (`200` / `400`) |
| `POST` | `/api/v1/appointments` | `patient` | Validates input, checks doctor availability & slot conflict, computes fee server-side, stores UTC midnight date (`201` / `400` / `409`) |
| `GET` | `/api/v1/appointments/my` | `patient` | Lists logged-in patient's appointments sorted newest first with populated `doctorId` (`200`) |
| `GET` | `/api/v1/appointments/doctor` | `doctor`, `admin` | Lists appointments for the logged-in doctor (`200` / `403`) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | `patient` (owner) | Cancels a `booked` appointment owned by the caller and frees the slot (`200` / `400` / `403` / `404`) |
| `PATCH` | `/api/v1/appointments/:id/status` | `doctor`, `admin` | Enforces forward-only status transitions: `booked` → `checked-in` → `in-consultation` → `completed` (`200` / `400` / `403` / `404`) |

## Richardson Maturity Model (RMM) Level

**Level 2 — HTTP Verbs + Resources + Status Codes**

MediSlot models domain entities as noun-based URIs (`/api/v1/doctors`, `/api/v1/appointments`) and uses distinct HTTP verbs (`GET`, `POST`, `PATCH`) aligned to operation semantics.
Responses use standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`) rather than hypermedia HATEOAS links (Level 3) or a single RPC endpoint (Level 0).

## Allowed Time Slots & Fee Rule

- **Allowed Time Slots:** `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, `12:30`
- **Fee Calculation (Server-Authoritative):**
  - **In-person:** `consultationFee`
  - **Video:** `Math.round(consultationFee * 0.8)` (e.g., ₹500 → ₹400)

## Frontend Bundle-Size Comparison (`DoctorPanel` Lazy Loading)

| Build Mode | Main JS Bundle | DoctorPanel Chunk |
| :--- | :--- | :--- |
| Before Lazy Loading (`import DoctorPanel`) | `220.29 kB` (gzip `67.13 kB`) | None (bundled in main) |
| After Lazy Loading (`React.lazy` + `Suspense`) | `215.06 kB` (gzip `66.91 kB`) | `6.80 kB` (gzip `2.27 kB`) |

## Cache Response Time Measurements (`GET /api/v1/doctors`)

Measured against live Express + local MongoDB (`node-cache`, `doctors:all`, `stdTTL: 60`s):

| Request | Run 1 | Run 2 | Run 3 | Average |
| :--- | :--- | :--- | :--- | :--- |
| MISS | 30.00 ms | 2.73 ms | 1.59 ms | 11.44 ms |
| HIT | 2.34 ms | 0.65 ms | 0.54 ms | 1.18 ms |

Serving cached doctor data from in-memory `node-cache` reduced average response time by ~90% (11.44 ms → 1.18 ms) by eliminating MongoDB round-trips on repeat reads within the 60-second TTL.

## Event-Driven Reminder Console Evidence

Captured server output during `POST /api/v1/appointments`:

```text
[REMINDER] start 2026-12-08T08:43:04.447Z appointment=MS1796719384441208 doctor="Dr. Aarav Mehta" date=2026-12-13 slot=09:00
[POST] [/api/v1/appointments] [201] [9.90 ms]
[REMINDER] done 2026-12-08T08:43:06.448Z appointment=MS1796719384441208 (SMS reminder delivered)
```

## Scaling Analysis (3 Instances Behind a Load Balancer)

Running MediSlot across three Node.js instances breaks process-local state: (1) `node-cache` creates per-instance stale caches where a `PATCH /doctors/:id` invalidation only clears `doctors:all` on one instance; (2) in-process `EventEmitter` reminders vanish if that single worker restarts during the 2-second delay and cannot be load-balanced; and (3) application-level `findOne` slot checks suffer TOCTOU race conditions when simultaneous bookings hit different instances. To scale horizontally, backend instances must remain stateless and externalize shared state into a **distributed Redis cache** (`doctors:all` shared and invalidated globally), a **distributed message broker/queue** (such as BullMQ/Redis or RabbitMQ) for durable async reminders, and **MongoDB atomic reservations, multi-document transactions, or partial unique indexes** (`{ doctorId, date, timeSlot }` excluding `cancelled`) so correctness never depends on one server process.

## Seeded Doctors & Doctor Accounts

`npm run seed` seeds 4 doctors (including 1 unavailable doctor) and doctor user accounts (password: `Doctor@123`):

- `aarav.mehta@medislot.in` — Dr. Aarav Mehta (General Medicine, ₹500, `isAvailable: true`)
- `priya.nair@medislot.in` — Dr. Priya Nair (Cardiology, ₹800, `isAvailable: true`)
- `rohan.kulkarni@medislot.in` — Dr. Rohan Kulkarni (Dermatology, ₹650, `isAvailable: true`)
- Dr. Vikram Rao (Orthopedics, ₹700, `isAvailable: false`)

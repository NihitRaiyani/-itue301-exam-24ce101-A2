# MediSlot — Clinic Appointment Booking System

## 1. Project Name & Description

**MediSlot** is a full-stack Clinic Appointment Booking System built for the **ITUE301 Set B** examination. It provides role-based patient and doctor workflows with real-time slot conflict protection, dynamic in-person/video fee calculation, JWT authentication, MongoDB persistence, `node-cache` doctor listing optimization, and asynchronous `EventEmitter` appointment reminders.

---

## 2. Features

- **Patient Authentication:** Public patient registration (`role: "patient"` enforced server-side) and email/password login with `bcryptjs` hashing and 1-hour JWT tokens.
- **Doctor Directory & Caching:** Lists clinic doctors with specialization, fee, and availability (`isAvailable`), cached for 60 seconds using `node-cache` (`doctors:all`) with `X-Cache: MISS/HIT` headers and automatic invalidation on updates.
- **Appointment Booking:** Select an available doctor, future date (stored at midnight UTC), one of 8 fixed clinic slots (`09:00`–`12:30`), and visit type (`in-person` or `video`). Payable fee is computed both live during React render and authoritatively on the server (`video` = `Math.round(consultationFee * 0.8)`).
- **Double-Booking Prevention:** Compound partial unique index on `{ doctorId, date, timeSlot }` excluding `cancelled` appointments so active slots cannot be double-booked while cancelled slots become available again.
- **Appointment History & Filtering:** Patient appointment history sorted newest first with combined client-side `Status` and `Visit type` dropdown filters and owner-only cancellation.
- **Doctor Panel (Lazy-Loaded):** Code-split via `React.lazy` and `Suspense`, restricted to `doctor` role, supporting strict forward-only status transitions (`booked → checked-in → in-consultation → completed`).
- **Asynchronous Reminders:** Non-blocking Node.js `EventEmitter` listener simulates a 2-second SMS reminder after HTTP `201` without delaying API responses.

---

## 3. Technology Stack

- **Frontend:** React 18, Vite 7, React Router DOM 6, Context API, Tailwind CSS 3, Lucide React
- **Backend:** Node.js, Express.js, Mongoose 8, MongoDB, `jsonwebtoken`, `bcryptjs`, `node-cache`, `cors`, `dotenv`

---

## 4. Architecture Overview

MediSlot follows a decoupled client-server REST architecture:
- **React SPA (`frontend/`):** Uses `AuthContext` for JWT session state, `ProtectedRoute` for role enforcement, `services/` (`fetch`) targeting `/api/v1`, and `React.lazy` route splitting for `DoctorPanel`.
- **Express API (`backend/`):** Routes requests through `requestLogger` → `authGuard` → `authorize(...roles)` → `validateAppointment` → controllers/services → Mongoose models (`User`, `Doctor`, `Appointment`).
- **Event & Cache Layer:** `DoctorController` manages `node-cache` (`doctors:all`, TTL 60s), while `AppointmentController` emits `'appointment-booked'` onto a singleton `AppointmentEventEmitter` consumed asynchronously by `listeners/reminderListener.js`.

---

## 5. Folder Structure

```text
/
├── frontend/
│   ├── src/
│   │   ├── assets/          # SVG brand emblem
│   │   ├── components/      # AppointmentCard, NavBar, ProtectedRoute, GlassCard, StatusBadge, FormInput, LoadingSpinner
│   │   ├── context/         # AuthContext ({ user, token, role, login, logout })
│   │   ├── hooks/           # useAuth
│   │   ├── layouts/         # AuthLayout, MainLayout
│   │   ├── pages/           # LoginPage, BookAppointmentPage, MyAppointmentsPage, DoctorPanel
│   │   ├── services/        # api.js, authService.js, doctorService.js, appointmentService.js
│   │   ├── utils/           # dateUtils.js, feeUtils.js, validation.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── config/              # env.js, db.js
│   ├── controllers/         # authController.js, doctorController.js, appointmentController.js, healthController.js
│   ├── events/              # appointmentEvents.js (AppointmentEventEmitter singleton)
│   ├── listeners/           # reminderListener.js (async 2s SMS reminder)
│   ├── middleware/          # requestLogger.js, authGuard.js, authorize.js, validateAppointment.js, errorMiddleware.js
│   ├── models/              # User.js, Doctor.js, Appointment.js
│   ├── routes/              # healthRoutes.js, authRoutes.js, doctorRoutes.js, appointmentRoutes.js
│   ├── services/            # feeService.js, appointmentService.js
│   ├── utils/               # asyncHandler.js, cache.js, dateUtils.js, seedDoctors.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── 24CE101_SetB_Report.pdf
├── .gitignore
└── README.md
```

---

## 6. Prerequisites

- **Node.js:** v18+ (tested on v24.14.0) and npm v9+
- **MongoDB:** Local MongoDB Community Server (`mongod`) or a MongoDB Atlas cluster

---

## 7. Installation Instructions

```bash
git clone https://github.com/NihitRaiyani/-itue301-exam-24ce101-A2.git
cd -itue301-exam-24ce101-A2

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

---

## 8. Frontend Startup Instructions

```bash
cd frontend
cp .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`. Production build command: `npm run build`.

---

## 9. Backend Startup Instructions

```bash
cd backend
cp .env.example .env
# Start with Node directly:
node server.js
# Or via npm script:
npm start
# Development watch mode:
npm run dev
```

> **macOS Port Note:** On macOS, AirPlay Receiver (`ControlCenter`) listens on port `5000`. If port `5000` reports `EADDRINUSE`, either disable AirPlay Receiver in System Settings or set `PORT=5001` in `backend/.env` and `VITE_API_URL=http://localhost:5001/api/v1` in `frontend/.env`.

---

## 10. MongoDB Atlas Setup

1. Create a free M0 cluster in MongoDB Atlas and rotate/set a database user password.
2. Allow network access (IP Access List) for your workstation.
3. Copy the SRV connection string and set it inside `backend/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/medislot?retryWrites=true&w=majority
   ```
4. Never commit `backend/.env` or raw credentials to Git.

---

## 11. Local MongoDB Setup

1. Start local MongoDB (`brew services start mongodb-community` on macOS or `mongod`).
2. Set `MONGO_URI=mongodb://localhost:27017/medislot` (or `mongodb://127.0.0.1:27017/medislot`) in `backend/.env`.
3. In MongoDB Compass, add a connection to `mongodb://localhost:27017/medislot` to browse `users`, `doctors`, and `appointments`.

---

## 12. Environment Variable Configuration

**`backend/.env`** (template in [backend/.env.example](file:///Users/nihitraiyani/Weltec/nnnnn/backend/.env.example)):

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/medislot
JWT_SECRET=replace_with_strong_random_jwt_secret
JWT_EXPIRES_IN=1h
CLIENT_URL=http://localhost:5173
```

**`frontend/.env`** (template in [frontend/.env.example](file:///Users/nihitraiyani/Weltec/nnnnn/frontend/.env.example)):

```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 13. Database Seeding Instructions

```bash
cd backend
npm run seed
```

Seeds 4 doctors (including `Dr. Vikram Rao` with `isAvailable: false`) and doctor accounts (`role: "doctor"`, password `Doctor@123`):
- `aarav.mehta@medislot.in` — Dr. Aarav Mehta (General Medicine, ₹500, `isAvailable: true`)
- `priya.nair@medislot.in` — Dr. Priya Nair (Cardiology, ₹800, `isAvailable: true`)
- `rohan.kulkarni@medislot.in` — Dr. Rohan Kulkarni (Dermatology, ₹650, `isAvailable: true`)
- Dr. Vikram Rao (Orthopedics, ₹700, `isAvailable: false`)

---

## 14. API Endpoint Documentation (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Server and MongoDB connection health status (`200`) |
| `POST` | `/api/v1/auth/register` | Public | Patient registration (forces `role: "patient"`, returns `1h` JWT, `201` / `400` / `409`) |
| `POST` | `/api/v1/auth/login` | Public | Verifies email/password and returns `1h` JWT (`200` / `401`) |
| `GET` | `/api/v1/auth/me` | Authenticated | Returns current user without password (`200` / `401`) |
| `GET` | `/api/v1/doctors` | Public | Lists doctors with `X-Cache: MISS/HIT` (`node-cache`, 60s TTL, `200`) |
| `PATCH` | `/api/v1/doctors/:id` | `doctor`, `admin` | Updates doctor availability/profile and invalidates `doctors:all` (`200` / `400` / `403` / `404`) |
| `GET` | `/api/v1/appointments/slots` | Authenticated | Lists active booked slots for `doctorId` + `date` (`200` / `400`) |
| `POST` | `/api/v1/appointments` | `patient` | Validates slot & date, computes fee server-side, saves appointment, emits `appointment-booked` (`201` / `400` / `409`) |
| `GET` | `/api/v1/appointments/my` | `patient` | Returns patient's appointments sorted newest first, populating `doctorId` (`200` / `401` / `403`) |
| `GET` | `/api/v1/appointments/doctor` | `doctor`, `admin` | Lists appointments for the logged-in doctor (`200` / `403`) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | `patient` (owner) | Cancels a `booked` appointment owned by caller and frees the slot (`200` / `400` / `403` / `404`) |
| `PATCH` | `/api/v1/appointments/:id/status` | `doctor`, `admin` | Forward-only status transition: `booked` → `checked-in` → `in-consultation` → `completed` (`200` / `400` / `403` / `404`) |

---

## 15. Sample API Requests

```bash
# Register Patient
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Nihit Raiyani","email":"nihit@example.com","phone":"9876543210","password":"Password@123"}'

# Book Video Appointment
curl -X POST http://localhost:5000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{"doctorId":"<DOCTOR_ID>","date":"2026-12-12","timeSlot":"09:30","visitType":"video"}'

# Update Doctor Availability (Invalidates Cache)
curl -X PATCH http://localhost:5000/api/v1/doctors/<DOCTOR_ID> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <DOCTOR_JWT>" \
  -d '{"isAvailable":false}'
```

---

## 16. Test Instructions

- **Backend Startup Check:** `cd backend && node server.js --check`
- **Database Seeding:** `cd backend && npm run seed`
- **Frontend Production Build:** `cd frontend && npm run build`
- **Manual API / UI Verification:** Start MongoDB, start backend (`npm start`), start frontend (`npm run dev`), and test patient registration, doctor listing (`X-Cache`), booking (`201` & `409`), cancellation, and doctor status transitions via Postman and browser.

---

## 17. Richardson Maturity Model (RMM) Level

**Level 2 — HTTP Verbs + Resources + Status Codes**

MediSlot models domain entities as noun-based URIs (`/api/v1/doctors`, `/api/v1/appointments`) and uses distinct HTTP verbs (`GET`, `POST`, `PATCH`) aligned to operation semantics.
Responses use standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`) rather than hypermedia HATEOAS links (Level 3) or a single RPC endpoint (Level 0).

---

## 18. Bundle-Size Comparison Table (`DoctorPanel` Lazy Loading)

| Build Mode | Main JS Bundle | DoctorPanel Chunk |
| :--- | :--- | :--- |
| Before Lazy Loading (`import DoctorPanel`) | `220.29 kB` (gzip `67.13 kB`) | None (bundled in main) |
| After Lazy Loading (`React.lazy` + `Suspense`) | `215.64 kB` (gzip `66.95 kB`) | `6.83 kB` (gzip `2.25 kB`) |

Verified via Chrome DevTools Protocol (Slow 3G throttling, 2000ms RTT): `0` `DoctorPanel` chunks loaded across `/`, `/book`, and `/my-appointments`, and `DoctorPanel-BfE3me5v.js` (`200`, `2039 ms`) loaded on demand when navigating to `/doctor`.

---

## 19. Cache Response-Time Table (`GET /api/v1/doctors`)

Measured against live Express + local MongoDB (`node-cache`, key `doctors:all`, `stdTTL: 60`s):

| Request | Run 1 | Run 2 | Run 3 | Average |
| :--- | :--- | :--- | :--- | :--- |
| MISS | 30.00 ms | 2.73 ms | 1.59 ms | 11.44 ms |
| HIT | 2.34 ms | 0.65 ms | 0.54 ms | 1.18 ms |

Serving cached doctor data from in-memory `node-cache` reduced average response time by ~90% (11.44 ms → 1.18 ms) by eliminating MongoDB round-trips on repeat reads within the 60-second TTL.

---

## 20. Scaling Analysis (3 Instances Behind a Load Balancer)

Running MediSlot across three Node.js instances breaks process-local state: (1) `node-cache` creates per-instance stale caches where a `PATCH /doctors/:id` invalidation only clears `doctors:all` on one instance; (2) in-process `EventEmitter` reminders vanish if that single worker restarts during the 2-second delay and cannot be load-balanced; and (3) application-level `findOne` slot checks suffer TOCTOU race conditions when simultaneous bookings hit different instances. To scale horizontally, backend instances must remain stateless and externalize shared state into a **distributed Redis cache** (`doctors:all` shared and invalidated globally), a **distributed message broker/queue** (such as BullMQ/Redis or RabbitMQ) for durable async reminders, and **MongoDB atomic reservations, multi-document transactions, or partial unique indexes** (`{ doctorId, date, timeSlot }` excluding `cancelled`) so correctness never depends on one server process.

---

## 21. Known Limitations

- **Single-Process Cache & Events:** `node-cache` and `EventEmitter` are in-process implementations scoped to Phase 4 examination requirements; multi-instance horizontal scaling requires Redis and a persistent job queue.
- **macOS Port 5000 Default:** On macOS systems with AirPlay Receiver enabled, port `5000` is bound by `ControlCenter`, requiring `PORT=5001` in `backend/.env` (and matching `VITE_API_URL`) during local runs.
- **GUI Evidence Capture:** Live Chrome DevTools Slow 3G, Postman GUI, and MongoDB Compass screenshots require interactive desktop capture when remote Chrome debugging is disabled.

# MediSlot — Clinic Appointment Booking System

ITUE301 Set B Examination Project — Phase 1 Foundation & Glassmorphism Frontend.

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM, Context API, Tailwind CSS, Lucide Icons
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT Authentication, bcryptjs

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
│   │   ├── services/      # Real API client & domain services
│   │   ├── utils/         # Date formatting (DD/MM/YYYY), fee calculation, form validation
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/            # Environment & MongoDB connection
│   ├── controllers/       # Auth, Doctor, Appointment, Health controllers
│   ├── events/            # Domain EventEmitter
│   ├── listeners/         # Event listeners
│   ├── middleware/        # JWT auth, role guard, DB availability, error handler
│   ├── models/            # User, Doctor, Appointment schemas
│   ├── routes/            # Express route definitions
│   ├── services/          # Fee calculation & appointment slot logic
│   ├── utils/             # Async handler, date utils, initial doctor seeding
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── README.md
```

## Initial Setup Instructions

### 1. Prerequisites

- Node.js v18+ and npm
- Running MongoDB instance (local `mongod` or MongoDB Atlas URI)

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npm run seed   # Optional: seeds initial doctors (auto-runs if DB is empty on startup)
npm run dev
```

Backend runs on `http://localhost:5001` by default. Verify health endpoint at `GET /api/health`.

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5001`.

## Routes & Roles

- `/` — `LoginPage` (patient login & registration; doctor login)
- `/book` — Protected `BookAppointmentPage` (doctor selection, date, slot, visit type, live fee)
- `/my-appointments` — Protected `MyAppointmentsPage` (appointment cards, status badges, cancellation)
- `/doctor` — Lazy-loaded `DoctorPanel` (restricted to `doctor` role)

## Fee Calculation Rule

- **In-person visit:** 100% of doctor's `consultationFee`
- **Video visit:** 80% of doctor's `consultationFee`, rounded to the nearest rupee (e.g., ₹500 → ₹400)

## Seeded Doctor Accounts (for testing Doctor Panel)

When MongoDB is connected and seeded, the following doctor accounts are created (password: `Doctor@123`):

- `aarav.mehta@medislot.in` — Dr. Aarav Mehta (General Physician, ₹500)
- `priya.nair@medislot.in` — Dr. Priya Nair (Cardiologist, ₹800)
- `rohan.kulkarni@medislot.in` — Dr. Rohan Kulkarni (Dermatologist, ₹650)
- `ananya.sharma@medislot.in` — Dr. Ananya Sharma (Pediatrician, ₹550)

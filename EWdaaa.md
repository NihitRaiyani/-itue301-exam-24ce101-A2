# MediSlot — Quick Run & Live Access Guide

## 1. Live URLs (When Servers Are Running)

- **Full Running Website (Frontend):** http://localhost:5173
- **Backend Swagger API Docs Page:** http://localhost:5001/api-docs
- **Backend API Base (`/api/v1`):** http://localhost:5001/api/v1
- **Backend Health Check:** http://localhost:5001/api/v1/health

---

## 2. Commands to Run Full Website & Backend

### Step 1 — Ensure MongoDB is running (macOS)

```bash
brew services start mongodb-community
```

*(Local MongoDB URI: `mongodb://localhost:27017/medislot`)*

### Step 2 — Start Backend Server & Swagger Page

```bash
cd backend
npm install
npm run seed
npm start
```

Or run directly with Node:

```bash
cd backend && node server.js
```

Once started, open Swagger UI in your browser:

```bash
open http://localhost:5001/api-docs
```

### Step 3 — Start Frontend Website (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open the full MediSlot website in your browser:

```bash
open http://localhost:5173
```

---

## 3. Demo Doctor Login (for `/doctor`)

- **Email:** `aarav.mehta@medislot.in`
- **Password:** `Doctor@123`

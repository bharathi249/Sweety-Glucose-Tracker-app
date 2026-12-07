# Sweety – Blood Glucose Tracker

A full-stack, responsive healthcare web application for tracking daily blood glucose readings, monitoring trends, and generating Daily, Month-to-Date, and Monthly summary reports. Built with React, Tailwind CSS, Express.js, Prisma ORM, and PostgreSQL 19.

---

## Application Features

- **User Authentication**: Registration, login, logout, bcrypt password hashing, JWT authentication, protected routes, and strict user-level data isolation.
- **Personalized Dashboard**: Time-of-day greeting (`Good morning, Sweety!`), today's average/highest/lowest/total reading cards, today's readings, recent reading history, and friendly empty states.
- **Glucose Reading Management (CRUD)**:
  - Add, view, edit, and delete blood glucose readings (`mg/dL`).
  - Four supported time slots: `Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`.
  - Filter readings by date and time slot, with pagination support (`page` and `limit`).
  - Confirmation dialog before deleting readings.
- **Strict Frontend & Backend Validation**:
  - Glucose value required (`"Please enter a glucose value."`).
  - Whole number between 40 and 600 mg/dL (`"Value must be between 40 and 600 mg/dl."`).
  - Maximum 1 reading per slot per date (`"You already have an <slot> reading for this date."`).
  - Maximum 4 readings per day enforced in a concurrency-safe Prisma transaction (`"You can add only 4 readings per day."`).
  - Future dates rejected (`"Date cannot be in the future."`).
- **Reports Module**:
  - **Daily Report**: Stats and detailed readings for the selected date.
  - **Month-to-Date Report**: Stats and readings from the 1st of the selected month through the selected date.
  - **Monthly Report**: Stats and readings for the entire previous calendar month (handles 28/29/30/31-day months and leap years).
  - Averages rounded to 1 decimal place and visualized with a Recharts trend chart.

---

## Technology Stack

**Frontend (`client/`)**
- React 19, Vite, JavaScript (ES6+)
- Tailwind CSS (Medcare emerald & mint healthcare theme: `#17544D`, `#4CC9A7`, `#E56B55`, `#F0F6F6`, `#22322F`)
- React Router DOM
- Axios
- Recharts
- Lucide React
- Vitest & React Testing Library

**Backend (`server/`)**
- Node.js & Express.js (ES6+)
- REST API architecture
- JWT (`jsonwebtoken`) + HTTP-only cookies / Bearer auth
- `bcrypt` for password hashing
- `zod` for request validation
- Prisma ORM & Prisma Client
- Vitest & Supertest

**Database**
- PostgreSQL 19

---

## Project Folder Structure

```text
glucos_app_final/
├── client/
│   ├── src/
│   │   ├── __tests__/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested with Node v24)
- **npm** v9+
- **PostgreSQL 19** installed and running locally on port `5432`

---

## PostgreSQL Installation & Database Creation

1. Ensure PostgreSQL 19 is installed and the `postgresql-x64-19` service is running.
2. Create the `glucose_tracker` database using `psql` or pgAdmin:

```sql
CREATE DATABASE glucose_tracker;
```

Or from PowerShell:

```powershell
& "C:\Program Files\PostgreSQL\19\bin\psql.exe" -U postgres -h localhost -c "CREATE DATABASE glucose_tracker;"
```

---

## Environment Variable Configuration

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env` (or edit the existing `server/.env` file) and set your PostgreSQL password and a strong JWT secret:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD_HERE@localhost:5432/glucose_tracker?schema=public"
PORT=5000
JWT_SECRET="REPLACE_WITH_A_RANDOM_SECRET"
CLIENT_URL="http://localhost:5173"
```

### Frontend (`client/.env`)

Copy `client/.env.example` to `client/.env` if customizing the API URL:

```env
VITE_API_URL="http://localhost:5000/api"
```

> **Security Note:** `.env` files are listed in `.gitignore`. Never commit real database passwords or JWT secrets to version control, and never expose `DATABASE_URL` to the React frontend.

---

## Installation

### 1. Backend Installation

```powershell
cd server
npm install
```

### 2. Frontend Installation

```powershell
cd client
npm install
```

---

## Prisma Migrations & Seed Data

Run these commands inside the `server/` directory after configuring `server/.env`:

```powershell
cd server

# Generate Prisma Client
npx prisma generate

# Apply database migrations (creates users & glucose_readings tables)
npx prisma migrate deploy

# Seed demonstration user and sample glucose readings
npm run prisma:seed
```

> Note: The seed script (`prisma/seed.js`) uses `upsert`, so it is safe to run multiple times without creating duplicate demo records.

### Demo Login Credentials

- **Name:** Demo User
- **Email:** `demo@example.com`
- **Password:** `Demo@12345`

---

## Running the Application

Start the backend and frontend in **two separate terminals**:

### Terminal 1 – Start Backend

```powershell
cd server
npm run dev
```

Backend API will be available at `http://localhost:5000`.

### Terminal 2 – Start Frontend

```powershell
cd client
npm run dev
```

Frontend app will be available at `http://localhost:5173`.

---

## API Endpoint Documentation

### Authentication (`/api/auth`)

| Method | Endpoint             | Access    | Description                        |
| ------ | -------------------- | --------- | ---------------------------------- |
| POST   | `/api/auth/register` | Public    | Register a new user account        |
| POST   | `/api/auth/login`    | Public    | Authenticate user and issue JWT    |
| POST   | `/api/auth/logout`   | Public    | Clear auth cookie                  |
| GET    | `/api/auth/me`       | Protected | Return authenticated user profile  |
| PUT    | `/api/auth/profile`  | Protected | Update user name and email         |
| PUT    | `/api/auth/password` | Protected | Change user password               |

### Glucose Readings (`/api/readings`)

All endpoints require authentication. Users can only access their own records.

| Method | Endpoint            | Description                                                       |
| ------ | ------------------- | ----------------------------------------------------------------- |
| POST   | `/api/readings`     | Create a new glucose reading (`date`, `slot`, `value`)            |
| GET    | `/api/readings`     | List readings (optional `date`, `slot`, `startDate`, `endDate`, `page`, `limit`) |
| GET    | `/api/readings/:id` | Get a single reading by ID                                        |
| PUT    | `/api/readings/:id` | Update a reading (`date`, `slot`, `value`)                        |
| DELETE | `/api/readings/:id` | Delete a reading                                                  |

### Reports (`/api/reports`)

All endpoints require authentication and a `date=YYYY-MM-DD` query parameter.

| Method | Endpoint                                   | Description                                      |
| ------ | ------------------------------------------ | ------------------------------------------------ |
| GET    | `/api/reports/daily?date=YYYY-MM-DD`       | Daily summary & readings for the selected date   |
| GET    | `/api/reports/month-to-date?date=YYYY-MM-DD` | 1st of selected month through selected date    |
| GET    | `/api/reports/monthly?date=YYYY-MM-DD`     | Entire previous calendar month                   |

---

## Testing Instructions

### Backend Tests (Unit + Supertest API Integration)

> Ensure `server/.env` points to a running PostgreSQL database with migrations applied before running `api.test.js`.

```powershell
cd server
npm test
```

### Frontend Tests (Vitest + React Testing Library)

```powershell
cd client
npm test
```

---

## Assumptions

- All glucose measurements are recorded and displayed in `mg/dL` as whole integers between `40` and `600`.
- Reading dates represent calendar dates (`YYYY-MM-DD`) stored in PostgreSQL `DATE` columns without timezone shift.
- Future date validation compares against the server's local calendar date.

---

## Future Improvements

- Configurable target glucose ranges per user (fasting vs. post-meal).
- CSV / PDF export for monthly physician reports.
- Optional `mmol/L` unit toggle alongside `mg/dL`.
- Email verification and password reset flow.

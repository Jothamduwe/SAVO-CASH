# SAVO CASH

Production-style fintech money lending platform with Next.js frontend + Express/Prisma backend.

## Monorepo Structure

- `apps/frontend` - Next.js 15 app (dashboard, auth, loans, analytics)
- `apps/backend` - Express API (JWT auth, RBAC, loans, repayments, notifications)
- `prisma` - Prisma schema, migrations, seed
- `docs` - architecture notes

## Upgraded Platform Flow

1. App opens with secure shell loading state
2. Users are redirected to `/login`
3. Authentication is required for dashboard routes
4. Session is persisted via token storage + cookie
5. Role-based access is enforced in backend and frontend guards
6. Dashboard data is localized for UGX fintech reporting

## Key Folders

- `apps/frontend/src/app/(auth)` - modern login/register/password reset
- `apps/frontend/src/components/layout` - protected shell + sidebar + profile session nav
- `apps/frontend/src/components/charts` - advanced Recharts analytics views
- `apps/frontend/src/lib/session.ts` - secure session persistence utilities
- `apps/backend/src/middleware` - JWT auth + role middleware
- `apps/backend/src/routes` - fintech API domains (auth, loans, analytics, notifications)
- `apps/backend/prisma/schema.prisma` - backend-local Prisma schema for generation

## Quick Start

1. Copy env files:

```bash
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env.local
```

2. Install dependencies:

```bash
cd apps/backend && npm install
cd ../frontend && npm install
```

3. Setup database (from `apps/backend`):

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

If Prisma schema engine fails on Windows path with spaces, move project to a path without spaces (for example `C:\xampp\htdocs\savocash`) and rerun migrate/seed.

4. Run backend:

```bash
npm run dev
```

5. Run frontend:

```bash
cd ../frontend
npm run dev
```

## Docker Setup

Run the full stack (`postgres`, `backend`, `frontend`) with Docker:

```bash
docker compose up --build
```

Services:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`
- Postgres: `localhost:5432`

When the containers are up, run Prisma migrations once:

```bash
docker compose exec backend npx prisma migrate deploy --schema ../../prisma/schema.prisma
```

Optional seed:

```bash
docker compose exec backend npm run seed
```

## Default Seed Credentials

- Admin: `admin@savocash.com` / `Password123!`
- Loan Officer: `officer@savocash.com` / `Password123!`
- Borrower: `borrower@savocash.com` / `Password123!`

## Features Included

- JWT auth, registration, login, forgot-password request endpoint
- Role-based access (`ADMIN`, `LOAN_OFFICER`, `BORROWER`)
- Loan lifecycle + status updates
- Repayment recording + overdue penalty utility
- Dashboard analytics endpoints + charts
- Notification center + read/unread + bulk messaging endpoint
- Realtime dashboard updates via Socket.IO
- Premium responsive UI theme (emerald/dark green, glassmorphism, dark mode)
- CSV/PDF/Excel-ready report stubs and CSV export endpoint

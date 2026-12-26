# BitElevate — Verified Credential & Certificate Verification Platform

> **Independent Assessment Prototype:** Built for the Cynbit Technologies Full Stack Developer Intern technical assessment. This application is **not** officially affiliated with Cynbit Technologies and uses **only fictional demonstration data**.

## Why This Exists

During a live audit of [cynbit.in](https://cynbit.in/) (documented in `../CYNBIT_WEBSITE_AUDIT.md`), we found that:
- Cynbit promotes BitElevate's **"Verified Credential"** benefit on the homepage.
- Its public `/llms.txt` explicitly references `https://cynbit.in/verify`.
- Visiting `/verify` returned **HTTP 404 — Node Not Found**.

This prototype implements a complete, full-stack credential verification portal (`/verify`) and secure administrator issuer console (`/admin/*`) demonstrating how Cynbit could close that gap with real cryptographic integrity checks, QR codes, non-destructive revocation, and RBAC administration.

## Tech Stack

- **Frontend:** Next.js 15 App Router, React 19, TypeScript (strict mode), Tailwind CSS, Lucide React, React Hook Form, Zod
- **Backend:** Next.js Route Handlers, Server Components, Prisma service layer
- **Database:** PostgreSQL + Prisma ORM (migrations, indexes, transactions)
- **Authentication:** `bcryptjs` (cost 12) + `jose` HS256 HTTP-only session cookies with server-side RBAC (`ADMIN`, `ISSUER`)
- **Cryptography:** Node.js `crypto` SHA-256 canonical hashing + `timingSafeEqual` + CSPRNG Certificate IDs
- **QR & CSV:** `qrcode` (SVG generation) + `papaparse` (validated bulk import)
- **Testing:** Vitest

## Quick Start (Local Development)

### 1. Install dependencies
```bash
cd bitelevate-verify
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env
```
Update `DATABASE_URL`, `SESSION_SECRET`, and `IP_HASH_SALT` in `.env`.

### 3. Start PostgreSQL (via Docker Compose)
```bash
docker compose up -d
```

### 4. Push schema & seed fictional demo data
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 5. Run the app
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) or [http://localhost:3000/verify](http://localhost:3000/verify).

## Seeded Demo Verification IDs

| Certificate ID | Expected Status | Purpose |
| --- | --- | --- |
| `BE-2026-A7K9M2P4` | `VALID` | Active credential with future expiration |
| `BE-2026-C3N8Q5R1` | `VALID` | Active non-expiring credential |
| `BE-2025-X9V4T6W2` | `EXPIRED` | Passed expiration date |
| `BE-2026-R2D6F8H5` | `REVOKED` | Revoked with public-safe reason |
| `BE-2026-Z5M1J7L3` | `INTEGRITY_ERROR` | Intentionally altered hash for tamper detection |

Demo admin/issuer emails and passwords are configured through `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ISSUER_EMAIL`, and `SEED_ISSUER_PASSWORD` in `.env`.

## Available Scripts

- `npm run dev` — Start development server
- `npm run build` — Generate Prisma client & build production bundle
- `npm run typecheck` — Run strict TypeScript check (`tsc --noEmit`)
- `npm test` — Run Vitest unit test suite
- `npm run db:push` — Push Prisma schema to PostgreSQL
- `npm run db:seed` — Seed fictional demo users and certificates

## Deployment (Vercel + Neon PostgreSQL)

1. Push the `bitelevate-verify/` directory to a standalone GitHub repository.
2. Create a PostgreSQL database on **Neon** (or Supabase) and copy the pooled connection string (`?sslmode=require`).
   - Example pooled `DATABASE_URL`: `postgresql://<user>:<password>@<neon-host>-pooler.<region>.aws.neon.tech/<db>?sslmode=require`
   - Optional non-pooled `DIRECT_URL` (for Prisma migrations if needed): `postgresql://<user>:<password>@<neon-host>.<region>.aws.neon.tech/<db>?sslmode=require`
3. Import the repo into **Vercel** and configure environment variables:
   - `DATABASE_URL`
   - `SESSION_SECRET` (random >= 32 chars)
   - `IP_HASH_SALT` (random >= 32 chars)
   - `NEXT_PUBLIC_APP_URL` (your deployed Vercel URL)
4. Run `npx prisma db push && npm run db:seed` once against the production database (using strong non-default demo passwords).
5. Deploy!

## Documentation

- `IMPLEMENTATION_PLAN.md`
- `ARCHITECTURE.md`
- `SECURITY.md`
- `PROJECT_STATUS.md`
- `docs/TECHNICAL_REPORT.md`
- `docs/TESTING_REPORT.md`
- `docs/SECURITY_REVIEW.md`
- `docs/DEPLOYMENT_GUIDE.md`
- `docs/SCREENSHOTS.md`

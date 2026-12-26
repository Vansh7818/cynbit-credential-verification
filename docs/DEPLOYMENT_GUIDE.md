# Deployment Guide — BitElevate Credential Verification Platform

> **Note:** This application is an **independent technical assessment prototype** and is not affiliated with Cynbit Technologies.

## 1. Prerequisites

- Node.js `20+`
- PostgreSQL database (recommended: **Neon** serverless PostgreSQL free tier)
- GitHub repository (`cynbit-credential-verification`, public)
- Vercel account (free Hobby tier works)

## 2. Neon PostgreSQL Setup

1. Create a new Neon project named `bitelevate-verification` (free tier) in a region close to your users (e.g., `ap-southeast-1` / Singapore for India).
2. Copy both connection strings from the Neon dashboard:
   - **Pooled connection string** (hostname contains `-pooler`): use for `DATABASE_URL`
   - **Direct connection string** (non-pooled hostname): use for `DIRECT_URL`
3. Ensure both end with `?sslmode=require`.

## 3. Environment Variables

Configure these in `.env` (local) and in **Vercel → Project Settings → Environment Variables** (never commit `.env`):

| Variable | Required | Description |
| --- | :---: | --- |
| `DATABASE_URL` | Yes | Neon pooled PostgreSQL URL (`?sslmode=require`) |
| `DIRECT_URL` | Yes | Neon direct PostgreSQL URL (`?sslmode=require`) for Prisma migrations |
| `SESSION_SECRET` | Yes | Random string, min 32 chars (`openssl rand -hex 32`) |
| `IP_HASH_SALT` | Yes | Random string, min 16 chars (`openssl rand -hex 24`) |
| `NEXT_PUBLIC_APP_URL` | Yes | Public URL of the app (e.g., `https://<your-app>.vercel.app`) |
| `SEED_ADMIN_EMAIL` | Seed only | Admin demo account email |
| `SEED_ADMIN_PASSWORD` | Seed only | Strong non-default password (min 12 chars in production) |
| `SEED_ISSUER_EMAIL` | Seed only | Issuer demo account email |
| `SEED_ISSUER_PASSWORD` | Seed only | Strong non-default password (min 12 chars in production) |

## 4. Database Migrations & Seed

In local development (creates the initial migration if not yet present):
```bash
npx prisma migrate dev --name init
npm run db:seed
```

In production / CI (applies committed migrations without prompting):
```bash
npx prisma migrate deploy
npm run db:seed
```

> `prisma/seed.ts` refuses to run when `NODE_ENV=production` unless `SEED_ADMIN_PASSWORD` and `SEED_ISSUER_PASSWORD` are set to strong non-default values (≥ 12 characters).

## 5. Vercel Deployment

1. Import the standalone public GitHub repository `cynbit-credential-verification` into Vercel.
2. Keep the Root Directory as `.` (the repository root is `bitelevate-verify`).
3. Framework Preset: **Next.js**.
4. Build Command: `npm run build` (runs `prisma generate && next build`).
5. Add all required Environment Variables listed in Section 3.
6. Deploy to Production.
7. After deployment, update `NEXT_PUBLIC_APP_URL` to match the final Vercel URL if needed, and redeploy so QR codes and canonical URLs point to the live domain.

## 6. Post-Deployment Verification Checklist

- [ ] Homepage (`/`) loads with HTTP 200 and no console errors.
- [ ] All 5 demo Certificate IDs return expected states on `/certificate/[certificateId]`:
  - `BE-2026-A7K9M2P4` → `VALID`
  - `BE-2026-C3N8Q5R1` → `VALID`
  - `BE-2025-X9V4T6W2` → `EXPIRED`
  - `BE-2026-R2D6F8H5` → `REVOKED`
  - `BE-2026-Z5M1J7L3` → `INTEGRITY_ERROR`
- [ ] QR code SVG endpoint (`/api/verify/BE-2026-A7K9M2P4/qr`) returns `200 image/svg+xml`.
- [ ] Admin login, dashboard counts, issuance, revocation, CSV dry-run/import, and audit logs work.
- [ ] `ISSUER` role receives `403` on admin-only routes (`/api/admin/audit-logs`, `/api/admin/import`, `/api/admin/certificates/[id]/revoke`).
- [ ] Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`) are present.

# Technical Report — BitElevate Credential Verification Platform

> **Disclaimer:** This project is an **independent technical assessment prototype** developed for the Cynbit Technologies Full Stack Developer Intern assessment. It is **not** officially affiliated with, authorized by, or connected to Cynbit Technologies' production infrastructure, and it uses **only fictional demonstration data**.

## A. Project Overview

BitElevate Verify is a full-stack digital credential verification portal and administrator issuance console. It allows employers, recruiters, and external verifiers to validate issued certificates instantaneously using a Certificate ID or QR code, backed by SHA-256 cryptographic integrity verification and an RBAC-protected admin console.

## B. Problem Discovered

During a review of Cynbit Technologies' public website (`cynbit.in`):
- The homepage promotes BitElevate's **"Verified Credential"** benefit.
- `/llms.txt` explicitly references `https://cynbit.in/verify`.
- Navigating to `/verify` returned **HTTP 404 — Node Not Found**.

## C. Proposed Improvement

Build a standalone, production-structured prototype implementing `/verify`, canonical shareable credential pages (`/certificate/[certificateId]`), QR SVG generation, tamper-evident SHA-256 verification, non-destructive revocation, bulk CSV import, and server-enforced RBAC administration (`/admin/*`).

## D. Main Features

- **Public Verification Portal:** `/`, `/verify`, `/certificate/[certificateId]`, `/how-it-works`, `/privacy`, and custom `404` page.
- **Four Verification States + Tamper Detection:** `VALID`, `EXPIRED`, `REVOKED`, `INTEGRITY_ERROR`, and `NOT_FOUND`.
- **Integrity Hashing:** Canonical JSON serialization over immutable fields (`certificateId`, `holderName`, `programTitle`, `issuerName`, `issueDate`, `expiresAt`), hashed with SHA-256 and verified using `crypto.timingSafeEqual`.
- **QR Code Generation:** On-demand SVG QR codes pointing to canonical verification URLs (`/api/verify/[certificateId]/qr`).
- **Admin Console:** Login/logout, live dashboard statistics, certificate search/filter/pagination, single issuance, non-destructive revocation with confirmation and reason, CSV bulk import (dry-run + transactional commit), audit logs, and read-only system settings.
- **Role-Based Access Control (RBAC):** Server-enforced `ADMIN` and `ISSUER` roles.

## E. Architecture

- **Frontend:** Next.js 15 App Router, React 19, TypeScript (`strict` + `noUncheckedIndexedAccess`), Tailwind CSS, Lucide React, React Hook Form, Zod. Uses system font stacks so builds never depend on external Google Fonts network access.
- **Backend:** Next.js Route Handlers (11 API routes) + Server Components + shared service layer (`src/lib/services/certificates.ts`).
- **Database:** PostgreSQL via Prisma ORM `6.19.3` (configured with both pooled `DATABASE_URL` and direct `DIRECT_URL` for Neon serverless compatibility).
- **Auth & Security:** `bcryptjs` (cost 12), `jose` HS256 HTTP-only session cookies (8h TTL, `SameSite=Lax`, `Secure` in production), server-side RBAC, Zod input validation, sliding-window rate limiting, and HTTP security headers including Content-Security-Policy.

## F. Database Design

Defined in `prisma/schema.prisma`:
- **`User`**: `id`, `name`, `email` (unique), `passwordHash`, `role` (`ADMIN` | `ISSUER`), timestamps. Relations to issued `Certificate[]` and `AuditLog[]`.
- **`Certificate`**: `id`, `certificateId` (unique), `holderName`, `programTitle`, `issuerName`, `credentialType`, `description`, `issueDate`, `completionDate`, `expiresAt`, `status` (`VALID` | `REVOKED`), `revokedAt`, `revocationReason`, `internalNotes`, `integrityHash`, `issuedById` (FK → `User`). Indexes on `[status, issueDate]`, `[holderName]`, `[programTitle]`, `[expiresAt]`.
- **`VerificationLog`**: `id`, `certificateId` (FK → `Certificate`, cascade delete), `result`, `source` (`web` | `qr` | `api`), `ipHash` (salted SHA-256), `verifiedAt`. Indexes on `[certificateId, verifiedAt]`, `[verifiedAt]`.
- **`AuditLog`**: `id`, `action`, `entityType`, `entityId`, `certificateId` (nullable FK → `Certificate`, set null on delete), `actorId` (FK → `User`), `summary`, `metadata` (JSON), `createdAt`. Indexes on `[createdAt]`, `[actorId]`, `[certificateId]`.

## G. Security Implementation

- **Password hashing:** `bcryptjs` cost `12` with dummy hash verification on unknown email to mitigate timing side channels.
- **Sessions & Secrets:** Fail-fast checks in production for `SESSION_SECRET` (min 32 chars) and `IP_HASH_SALT` (min 16 chars). Seed script refuses default demo passwords when `NODE_ENV=production`.
- **Integrity & IDs:** CSPRNG (`crypto.randomBytes(8)`) onto a 32-character alphabet (zero modulo bias); SHA-256 canonical digest compared with `crypto.timingSafeEqual`.
- **Transactional Consistency:** `revokeCertificate()` checks existence and status inside `prisma.$transaction`; `bulkImportCertificates()` runs atomically with `{ maxWait: 10_000, timeout: 30_000 }` for Neon latency.
- **Privacy:** Public verification uses a strict Prisma `select` allowlist (no `internalNotes`, emails, or password hashes); client IPs are stored only as salted SHA-256 hashes.
- **CSV & Headers:** 1 MB / 250-row CSV limits, Zod row validation, formula-prefix neutralization (`sanitizeCsvCell`), `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `poweredByHeader: false`.

## H. Testing Results

See [TESTING_REPORT.md](./TESTING_REPORT.md) for full details.
- **Unit tests (`npm test`):** `5/5` test files, `19/19` tests **passed**.
- **TypeScript (`npm run typecheck`):** **passed** (`0` errors).
- **Production build (`npm run build`):** See latest status in `TESTING_REPORT.md` / `PROJECT_STATUS.md`.
- **PostgreSQL integration & browser E2E:** Blocked until Neon PostgreSQL credentials are configured.

## I. Limitations

1. **In-memory rate limiter:** Process-local `Map` with expired-bucket pruning. For multi-instance / serverless production (Vercel), replace with a shared store such as Upstash Redis.
2. **Database not yet connected:** No Neon `.env` or running Docker PostgreSQL daemon is currently available in this environment, so initial migrations (`prisma migrate dev --name init`), seeding, and live DB/browser E2E tests are pending.
3. **No GitHub/Vercel CLI auth:** `gh`, `vercel`, and `neonctl` CLIs are not installed in this environment.

## J. Deployment

- **GitHub Repository:** https://github.com/Vansh7818/cynbit-credential-verification (public, `main` branch).
- **Live Vercel URL:** Pending Neon database setup and Vercel deployment.
- **Guide:** See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md).

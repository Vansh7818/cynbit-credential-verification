# Implementation Plan — BitElevate Credential Verification Platform

**Type:** Independent Technical Assessment Prototype for Cynbit Technologies (Full Stack Developer Intern)  
**Target Deadline:** December 28, 2026, 9:00 AM IST  
**Disclaimer:** This prototype is **not** officially integrated with Cynbit Technologies and issues **only fictional demonstration credentials**.

## Objectives

1. Solve the verified live issue discovered on `cynbit.in`: `/llms.txt` references `https://cynbit.in/verify`, which currently returns HTTP 404 (`Node Not Found.`).
2. Deliver a complete full-stack credential verification platform using Next.js App Router, TypeScript strict mode, Tailwind CSS, PostgreSQL, Prisma ORM, Zod, React Hook Form, and secure HTTP-only session authentication.
3. Demonstrate enterprise-grade UX, accessibility (avoiding every live audit issue: single `<main>`, bound labels, no nested interactive elements, proper mobile drawer/footer spacing), security controls, and automated tests.

## Phases

### Phase 1: Workspace Setup & Documentation
- Isolate project inside `bitelevate-verify/` without modifying the existing `whatsapp-crm-ai-assistant` repository.
- Configure Next.js App Router, TypeScript strict mode, Tailwind CSS design tokens, Vitest, Docker Compose for PostgreSQL, and security headers.
- Author `IMPLEMENTATION_PLAN.md`, `ARCHITECTURE.md`, `SECURITY.md`, and `PROJECT_STATUS.md`.

### Phase 2: Database Layer, Cryptography & Security Primitives
- Design Prisma schema: `User`, `Certificate`, `VerificationLog`, `AuditLog`, enums (`Role`, `CertificateStatus`).
- Add canonical SHA-256 integrity hashing and constant-time comparison (`crypto.timingSafeEqual`).
- Add cryptographically secure certificate ID generator (`crypto.randomBytes`).
- Add Zod validation schemas shared across forms, APIs, and CSV import.
- Add `bcryptjs` password hashing + `jose` HS256 HTTP-only session cookies with strict server-side RBAC (`ADMIN`, `ISSUER`).
- Add in-memory sliding-window rate limiter for verification and login endpoints.
- Write `prisma/seed.ts` with realistic **fictional** demo accounts and credentials (`VALID`, `REVOKED`, `EXPIRED`, and optional tampered integrity record for verification testing).

### Phase 3: Service Layer & Backend API Routes
- `src/lib/services/certificates.ts`: issuance (transactional), verification (status + expiry + SHA-256 integrity check + audit/verification log), revocation (preserving history), pagination/search/filters, dashboard aggregations, bulk CSV import.
- Public APIs: `GET /api/verify/[certificateId]`, `GET /api/verify/[certificateId]/qr`.
- Auth APIs: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
- Protected Admin APIs: `GET/POST /api/admin/certificates`, `GET/PATCH /api/admin/certificates/[id]`, `POST /api/admin/certificates/[id]/revoke`, `POST /api/admin/import`, `GET /api/admin/audit-logs`, `GET /api/admin/stats`.

### Phase 4: Public Verification Portal
- Design system UI components (`Button`, `Input`, `Label`, `Card`, `Badge`, `Alert`, `Skeleton`).
- Accessible `SiteHeader` (mobile drawer with focus escape & proper close control) and `SiteFooter` with clear prototype disclosure.
- Routes: `/`, `/verify`, `/certificate/[certificateId]`, `/how-it-works`, `/privacy`, and custom `not-found.tsx`.

### Phase 5: Secure Administrator Console
- Routes: `/admin/login`, `/admin/dashboard`, `/admin/certificates`, `/admin/certificates/new`, `/admin/certificates/[id]`, `/admin/import`, `/admin/audit-logs`, `/admin/settings`.
- Protected server-side layout redirecting unauthenticated users to `/admin/login`.
- Role-aware UI + strict server-side authorization enforcement (`ISSUER` cannot revoke, bulk import, view audit logs, or access restricted settings).

### Phase 6: Testing, Verification & Documentation
- Unit tests (`tests/integrity.test.ts`, `tests/validation.test.ts`, `tests/csv.test.ts`, `tests/rate-limit.test.ts`).
- Type-check (`npm run typecheck`), Prisma generate, Vitest (`npm test`), and Next.js production build (`npm run build`).
- Author thorough `README.md` with setup instructions, deployment guide (Vercel + Neon), demo credentials disclaimer, and architecture overview.

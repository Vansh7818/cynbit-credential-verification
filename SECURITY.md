# Security Architecture & Threat Controls

## Scope & Disclosure

This application is an **independent assessment prototype** using fictional demonstration data. It does not connect to Cynbit Technologies' production infrastructure or store real student personal information.

## Implemented Controls

### 1. Authentication & Session Security
- Passwords hashed with `bcryptjs` (cost factor `12`).
- Sessions signed with `jose` (`HS256`) using `SESSION_SECRET` (minimum 32 characters enforced in production).
- Cookies configured with `HttpOnly`, `SameSite=Lax`, `Path=/`, explicit `Max-Age` / expiration (8 hours), and `Secure` in production (`NODE_ENV === "production"`).
- Server-side validation on **every** protected Server Component and API route handler (`requireSession` / `requireRole`).
- Constant-time hash verification and generic invalid-credentials messaging to prevent user enumeration.

### 2. Authorization (RBAC)
Enforced strictly on the server:

| Capability | `ISSUER` | `ADMIN` |
| --- | :---: | :---: |
| View Dashboard & Certificates | Yes | Yes |
| Issue New Certificate | Yes | Yes |
| Revoke Certificate | No (`403`) | Yes |
| Bulk CSV Import | No (`403`) | Yes |
| View Audit Logs | No (`403`) | Yes |
| Access Restricted Settings | No (`403`) | Yes |

### 3. Input Validation & Injection Protection
- All API bodies, query parameters, forms, and CSV rows validated with strict **Zod** schemas.
- Parameterized database queries exclusively through **Prisma ORM** (zero raw interpolated SQL).
- CSV import enforces file size limit, max row count (250 rows), and neutralizes spreadsheet formula prefixes (`=`, `+`, `-`, `@`) on exported values.
- Certificate IDs generated using `crypto.randomBytes` with unique database constraint.

### 4. Integrity & Tamper Detection
- Canonical SHA-256 hash stored at issuance over immutable fields: `certificateId`, `holderName`, `programTitle`, `issuerName`, `issueDate`, `expiresAt`.
- Verification recomputes the digest and compares buffers using `crypto.timingSafeEqual`.
- Any discrepancy immediately yields `INTEGRITY_ERROR` instead of falsely displaying `VALID`.

### 5. Public API Hardening & Privacy
- Strict Prisma `select` allowlists prevent leaking `internalNotes`, `issuedById`, emails, or password hashes on public routes.
- Client IPs stored in `VerificationLog` only as salted SHA-256 hashes (never raw PII IPs).
- Sliding-window rate limiting on `GET /api/verify/[certificateId]` and `POST /api/auth/login`.
- Security HTTP headers set in `next.config.ts`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.

## Production Deployment Recommendations

- Provision PostgreSQL over TLS (`?sslmode=require`) on Neon or Supabase.
- Replace the in-memory rate limiter with a distributed store (e.g., Upstash Redis) when running across multiple serverless instances.
- Set strong random `SESSION_SECRET` and `IP_HASH_SALT` values in Vercel environment variables.
- Rotate seed demo passwords immediately or disable demo seeding in production.

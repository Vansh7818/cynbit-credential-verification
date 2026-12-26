# Security Review — BitElevate Credential Verification Platform

**Audit Date:** 2026-12-26

## Controls Implemented & Verified

- **Authentication:** `bcryptjs` (cost `12`), dummy hash comparison on unknown email, generic `INVALID_CREDENTIALS` error.
- **Sessions:** `jose` `HS256` JWT in `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=28800` (8h), `Secure` in production.
- **Fail-Fast Production Secrets:**
  - `getSessionSecret()` throws in production if `SESSION_SECRET` is missing or `< 32` chars.
  - `getIpHashSalt()` throws in production if `IP_HASH_SALT` is missing or `< 16` chars (fixed: no longer falls back to `"bitelevate-dev-ip-salt"` in production).
  - `prisma/seed.ts` refuses to run in production if `SEED_ADMIN_PASSWORD` or `SEED_ISSUER_PASSWORD` are unset, `< 12` chars, or equal to the example defaults.
- **Authorization (RBAC):** Server-side checks on every protected Server Component and API route (`ADMIN`-only for revocation, CSV import, audit logs, and settings).
- **Cryptography & IDs:** Canonical JSON + SHA-256 + `crypto.timingSafeEqual`; CSPRNG IDs mapped over a 32-char alphabet (zero modulo bias).
- **Transactional Integrity:** Atomic existence + status checks inside `prisma.$transaction` for `revokeCertificate()`; `{ maxWait: 10_000, timeout: 30_000 }` on `bulkImportCertificates()`.
- **Data Minimization:** Strict Prisma `select` allowlist on public routes; client IPs stored only as salted SHA-256 hashes.
- **Headers & CSP:** `poweredByHeader: false`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Content-Security-Policy` (`frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `img-src 'self' data: blob:`).
- **CSV & API Hardening:** 1 MB / 250-row CSV cap, Zod validation, formula-prefix neutralization (`sanitizeCsvCell`), `SyntaxError` mapped to `400 INVALID_JSON`, safe pagination parsing, `Cache-Control: no-store` on admin API responses.
- **Secret Exclusion:** `.gitignore` excludes `.env`, `.env.local`, `.env*.local`, `.vercel`, `*.pem`, `*.key`.

## Fixes Completed During This Audit

| Issue | Severity | Resolution |
| --- | --- | --- |
| `IP_HASH_SALT` silently fell back to dev salt in production | Medium | Added `getIpHashSalt()` in `src/lib/env.ts` with production fail-fast. |
| Default seed passwords could be run accidentally in production | Medium | Added production guard in `prisma/seed.ts`. |
| Missing `Content-Security-Policy` header | Low | Added CSP header in `next.config.ts`. |
| Non-atomic check-then-update in `revokeCertificate()` | Low | Moved checks inside `prisma.$transaction`. |
| Missing rate limit on `/api/verify/[certificateId]/qr` | Low | Added sliding-window rate limit (`120 req/min`). |
| Unbounded in-memory rate-limit `Map` | Low | Added expired-bucket pruning at `1000` entries. |
| Malformed JSON returned `500` instead of `400` | Low | Mapped `SyntaxError` to `400 INVALID_JSON`. |
| `NaN` from invalid pagination params | Low | Added `Number.parseInt` + `Number.isFinite` clamping. |
| Missing `Cache-Control: no-store` on certificate detail admin API | Low | Added `Cache-Control: no-store`. |

## Remaining Limitations

1. **In-memory rate limiter (`Medium` for multi-instance production):** Process-local `Map` does not share state across Vercel serverless instances. Replace with Upstash Redis for globally enforced rate limiting.
2. **CSP script directive (`Low`):** Uses `'unsafe-inline' 'unsafe-eval'` for compatibility with Next.js App Router runtime; nonce-based CSP can be added for stricter production hardening.
3. **HSTS header (`Info`):** Should be enabled at the edge/host (Vercel enables HTTPS & HSTS automatically on production domains).
4. **Prisma 7 deprecation warning (`Info`):** `package.json#prisma` is deprecated in Prisma 7; migrate to `prisma.config.ts` when upgrading from Prisma `6.19.3`.

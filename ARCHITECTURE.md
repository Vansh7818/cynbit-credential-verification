# Architecture — BitElevate Credential Verification Platform

## System Overview

BitElevate Verify is a full-stack Next.js App Router application backed by PostgreSQL and Prisma ORM. It separates public verification from authenticated certificate administration while sharing a strict validation, cryptography, and service layer.

```mermaid
flowchart TB
    subgraph Client["Browser / External Verifier"]
        PUB["Public Portal (/, /verify, /certificate/[id])"]
        ADM["Admin Console (/admin/*)"]
    end

    subgraph Server["Next.js App Router Server"]
        SC["Server Components & Layouts"]
        RH["Route Handlers (/api/*)"]
        AUTH["Session & RBAC Guard (jose + bcryptjs)"]
        SVC["Domain Services (certificates.ts, audit.ts)"]
        CRYPTO["SHA-256 Integrity & CSPRNG IDs"]
        ZOD["Zod Validation Schemas"]
    end

    subgraph Data["PostgreSQL (Prisma ORM)"]
        DB[("User · Certificate · VerificationLog · AuditLog")]
    end

    PUB --> SC
    PUB --> RH
    ADM --> SC
    ADM --> RH
    SC --> AUTH
    RH --> AUTH
    RH --> ZOD
    RH --> SVC
    SC --> SVC
    SVC --> CRYPTO
    SVC --> DB
```

## Directory Structure

```text
bitelevate-verify/
├── prisma/
│   ├── schema.prisma           # PostgreSQL models, enums, relations, indexes
│   └── seed.ts                 # Fictional demo users and credentials
├── src/
│   ├── app/
│   │   ├── (public)/           # Public layout with header/footer/disclosure
│   │   │   ├── page.tsx        # Landing page with live Certificate ID lookup
│   │   │   ├── verify/page.tsx # Primary verification experience
│   │   │   ├── certificate/[certificateId]/page.tsx
│   │   │   ├── how-it-works/page.tsx
│   │   │   └── privacy/page.tsx
│   │   ├── admin/
│   │   │   ├── login/page.tsx  # Unauthenticated login route
│   │   │   └── (protected)/    # Server-verified auth layout + sidebar
│   │   │       ├── dashboard/page.tsx
│   │   │       ├── certificates/page.tsx
│   │   │       ├── certificates/new/page.tsx
│   │   │       ├── certificates/[id]/page.tsx
│   │   │       ├── import/page.tsx
│   │   │       ├── audit-logs/page.tsx
│   │   │       └── settings/page.tsx
│   │   ├── api/
│   │   │   ├── verify/[certificateId]/route.ts
│   │   │   ├── verify/[certificateId]/qr/route.ts
│   │   │   ├── auth/{login,logout,me}/route.ts
│   │   │   └── admin/{stats,certificates,import,audit-logs}/...
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── ui/                 # Reusable design system primitives
│   │   ├── layout/             # Header, mobile drawer, footer, disclosure
│   │   ├── verify/             # Verification form, status cards, QR panel
│   │   └── admin/              # Sidebar, stats, forms, table, revoke modal
│   └── lib/
│       ├── prisma.ts           # Prisma client singleton
│       ├── env.ts              # Safe environment variable access
│       ├── crypto.ts           # Canonical SHA-256 hashing & timingSafeEqual
│       ├── auth.ts             # Session signing/verification, cookies, RBAC
│       ├── rate-limit.ts       # Sliding window rate limiter
│       ├── validation.ts       # Shared Zod schemas
│       ├── csv.ts              # Safe CSV parsing & formula neutralization
│       ├── errors.ts           # Typed API errors & safe response helper
│       ├── utils.ts            # Classname helper, date formatting
│       └── services/
│           ├── certificates.ts # Core certificate business logic
│           └── audit.ts        # Audit log helpers
└── tests/                      # Vitest unit & logic tests
```

## Key Architectural Decisions

1. **Public vs. Admin Isolation:** Public verification endpoints select only explicitly public columns (`select` allowlist) so internal notes, creator emails, and audit metadata are never leaked.
2. **Deterministic Integrity Verification:** Immutable certificate fields are serialized in canonical alphabetical key order with normalized ISO-8601 UTC dates and hashed with SHA-256. Verification recomputes the hash and compares using `crypto.timingSafeEqual`.
3. **Computed Validity Precedence:**
   1. Record missing → `NOT_FOUND`
   2. Canonical SHA-256 mismatch → `INTEGRITY_ERROR`
   3. Status is `REVOKED` → `REVOKED`
   4. `expiresAt` is in the past → `EXPIRED`
   5. Otherwise → `VALID`
4. **Transactional Issuance & Revocation:** Issuance inserts `Certificate` and `AuditLog` atomically inside `prisma.$transaction`. Revocation never deletes records—it updates status, timestamp, and public-safe reason alongside an `AuditLog`.
5. **Accessible-by-Default Shell:** Exactly one `<main>` landmark per route, skip-to-content link, bound `<label htmlFor>`, inline Zod error messages, keyboard-accessible mobile drawer (`Escape` + visible close button), and decorative icons marked `aria-hidden="true"`.

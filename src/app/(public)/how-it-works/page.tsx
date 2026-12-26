import type { Metadata } from "next";
import Link from "next/link";
import { Fingerprint, QrCode, ShieldCheck, Ban, Database } from "lucide-react";
import { Card } from "@/components/ui/Display";

export const metadata: Metadata = {
  title: "How Verification Works",
  description:
    "Technical walkthrough of BitElevate credential issuance, canonical SHA-256 hashing, QR codes, and non-destructive revocation.",
};

const SECTIONS = [
  {
    icon: Database,
    title: "1. Transactional Credential Issuance",
    body: "When an authorized ADMIN or ISSUER creates a credential, the server validates all inputs with Zod, generates a cryptographically random Certificate ID (using Node.js crypto.randomBytes), computes the SHA-256 hash, and writes both the Certificate record and an immutable AuditLog entry inside a single PostgreSQL transaction.",
  },
  {
    icon: Fingerprint,
    title: "2. Canonical SHA-256 Integrity Hashing",
    body: "Before hashing, immutable fields (certificateId, holderName, programTitle, issuerName, issueDate, expiresAt) are normalized and serialized in strict alphabetical key order. On every verification request, the server recomputes the digest and compares buffers using crypto.timingSafeEqual to prevent tampering and timing side-channels.",
  },
  {
    icon: QrCode,
    title: "3. Shareable URLs & Dynamic QR Codes",
    body: "Each certificate exposes a permanent route at /certificate/[certificateId] alongside a server-rendered SVG QR code endpoint at /api/verify/[certificateId]/qr. Scanning the QR code lands directly on the live verification record.",
  },
  {
    icon: Ban,
    title: "4. Non-Destructive Revocation & Expiry",
    body: "Revoked certificates are never deleted. Administrators submit a mandatory public-safe revocation reason, preserving the full audit history. Expiration is evaluated dynamically on the server at verification time against UTC timestamps.",
  },
  {
    icon: ShieldCheck,
    title: "5. Verification Precedence Rules",
    body: "The verification engine evaluates states strictly in this order: (1) NOT_FOUND if no record matches, (2) INTEGRITY_ERROR if the SHA-256 hash mismatches, (3) REVOKED if administratively revoked, (4) EXPIRED if past expiration date, and (5) VALID otherwise.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 mb-2">
        Verification Architecture
      </p>
      <h1 className="text-3xl font-bold tracking-tight text-navy-900 mb-4">
        How Verification Works
      </h1>
      <p className="text-base text-slate-600 leading-relaxed mb-10 max-w-2xl">
        Every verification request queries PostgreSQL through the server-side
        verification engine and validates cryptographic integrity before returning
        a status.
      </p>

      <div className="space-y-5">
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.title} className="p-6 flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-navy-900 mb-1.5">
                  {s.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{s.body}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/verify"
          className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors"
        >
          Try Live Verification
        </Link>
        <Link
          href="/admin/login"
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-navy-800 hover:bg-slate-50 transition-colors"
        >
          Open Admin Console
        </Link>
      </div>
    </div>
  );
}

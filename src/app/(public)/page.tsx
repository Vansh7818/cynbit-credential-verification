import Link from "next/link";
import {
  ShieldCheck,
  QrCode,
  FileCheck2,
  Lock,
  ArrowRight,
  Fingerprint,
  Ban,
} from "lucide-react";
import { VerifyLookupForm } from "@/components/verify/VerifyLookupForm";
import { Card } from "@/components/ui/Display";

const STEPS = [
  {
    number: "01",
    title: "Authorized Issuance",
    body: "Administrators or issuers record credential details and generate a cryptographically random Certificate ID.",
    icon: FileCheck2,
  },
  {
    number: "02",
    title: "SHA-256 Integrity Hash",
    body: "Immutable fields are canonically serialized and hashed with SHA-256 inside a transactional database write.",
    icon: Fingerprint,
  },
  {
    number: "03",
    title: "Instant Third-Party Verification",
    body: "Recruiters enter the ID or scan the embedded QR code to confirm live validity, expiry, and hash integrity.",
    icon: QrCode,
  },
];

const FAQS = [
  {
    q: "Is this an official Cynbit Technologies production portal?",
    a: "No. This is an independent technical assessment prototype demonstrating how BitElevate could implement its /verify route. All records are fictional demonstration entries.",
  },
  {
    q: "What happens if a certificate is tampered with in the database?",
    a: "Every verification recomputes the canonical SHA-256 hash over immutable fields and compares it in constant time. Any discrepancy immediately surfaces an Integrity Error.",
  },
  {
    q: "Are revoked certificates deleted?",
    a: "No. Revoked records preserve full issuance and audit history while displaying a clear Revoked status and public-safe revocation reason.",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 lg:py-20">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 mb-5">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              BitElevate Digital Credential Verification
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-navy-900 leading-tight mb-5">
              Verify credentials in seconds with tamper-evident trust.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8">
              An enterprise-grade verification portal and issuer console built to
              validate certificates using live PostgreSQL records, QR codes,
              expiration rules, and canonical SHA-256 integrity verification.
            </p>
          </div>

          <Card className="p-5 sm:p-6 max-w-3xl border-slate-200">
            <VerifyLookupForm compact />
          </Card>

          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <Link
              href="/verify"
              className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-800"
            >
              Open Full Verification Portal
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-1.5 font-medium text-navy-700 hover:text-navy-900"
            >
              Read Verification Architecture
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 mb-2">
            How It Works
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-900">
            End-to-end cryptographic verification lifecycle
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <Card key={step.number} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-400">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-navy-900 mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.body}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Capabilities */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 mb-2">
                Why Verification Matters
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 mb-4">
                Built for recruiters, institutions, and program administrators.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Static PDF certificates are trivial to forge and impossible to
                revoke. BitElevate Verify turns every issued credential into a
                permanent, auditable, shareable verification record.
              </p>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-navy-800 transition-colors"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                Explore Admin Issuer Console
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 p-5">
                <Fingerprint className="h-5 w-5 text-brand-600 mb-3" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-navy-900 mb-1">
                  Tamper Detection
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Canonical SHA-256 hashing with constant-time comparison detects altered fields immediately.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 p-5">
                <Ban className="h-5 w-5 text-brand-600 mb-3" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-navy-900 mb-1">
                  Non-Destructive Revocation
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Revoked certificates preserve audit logs and display a public revocation notice.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 p-5">
                <QrCode className="h-5 w-5 text-brand-600 mb-3" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-navy-900 mb-1">
                  Direct QR Links
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Server-generated SVG QR codes link straight to each shareable certificate URL.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 p-5">
                <ShieldCheck className="h-5 w-5 text-brand-600 mb-3" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-navy-900 mb-1">
                  Server-Side RBAC
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Role-based ADMIN and ISSUER permissions enforced on every protected API endpoint.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 mb-2">
            Frequently Asked Questions
          </p>
          <h2 className="text-2xl font-bold text-navy-900 mb-6">
            About this verification prototype
          </h2>
          <div className="space-y-4">
            {FAQS.map((item) => (
              <Card key={item.q} className="p-5">
                <h3 className="text-sm font-semibold text-navy-900 mb-1.5">
                  {item.q}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

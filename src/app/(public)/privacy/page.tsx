import type { Metadata } from "next";
import { Card } from "@/components/ui/Display";

export const metadata: Metadata = {
  title: "Privacy & Demo Data Policy",
  description:
    "Explains what information is publicly displayed during credential verification and how fictional demo data is handled.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 mb-2">
        Governance &amp; Privacy
      </p>
      <h1 className="text-3xl font-bold tracking-tight text-navy-900 mb-4">
        Privacy &amp; Demo Data Policy
      </h1>
      <p className="text-sm text-slate-600 mb-8">
        Last updated: December 26, 2026
      </p>

      <div className="space-y-6">
        <Card className="p-6 space-y-2">
          <h2 className="text-base font-semibold text-navy-900">
            1. Independent Prototype Notice
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            This platform is an independent Full Stack Developer Intern technical
            assessment prototype. It is not officially affiliated with, endorsed by,
            or connected to Cynbit Technologies&apos; private systems.
          </p>
        </Card>

        <Card className="p-6 space-y-2">
          <h2 className="text-base font-semibold text-navy-900">
            2. Fictional Demonstration Data Only
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            All pre-seeded recipients and certificate IDs represent fictional demo
            entries created solely to demonstrate credential issuance, verification,
            expiration, revocation, and SHA-256 tamper detection. No real student
            personal information is stored or displayed.
          </p>
        </Card>

        <Card className="p-6 space-y-2">
          <h2 className="text-base font-semibold text-navy-900">
            3. Public Verification Field Allowlist
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Public verification endpoints return only strictly necessary fields:
            Certificate ID, holder name, program title, credential type, issuer
            name, issue/completion/expiration dates, public revocation notice (if
            revoked), SHA-256 digest, and verification timestamp. Internal notes,
            administrator emails, and account credentials are never returned publicly.
          </p>
        </Card>

        <Card className="p-6 space-y-2">
          <h2 className="text-base font-semibold text-navy-900">
            4. Verification Logs &amp; IP Hashing
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Verification checks record the result state, source channel (web/qr/api),
            timestamp, and a salted one-way SHA-256 hash of the client IP address for
            rate-limiting and abuse monitoring. Raw IP addresses are not persisted.
          </p>
        </Card>
      </div>
    </div>
  );
}

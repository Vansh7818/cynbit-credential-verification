import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white mt-auto">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 text-navy-900 font-bold mb-3">
              <ShieldCheck className="h-5 w-5 text-brand-600" aria-hidden="true" />
              <span>BitElevate Verify</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xs">
              Independent technical assessment prototype demonstrating verifiable,
              tamper-evident digital credentials with PostgreSQL and SHA-256 integrity checks.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-navy-800 mb-3">
              Platform
            </h2>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/verify" className="hover:text-brand-600">
                  Verify a Credential
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-brand-600">
                  How Verification Works
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-brand-600">
                  Issuer Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-navy-800 mb-3">
              Governance
            </h2>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/privacy" className="hover:text-brand-600">
                  Privacy & Demo Data Policy
                </Link>
              </li>
              <li>
                <p className="text-xs text-slate-500 leading-relaxed pt-1">
                  All records shown in this prototype are fictional demonstration entries.
                  Do not treat them as official Cynbit Technologies credentials.
                </p>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>Independent Assessment Prototype — BitElevate Credential Verification Platform</p>
          <p>Built with Next.js, TypeScript, Tailwind CSS, Prisma &amp; PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}

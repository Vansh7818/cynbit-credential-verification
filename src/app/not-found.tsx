import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center shadow-card">
        <div className="w-12 h-12 rounded-full bg-slate-100 text-navy-700 flex items-center justify-center mx-auto mb-5">
          <ShieldAlert className="w-6 h-6" aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold tracking-wider uppercase text-slate-500 mb-2">
          Error 404
        </p>
        <h1 className="text-2xl font-bold text-navy-900 mb-3">
          Page not found
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed mb-6">
          The page or credential URL you requested does not exist. You can verify
          a certificate directly from our verification portal.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/verify"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors"
          >
            Verify a Credential
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-navy-800 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}

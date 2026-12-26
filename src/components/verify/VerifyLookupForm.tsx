"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Loader2,
  CheckCircle2,
  Ban,
  Clock,
  ShieldAlert,
  SearchX,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Label, FieldError } from "@/components/ui/FormControls";
import { StatusBadge, Card } from "@/components/ui/Display";
import { certificateIdSchema } from "@/lib/validation";
import { formatDate, formatDateTime, truncateHash } from "@/lib/utils";
import type { PublicCertificateView, VerificationState } from "@/lib/services/certificates";

interface LookupResponse {
  found: boolean;
  state: VerificationState;
  certificate: PublicCertificateView | null;
  message?: string;
}

const DEMO_SAMPLE_IDS = [
  { id: "BE-2026-A7K9M2P4", label: "Valid" },
  { id: "BE-2026-R2D6F8H5", label: "Revoked" },
  { id: "BE-2025-X9V4T6W2", label: "Expired" },
  { id: "BE-2026-Z5M1J7L3", label: "Integrity Error" },
];

export function VerifyLookupForm({
  compact = false,
  initialId = "",
}: {
  compact?: boolean;
  initialId?: string;
}) {
  const router = useRouter();
  const [certificateId, setCertificateId] = useState(initialId);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LookupResponse | null>(null);

  async function runVerification(rawId: string) {
    setFieldError(null);
    setApiError(null);

    const parsed = certificateIdSchema.safeParse(rawId);
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message || "Enter a valid Certificate ID.");
      setResult(null);
      return;
    }

    if (compact) {
      router.push(`/verify?id=${encodeURIComponent(parsed.data)}`);
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch(
        `/api/verify/${encodeURIComponent(parsed.data)}?source=web`,
        { cache: "no-store" }
      );
      const data = await response.json();

      if (response.status === 404 && data?.state === "NOT_FOUND") {
        setResult({
          found: false,
          state: "NOT_FOUND",
          certificate: null,
          message: data?.message || "No credential matched this Certificate ID.",
        });
        return;
      }

      if (!response.ok) {
        setApiError(
          data?.error?.message || "Unable to verify this certificate right now."
        );
        return;
      }

      setResult(data as LookupResponse);
    } catch {
      setApiError(
        "A network error occurred while contacting the verification service. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runVerification(certificateId);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <Label htmlFor={compact ? "hero-cert-id" : "verify-cert-id"}>
            Certificate ID
          </Label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <Input
                id={compact ? "hero-cert-id" : "verify-cert-id"}
                name="certificateId"
                type="text"
                value={certificateId}
                onChange={(e) => {
                  setCertificateId(e.target.value.toUpperCase());
                  if (fieldError) setFieldError(null);
                }}
                placeholder="e.g. BE-2026-A7K9M2P4"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={Boolean(fieldError)}
                aria-describedby={fieldError ? "cert-id-error" : "cert-id-hint"}
                className="pl-10 font-mono uppercase tracking-wide"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="sm:w-auto w-full shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Verifying…
                </>
              ) : (
                "Verify Credential"
              )}
            </Button>
          </div>
          <FieldError id="cert-id-error" message={fieldError || undefined} />
          <p id="cert-id-hint" className="mt-2 text-xs text-slate-500">
            Format: letters, numbers, and hyphens. Verification queries the live PostgreSQL ledger and recomputes the SHA-256 hash.
          </p>
        </div>

        <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Try demo IDs:</span>
          {DEMO_SAMPLE_IDS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                setCertificateId(sample.id);
                void runVerification(sample.id);
              }}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-navy-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 transition-colors"
            >
              {sample.id} <span className="font-sans text-slate-500">({sample.label})</span>
            </button>
          ))}
        </div>
      </form>

      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p>{apiError}</p>
        </div>
      )}

      {!compact && loading && (
        <Card className="p-6">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <Loader2 className="h-5 w-5 animate-spin text-brand-600" aria-hidden="true" />
            Checking database record and validating canonical SHA-256 integrity hash…
          </div>
        </Card>
      )}

      {!compact && result && !result.found && (
        <Card className="p-6 border-slate-300">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
              <SearchX className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-2">
                <h2 className="text-lg font-semibold text-navy-900">
                  Credential not found
                </h2>
                <StatusBadge state="NOT_FOUND" />
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {result.message ||
                  "No record matched the Certificate ID you entered. Double-check for typos or hyphens and try again."}
              </p>
            </div>
          </div>
        </Card>
      )}

      {!compact && result && result.found && result.certificate && (
        <VerificationResultCard certificate={result.certificate} />
      )}
    </div>
  );
}

function VerificationResultCard({
  certificate,
}: {
  certificate: PublicCertificateView;
}) {
  const state = certificate.verificationState;

  const summaryByState: Record<
    Exclude<VerificationState, "NOT_FOUND">,
    { title: string; body: string; border: string; icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>; iconBg: string }
  > = {
    VALID: {
      title: "Authentic Credential Verified",
      body: "This certificate exists in the database, is not revoked or expired, and passed canonical SHA-256 integrity verification.",
      border: "border-emerald-200",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-700",
    },
    REVOKED: {
      title: "Credential Has Been Revoked",
      body: "This certificate was previously issued but has been formally revoked by an administrator. It should not be accepted as active.",
      border: "border-red-200",
      icon: Ban,
      iconBg: "bg-red-50 text-red-700",
    },
    EXPIRED: {
      title: "Credential Has Expired",
      body: "This certificate passed integrity checks and was not revoked, but its validity period has ended.",
      border: "border-amber-200",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-700",
    },
    INTEGRITY_ERROR: {
      title: "Integrity Verification Failed",
      body: "Warning: the stored certificate fields do not match the original SHA-256 integrity hash. Do not trust this record until audited.",
      border: "border-rose-300",
      icon: ShieldAlert,
      iconBg: "bg-rose-50 text-rose-700",
    },
  };

  const info =
    summaryByState[state === "NOT_FOUND" ? "INTEGRITY_ERROR" : state];
  const Icon = info.icon;

  return (
    <Card className={`overflow-hidden ${info.border}`}>
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${info.iconBg}`}>
            <Icon className="h-5 w-5" aria-hidden={true} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
              <h2 className="text-lg font-bold text-navy-900">{info.title}</h2>
              <StatusBadge state={state} />
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              {info.body}
            </p>
          </div>
        </div>
        <Link
          href={`/certificate/${encodeURIComponent(certificate.certificateId)}`}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-800 hover:bg-slate-50 shrink-0"
        >
          View Shareable Certificate
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {state === "REVOKED" && certificate.revocationReason && (
        <div className="px-6 py-3.5 bg-red-50/70 border-b border-red-100 text-xs text-red-900">
          <span className="font-semibold">Public revocation notice:</span>{" "}
          {certificate.revocationReason}{" "}
          {certificate.revokedAt ? `(${formatDateTime(certificate.revokedAt)})` : ""}
        </div>
      )}

      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 p-6 text-sm">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Holder Name
          </dt>
          <dd className="mt-1 font-semibold text-navy-900">
            {certificate.holderName}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Certificate ID
          </dt>
          <dd className="mt-1 font-mono font-medium text-navy-900">
            {certificate.certificateId}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Program / Track
          </dt>
          <dd className="mt-1 font-medium text-navy-900">
            {certificate.programTitle}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Issuer
          </dt>
          <dd className="mt-1 text-navy-800">{certificate.issuerName}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Issue Date
          </dt>
          <dd className="mt-1 text-navy-800">{formatDate(certificate.issueDate)}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Expiration Date
          </dt>
          <dd className="mt-1 text-navy-800">
            {certificate.expiresAt ? formatDate(certificate.expiresAt) : "Does not expire"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            SHA-256 Digest
          </dt>
          <dd
            className="mt-1 font-mono text-xs text-navy-700"
            title={certificate.integrityHash}
          >
            {truncateHash(certificate.integrityHash, 14, 10)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Integrity Check
          </dt>
          <dd className="mt-1 text-xs font-semibold text-navy-800">
            {certificate.integrityValid ? "Matched stored SHA-256" : "Mismatch detected"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Checked At
          </dt>
          <dd className="mt-1 text-xs text-slate-600">
            {formatDateTime(certificate.verifiedAt)}
          </dd>
        </div>
      </dl>
    </Card>
  );
}

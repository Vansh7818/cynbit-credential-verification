import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck, ArrowLeft, CheckCircle2, ShieldAlert } from "lucide-react";
import { verifyCertificateById } from "@/lib/services/certificates";
import { certificateIdSchema } from "@/lib/validation";
import { getAppUrl } from "@/lib/env";
import { formatDate, formatDateTime } from "@/lib/utils";
import { StatusBadge, Card } from "@/components/ui/Display";
import { CertificateActions } from "@/components/verify/CertificateActions";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ certificateId: string }>;
}): Promise<Metadata> {
  const { certificateId } = await params;
  const parsed = certificateIdSchema.safeParse(certificateId);
  if (!parsed.success) {
    return { title: "Credential Not Found" };
  }

  const result = await verifyCertificateById(parsed.data, { logEvent: false });
  if (!result.found || !result.certificate) {
    return { title: "Credential Not Found" };
  }

  return {
    title: `${result.certificate.certificateId} — ${result.certificate.holderName}`,
    description: `Verification status: ${result.state}. ${result.certificate.programTitle} issued by ${result.certificate.issuerName}.`,
  };
}

export default async function CertificateDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ certificateId: string }>;
  searchParams: Promise<{ source?: string }>;
}) {
  const { certificateId } = await params;
  const sp = await searchParams;
  const parsed = certificateIdSchema.safeParse(certificateId);
  if (!parsed.success) {
    notFound();
  }

  const source = sp.source === "qr" ? "qr" : "web";
  const result = await verifyCertificateById(parsed.data, {
    source,
    logEvent: true,
  });

  if (!result.found || !result.certificate) {
    notFound();
  }

  const cert = result.certificate;
  const shareUrl = `${getAppUrl()}/certificate/${encodeURIComponent(cert.certificateId)}`;
  const qrUrl = `/api/verify/${encodeURIComponent(cert.certificateId)}/qr`;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-14">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/verify"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-700 hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Verification Portal
        </Link>
        <CertificateActions shareUrl={shareUrl} />
      </div>

      <Card className="print-card overflow-hidden border-slate-300">
        {/* Top banner */}
        <div className="bg-navy-900 text-white px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
              <ShieldCheck className="h-5 w-5 text-brand-200" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                Digital Credential Record
              </p>
              <p className="font-mono text-sm font-semibold">{cert.certificateId}</p>
            </div>
          </div>
          <StatusBadge state={cert.verificationState} />
        </div>

        {/* Revocation / integrity notice */}
        {cert.verificationState === "REVOKED" && (
          <div className="bg-red-50 border-b border-red-200 px-6 sm:px-8 py-4 text-sm text-red-900">
            <p className="font-semibold mb-0.5">This credential has been revoked.</p>
            <p className="text-xs text-red-800">
              Reason: {cert.revocationReason || "Revoked by issuing administrator."}{" "}
              {cert.revokedAt ? `— Revoked on ${formatDateTime(cert.revokedAt)}` : ""}
            </p>
          </div>
        )}

        {cert.verificationState === "INTEGRITY_ERROR" && (
          <div className="bg-rose-50 border-b border-rose-200 px-6 sm:px-8 py-4 text-sm text-rose-900 flex items-start gap-2.5">
            <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Integrity check failed.</p>
              <p className="text-xs text-rose-800">
                The recomputed SHA-256 digest does not match the stored integrity hash for this record.
              </p>
            </div>
          </div>
        )}

        {/* Main certificate body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Awarded To
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">
                {cert.holderName}
              </h1>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Program / Course
              </p>
              <p className="text-lg font-semibold text-navy-800">
                {cert.programTitle}
              </p>
              <p className="text-xs font-medium text-brand-700 mt-1">
                {cert.credentialType}
              </p>
            </div>

            {cert.description && (
              <p className="text-sm text-slate-600 leading-relaxed">
                {cert.description}
              </p>
            )}

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 text-sm">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Issuing Authority
                </dt>
                <dd className="mt-1 font-medium text-navy-900">{cert.issuerName}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Issue Date
                </dt>
                <dd className="mt-1 text-navy-800">{formatDate(cert.issueDate)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Expiration Date
                </dt>
                <dd className="mt-1 text-navy-800">
                  {cert.expiresAt ? formatDate(cert.expiresAt) : "No expiration"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Verified At
                </dt>
                <dd className="mt-1 text-xs text-slate-700">
                  {formatDateTime(cert.verifiedAt)}
                </dd>
              </div>
            </dl>
          </div>

          {/* QR Panel */}
          <div className="flex flex-col items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-5 text-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-navy-800 mb-3">
                Scan to Verify
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrUrl}
                alt={`QR code linking to verification record ${cert.certificateId}`}
                width={180}
                height={180}
                className="mx-auto rounded-lg border border-slate-200 bg-white p-2"
              />
            </div>

            <div className="mt-4 w-full text-left border-t border-slate-200 pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                {cert.integrityValid ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                )}
                SHA-256 Digest
              </p>
              <p className="font-mono text-[10px] break-all text-slate-600 leading-relaxed">
                {cert.integrityHash}
              </p>
            </div>
          </div>
        </div>

        {/* Prototype disclosure footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 sm:px-8 py-4 text-xs text-slate-500 leading-relaxed">
          <span className="font-semibold text-navy-800">Prototype Disclosure:</span>{" "}
          This certificate is a fictional demonstration record rendered by an independent
          assessment prototype. It is not an official credential issued by Cynbit Technologies.
        </div>
      </Card>
    </div>
  );
}

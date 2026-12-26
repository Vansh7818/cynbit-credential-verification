import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { evaluateVerificationState } from "@/lib/services/certificates";
import { Card, StatusBadge } from "@/components/ui/Display";
import { formatDate, formatDateTime } from "@/lib/utils";
import { RevokeCertificateControl } from "@/components/admin/RevokeCertificateControl";

export const dynamic = "force-dynamic";

export default async function AdminCertificateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();

  const cert = await prisma.certificate.findUnique({
    where: { id },
    include: {
      issuedBy: { select: { name: true, email: true, role: true } },
      verifications: { take: 10, orderBy: { verifiedAt: "desc" } },
      auditLogs: {
        take: 15,
        orderBy: { createdAt: "desc" },
        include: { actor: { select: { name: true, role: true } } },
      },
    },
  });

  if (!cert) notFound();

  const evaluation = evaluateVerificationState(cert);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/certificates"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-700 hover:text-navy-900 mb-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Certificates
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-navy-900 font-mono">
              {cert.certificateId}
            </h1>
            <StatusBadge state={evaluation.state} />
          </div>
          <p className="text-sm text-slate-600 mt-1">{cert.holderName}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href={`/certificate/${encodeURIComponent(cert.certificateId)}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-navy-800 hover:bg-slate-50"
          >
            Public View
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          {session?.role === "ADMIN" && cert.status !== "REVOKED" && (
            <RevokeCertificateControl
              recordId={cert.id}
              certificateId={cert.certificateId}
            />
          )}
        </div>
      </div>

      <Card className="p-6">
        <h2 className="text-sm font-semibold text-navy-900 mb-4">Credential Details</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 text-sm">
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">Program</dt>
            <dd className="mt-1 font-medium text-navy-900">{cert.programTitle}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">Issuer</dt>
            <dd className="mt-1 text-navy-800">{cert.issuerName}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">Issued By Account</dt>
            <dd className="mt-1 text-navy-800">
              {cert.issuedBy.name} ({cert.issuedBy.role})
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">Issue Date</dt>
            <dd className="mt-1 text-navy-800">{formatDate(cert.issueDate)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">Expiration</dt>
            <dd className="mt-1 text-navy-800">
              {cert.expiresAt ? formatDate(cert.expiresAt) : "Does not expire"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">Integrity Check</dt>
            <dd className="mt-1 font-semibold text-navy-900">
              {evaluation.integrityValid ? "SHA-256 Verified" : "MISMATCH DETECTED"}
            </dd>
          </div>
        </dl>

        <div className="mt-5 pt-4 border-t border-slate-200">
          <p className="text-xs font-medium uppercase text-slate-500 mb-1">
            Stored SHA-256 Digest
          </p>
          <p className="font-mono text-xs break-all text-slate-700 bg-slate-50 rounded-lg p-3 border border-slate-200">
            {cert.integrityHash}
          </p>
        </div>

        {cert.internalNotes && (
          <div className="mt-4 pt-4 border-t border-slate-200">
            <p className="text-xs font-medium uppercase text-slate-500 mb-1">
              Internal Notes (Private)
            </p>
            <p className="text-sm text-slate-700">{cert.internalNotes}</p>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-navy-900">Audit Trail</h2>
          </div>
          <ul className="divide-y divide-slate-100 text-xs">
            {cert.auditLogs.map((log) => (
              <li key={log.id} className="px-5 py-3">
                <p className="font-semibold text-navy-900">{log.action}</p>
                <p className="text-slate-600 mt-0.5">{log.summary}</p>
                <p className="text-slate-400 mt-1">
                  {log.actor.name} · {formatDateTime(log.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-navy-900">Recent Verification Logs</h2>
          </div>
          {cert.verifications.length === 0 ? (
            <p className="p-5 text-xs text-slate-500">No verification checks yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-xs">
              {cert.verifications.map((v) => (
                <li key={v.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-navy-900">{v.result}</p>
                    <p className="text-slate-500">via {v.source}</p>
                  </div>
                  <span className="text-slate-400">{formatDateTime(v.verifiedAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

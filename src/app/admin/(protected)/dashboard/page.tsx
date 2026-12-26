import Link from "next/link";
import { FilePlus2, ArrowRight } from "lucide-react";
import { getDashboardStats } from "@/lib/services/certificates";
import { Card, StatusBadge } from "@/components/ui/Display";
import { formatDate, formatDateTime } from "@/lib/utils";
import type { VerificationState } from "@/lib/services/certificates";

export const dynamic = "force-dynamic";

function computeBadgeState(cert: {
  status: string;
  expiresAt: Date | null;
}): VerificationState {
  if (cert.status === "REVOKED") return "REVOKED";
  if (cert.expiresAt && cert.expiresAt.getTime() < Date.now()) return "EXPIRED";
  return "VALID";
}

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  const kpis = [
    { label: "Total Certificates", value: stats.counts.total, tone: "text-navy-900" },
    { label: "Active / Valid", value: stats.counts.valid, tone: "text-emerald-700" },
    { label: "Revoked", value: stats.counts.revoked, tone: "text-red-700" },
    { label: "Expired", value: stats.counts.expired, tone: "text-amber-700" },
    { label: "Total Verifications", value: stats.counts.verifications, tone: "text-brand-700" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Dashboard Overview</h1>
          <p className="text-sm text-slate-600 mt-1">
            Real-time statistics computed directly from PostgreSQL.
          </p>
        </div>
        <Link
          href="/admin/certificates/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          Issue Certificate
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-5">
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className={`mt-2 text-2xl sm:text-3xl font-bold tabular-nums ${kpi.tone}`}>
              {kpi.value}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Issuance */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-navy-900">Recent Issuance Activity</h2>
            <Link
              href="/admin/certificates"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:text-brand-800"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {stats.recentIssued.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No certificates issued yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.recentIssued.map((cert) => (
                <li key={cert.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/certificates/${cert.id}`}
                      className="text-sm font-semibold text-navy-900 hover:text-brand-700 truncate block"
                    >
                      {cert.holderName}
                    </Link>
                    <p className="text-xs text-slate-500 font-mono truncate">
                      {cert.certificateId} · {formatDate(cert.issueDate)}
                    </p>
                  </div>
                  <StatusBadge state={computeBadgeState(cert)} className="shrink-0" />
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recent Verification Checks */}
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-navy-900">Recent Verification Checks</h2>
          </div>
          {stats.recentVerifications.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No public verification lookups recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.recentVerifications.map((log) => (
                <li key={log.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-navy-900 font-mono truncate">
                      {log.certificate.certificateId}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      via {log.source} · {formatDateTime(log.verifiedAt)}
                    </p>
                  </div>
                  <StatusBadge
                    state={(log.result as VerificationState) || "NOT_FOUND"}
                    className="shrink-0"
                  />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

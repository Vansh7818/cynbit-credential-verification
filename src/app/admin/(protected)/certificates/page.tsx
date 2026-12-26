import Link from "next/link";
import { FilePlus2, Search } from "lucide-react";
import { listCertificates } from "@/lib/services/certificates";
import { Card, StatusBadge } from "@/components/ui/Display";
import { formatDate } from "@/lib/utils";
import type { VerificationState } from "@/lib/services/certificates";

export const dynamic = "force-dynamic";

function badgeState(cert: {
  status: string;
  expiresAt: Date | null;
}): VerificationState {
  if (cert.status === "REVOKED") return "REVOKED";
  if (cert.expiresAt && cert.expiresAt.getTime() < Date.now()) return "EXPIRED";
  return "VALID";
}

export default async function AdminCertificatesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; program?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const search = typeof sp.search === "string" ? sp.search : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const program = typeof sp.program === "string" ? sp.program : "";
  const page = Number(sp.page || "1");

  const data = await listCertificates({
    search: search || undefined,
    status: status || undefined,
    program: program || undefined,
    page: Number.isFinite(page) ? page : 1,
  });

  function pageLink(targetPage: number) {
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (status) q.set("status", status);
    if (program) q.set("program", program);
    q.set("page", String(targetPage));
    return `/admin/certificates?${q.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Certificates</h1>
          <p className="text-sm text-slate-600 mt-1">
            {data.total} total matching record{data.total === 1 ? "" : "s"}
          </p>
        </div>
        <Link
          href="/admin/certificates/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          Issue Certificate
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <form method="GET" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="filter-search" className="sr-only">
              Search certificates
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="filter-search"
                name="search"
                defaultValue={search}
                placeholder="ID, holder, or program…"
                className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-navy-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="filter-status"
              name="status"
              defaultValue={status}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
            >
              <option value="">All Statuses</option>
              <option value="VALID">Valid</option>
              <option value="REVOKED">Revoked</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-program" className="sr-only">
              Filter by program
            </label>
            <select
              id="filter-program"
              name="program"
              defaultValue={program}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
            >
              <option value="">All Programs</option>
              {data.programs.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white hover:bg-navy-800"
            >
              Apply
            </button>
            <Link
              href="/admin/certificates"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-navy-700 hover:bg-slate-50"
            >
              Reset
            </Link>
          </div>
        </form>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        {data.items.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-navy-900">No certificates found</p>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your search or status filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Certificate ID</th>
                  <th className="px-4 py-3 font-semibold">Holder</th>
                  <th className="px-4 py-3 font-semibold">Program</th>
                  <th className="px-4 py-3 font-semibold">Issue Date</th>
                  <th className="px-4 py-3 font-semibold">Checks</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((cert) => (
                  <tr key={cert.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-900 whitespace-nowrap">
                      {cert.certificateId}
                    </td>
                    <td className="px-4 py-3 font-medium text-navy-900 whitespace-nowrap">
                      {cert.holderName}
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-xs truncate">
                      {cert.programTitle}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {formatDate(cert.issueDate)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums">
                      {cert._count.verifications}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge state={badgeState(cert)} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/certificates/${cert.id}`}
                        className="text-xs font-semibold text-brand-700 hover:text-brand-800"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
            <span>
              Page {data.page} of {data.totalPages}
            </span>
            <div className="flex gap-2">
              {data.page > 1 ? (
                <Link
                  href={pageLink(data.page - 1)}
                  className="rounded border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-50"
                >
                  Previous
                </Link>
              ) : (
                <span className="rounded border border-slate-200 px-3 py-1.5 text-slate-400">
                  Previous
                </span>
              )}
              {data.page < data.totalPages ? (
                <Link
                  href={pageLink(data.page + 1)}
                  className="rounded border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-50"
                >
                  Next
                </Link>
              ) : (
                <span className="rounded border border-slate-200 px-3 py-1.5 text-slate-400">
                  Next
                </span>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

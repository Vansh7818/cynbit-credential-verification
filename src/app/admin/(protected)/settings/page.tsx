import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Card } from "@/components/ui/Display";
import { getAppUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    redirect("/admin/dashboard");
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">System Settings</h1>
        <p className="text-sm text-slate-600 mt-1">
          Read-only runtime configuration overview (secrets are never exposed to the browser).
        </p>
      </div>

      <Card className="p-6 space-y-4">
        <h2 className="text-sm font-semibold text-navy-900">Environment Overview</h2>
        <dl className="divide-y divide-slate-100 text-sm">
          <div className="py-3 flex flex-wrap justify-between gap-2">
            <dt className="text-slate-500">Public Base URL</dt>
            <dd className="font-mono text-xs text-navy-900">{getAppUrl()}</dd>
          </div>
          <div className="py-3 flex flex-wrap justify-between gap-2">
            <dt className="text-slate-500">Integrity Algorithm</dt>
            <dd className="font-mono text-xs text-navy-900">SHA-256 (Canonical JSON + timingSafeEqual)</dd>
          </div>
          <div className="py-3 flex flex-wrap justify-between gap-2">
            <dt className="text-slate-500">Session Mechanism</dt>
            <dd className="font-mono text-xs text-navy-900">HTTP-only HS256 Cookie (8h TTL)</dd>
          </div>
          <div className="py-3 flex flex-wrap justify-between gap-2">
            <dt className="text-slate-500">Database Provider</dt>
            <dd className="font-mono text-xs text-navy-900">PostgreSQL via Prisma ORM</dd>
          </div>
          <div className="py-3 flex flex-wrap justify-between gap-2">
            <dt className="text-slate-500">Signed-in Admin</dt>
            <dd className="text-xs text-navy-900">{session.email}</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}

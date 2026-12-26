import { CheckCircle2, Ban, Clock, ShieldAlert, SearchX } from "lucide-react";
import { cn } from "@/lib/utils";
import type { VerificationState } from "@/lib/services/certificates";

const STATE_CONFIG: Record<
  VerificationState,
  { label: string; className: string; icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }> }
> = {
  VALID: {
    label: "Verified Valid",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    icon: CheckCircle2,
  },
  REVOKED: {
    label: "Revoked",
    className: "bg-red-50 text-red-800 border-red-200",
    icon: Ban,
  },
  EXPIRED: {
    label: "Expired",
    className: "bg-amber-50 text-amber-800 border-amber-200",
    icon: Clock,
  },
  INTEGRITY_ERROR: {
    label: "Integrity Error",
    className: "bg-rose-50 text-rose-900 border-rose-300",
    icon: ShieldAlert,
  },
  NOT_FOUND: {
    label: "Not Found",
    className: "bg-slate-100 text-slate-700 border-slate-300",
    icon: SearchX,
  },
};

export function StatusBadge({
  state,
  className,
}: {
  state: VerificationState;
  className?: string;
}) {
  const cfg = STATE_CONFIG[state];
  const Icon = cfg.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
        cfg.className,
        className
      )}
    >
      <Icon className="w-3.5 h-3.5" aria-hidden={true} />
      {cfg.label}
    </span>
  );
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200 bg-white shadow-card",
        className
      )}
    >
      {children}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-slate-200/80", className)}
    />
  );
}

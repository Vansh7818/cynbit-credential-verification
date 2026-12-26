"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShieldCheck,
  LayoutDashboard,
  Award,
  FilePlus2,
  Upload,
  History,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import type { Role } from "@prisma/client";
import { cn } from "@/lib/utils";

interface SidebarProps {
  user: { name: string; email: string; role: Role };
}

export function AdminSidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems = [
    { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard, adminOnly: false },
    { href: "/admin/certificates", label: "Certificates", icon: Award, adminOnly: false },
    { href: "/admin/certificates/new", label: "Issue Certificate", icon: FilePlus2, adminOnly: false },
    { href: "/admin/import", label: "Bulk Import", icon: Upload, adminOnly: true },
    { href: "/admin/audit-logs", label: "Audit Logs", icon: History, adminOnly: true },
    { href: "/admin/settings", label: "Settings", icon: Settings, adminOnly: true },
  ].filter((item) => !item.adminOnly || user.role === "ADMIN");

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5 text-white font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-sm leading-tight">
            BitElevate
            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Admin Console
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden rounded-md p-1.5 text-slate-300 hover:bg-white/10"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin/certificates"
              ? pathname === "/admin/certificates" ||
                (pathname.startsWith("/admin/certificates/") &&
                  pathname !== "/admin/certificates/new")
              : pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-600 text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}

        <div className="pt-4 mt-4 border-t border-white/10">
          <Link
            href="/verify"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Public Verify Portal
          </Link>
        </div>
      </nav>

      <div className="border-t border-white/10 p-4 space-y-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{user.name}</p>
          <p className="text-xs text-slate-400 truncate">{user.email}</p>
          <span className="mt-1.5 inline-block rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-200">
            {user.role}
          </span>
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={loggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          {loggingOut ? "Signing out…" : "Sign Out"}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile topbar */}
      <div className="lg:hidden sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex items-center gap-2 font-bold text-navy-900 text-sm">
          <ShieldCheck className="h-5 w-5 text-brand-600" aria-hidden="true" />
          <span>BitElevate Admin</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open admin menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-navy-800"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-navy-950/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[85vw] h-full shadow-elevated">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

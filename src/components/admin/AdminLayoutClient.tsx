"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Plus } from "lucide-react";
import {
  SidebarProvider,
  AdminSidebar,
  AdminMobileHeader,
} from "@/components/admin/AdminSidebar";

function AdminLayoutClientInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/admin/login" || pathname?.startsWith("/admin/login")) {
    return <>{children}</>;
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex flex-col md:flex-row bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors">
        <AdminMobileHeader />
        <AdminSidebar />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <header className="hidden md:flex items-center justify-between px-6 py-3.5 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <div className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--accent-brand)] font-medium">
                Uchitatvam Admin
              </div>
              <span className="text-xs text-[var(--border-hairline)]">/</span>
              <div className="text-xs font-medium text-[var(--text-primary)] capitalize">
                {pathname.replace("/admin", "").replace("/", "") || "Overview"}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/admin/blog/create"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-medium text-[var(--accent-action-fg)] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Article</span>
              </Link>
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <span>View Public App</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-secondary)] text-xs font-mono">
          Loading...
        </div>
      }
    >
      <AdminLayoutClientInner>{children}</AdminLayoutClientInner>
    </Suspense>
  );
}

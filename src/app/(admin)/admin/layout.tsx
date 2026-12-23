"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, ArrowUpRight } from "lucide-react";
import {
  SidebarProvider,
  AdminSidebar,
  AdminMobileHeader,
} from "@/components/admin/AdminSidebar";

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // If visiting /admin/login, render standalone login view without administrative frame
  if (pathname === "/admin/login" || pathname?.startsWith("/admin/login")) {
    return <>{children}</>;
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex flex-col md:flex-row bg-[#F4F6F5] dark:bg-[#080B09] text-[var(--text-primary)] dark:text-[var(--text-primary)] transition-colors">
        {/* Mobile Header Bar with Hamburger Trigger */}
        <AdminMobileHeader />

        {/* HeroUI-Style Fixed Sidebar with Rail Mode & Fixed Profile Footer */}
        <AdminSidebar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top Administrative Bar */}
          <header className="hidden md:flex items-center justify-between px-6 py-3.5 bg-white/70 dark:bg-[var(--bg-canvas)] backdrop-blur-md border-b border-[var(--border-hairline)] sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <div className="text-xs font-mono uppercase tracking-wider text-[var(--accent-brand)] dark:text-[var(--accent-brand)] font-semibold">
                Uchitatvam Control Center
              </div>
              <span className="text-xs text-[var(--text-secondary)]">/</span>
              <div className="text-xs font-semibold text-[var(--text-primary)] dark:text-white capitalize">
                {pathname.replace("/admin", "").replace("/", "") || "Overview"}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/admin/blog/create"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-bold text-[var(--accent-action-fg)] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] transition-colors shadow-xs cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>New Article</span>
              </Link>
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 text-xs text-[#505445] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors"
              >
                <span>View Public App</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </header>

          {/* Content Viewport */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#080B09] text-[var(--text-secondary)] text-xs font-mono">
          Loading Control Center...
        </div>
      }
    >
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </Suspense>
  );
}

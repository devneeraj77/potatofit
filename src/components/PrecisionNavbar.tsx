"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LogOut, Menu, X } from "lucide-react";
import { ThemeToggleQuick } from "@/components/ThemeToggleGlide";
import UchitatvamLogo from "@/components/UchitatvamLogo";

interface PrecisionNavbarProps {
  syncReadyLabel?: string;
  onOpenSignIn: () => void;
  onStartFuelPlan: () => void;
  onOpenDashboard: () => void;
}

const SECONDARY_LINKS = [
  { label: "Balanced Diet (1–120)", href: "/balanced-diet" },
  { label: "BMI Meter", href: "/bmi-meter" },
  { label: "Weight Guide (kg)", href: "/weight-guide" },
  { label: "Ideal Ages Atlas", href: "/ideal-ages" },
  { label: "Personal Budget", href: "/budget-planner/personal" },
  { label: "Family Budget", href: "/budget-planner/family" },
  { label: "Batch Budget", href: "/budget-planner/batch" },
];

export default function PrecisionNavbar({
  onOpenSignIn,
  onStartFuelPlan,
  onOpenDashboard,
}: PrecisionNavbarProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      router.push(`/#${id}`);
    }
  };

  const handleFullSignOut = async () => {
    setMobileOpen(false);
    try {
      await fetch("/api/auth/social/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore if no social cookie present
    }
    await signOut({ redirect: false });
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-hairline)] text-[var(--text-primary)] transition-colors"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Brand wordmark */}
        <Link
          href="/"
          onClick={(e) => {
            setMobileOpen(false);
            if (typeof window !== "undefined" && window.location.pathname === "/") {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
          aria-label="Uchitatvam Home"
        >
          <UchitatvamLogo size="sm" variant="dark" />
        </Link>

        {/* Zone 2: 5 clean text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-[var(--text-secondary)]"
        >
          <button
            type="button"
            onClick={() => scrollToSection("fuel-engine")}
            className="py-1 border-b border-transparent hover:border-[var(--accent-brand)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
          >
            Fuel Engine
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("meal-box")}
            className="py-1 border-b border-transparent hover:border-[var(--accent-brand)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
          >
            Meal Box
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("biometrics")}
            className="py-1 border-b border-transparent hover:border-[var(--accent-brand)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
          >
            Biometrics
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("coaches")}
            className="py-1 border-b border-transparent hover:border-[var(--accent-brand)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
          >
            Coaches
          </button>
          <Link
            href="/budget-planner"
            className="py-1 border-b border-transparent hover:border-[var(--accent-brand)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
          >
            Budget Planner
          </Link>
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggleQuick />

          {session?.user ? (
            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenDashboard}
                className="h-9 px-4 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={handleFullSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="w-9 h-9 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-none transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenSignIn}
                className="px-2 h-9 text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={onStartFuelPlan}
                className="h-9 px-4 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
              >
                Start fuel plan
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden w-9 h-9 inline-flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-none cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 sm:px-6 py-5 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="bento-grid grid-cols-1">
            {[
              { label: "Fuel Engine", onClick: () => scrollToSection("fuel-engine") },
              { label: "Meal Box", onClick: () => scrollToSection("meal-box") },
              { label: "Biometrics", onClick: () => scrollToSection("biometrics") },
              { label: "Coaches", onClick: () => scrollToSection("coaches") },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="bento-cell text-left px-4 py-3.5 text-[14px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <Link
              href="/budget-planner"
              onClick={() => setMobileOpen(false)}
              className="bento-cell text-left px-4 py-3.5 text-[14px] font-medium text-[var(--accent-brand)] hover:bg-[var(--bg-subtle)]"
            >
              Budget Planner
            </Link>
          </div>

          <div className="space-y-2.5">
            <p className="text-[12px] text-[var(--text-secondary)]">
              Guides and planners
            </p>
            <div className="bento-grid grid-cols-1 sm:grid-cols-2">
              {SECONDARY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="bento-cell px-4 py-3 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-hairline)] grid grid-cols-2 gap-3">
            {session?.user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenDashboard();
                  }}
                  className="h-11 px-4 bg-[var(--accent-action)] text-[var(--accent-action-fg)] rounded-none text-[13px] font-medium cursor-pointer"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={handleFullSignOut}
                  className="h-11 px-4 border border-[var(--border-hairline)] text-[var(--text-primary)] rounded-none text-[13px] font-medium cursor-pointer"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSignIn();
                  }}
                  className="h-11 px-4 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] rounded-none text-[13px] font-medium cursor-pointer"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onStartFuelPlan();
                  }}
                  className="h-11 px-4 bg-[var(--accent-action)] text-[var(--accent-action-fg)] rounded-none text-[13px] font-medium cursor-pointer whitespace-nowrap"
                >
                  Start fuel plan
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

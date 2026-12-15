"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import {
  ArrowRight,
  ChevronDown,
  LogOut,
  Menu,
  Radio,
  Shield,
  User,
  X,
} from "lucide-react";

interface PrecisionNavbarProps {
  syncReadyLabel?: string;
  onOpenSignIn: () => void;
  onStartFuelPlan: () => void;
  onOpenDashboard: () => void;
}

const GUIDE_LINKS = [
  {
    label: "Weight by Height & Age (kg)",
    href: "/weight-guide",
    desc: "Ideal kg calculator, Konva blueprint & age execution",
  },
  {
    label: "Ideal Ages Atlas (1–120)",
    href: "/ideal-ages",
    desc: "Downloadable static Canvas lifespan charts",
  },
  {
    label: "Balanced Diet Meals (M / F)",
    href: "/balanced-diet",
    desc: "Full-day Indian meal plans for ages 1–120",
  },
  {
    label: "Precision BMI Meter",
    href: "/bmi-meter",
    desc: "Live WHO Global & Asian-Indian semicircular BMI dial",
  },
];

export default function PrecisionNavbar({
  syncReadyLabel = "GOOGLE FIT / WATCH READY",
  onOpenSignIn,
  onStartFuelPlan,
  onOpenDashboard,
}: PrecisionNavbarProps) {
  const { data: session } = useSession();
  const [guidesOpen, setGuidesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setGuidesOpen(false);
        setMobileOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setGuidesOpen(false);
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
    setGuidesOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleFullSignOut = async () => {
    setMobileOpen(false);
    setGuidesOpen(false);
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
      className="sticky top-0 z-40 w-full bg-[#090C0A]/90 backdrop-blur-md border-b border-[#1E2923] text-[#F8FAFC]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Left: Geometric brand mark + UCHITATVAM // BIOMETRICS */}
        <Link
          href="/"
          onClick={(e) => {
            setGuidesOpen(false);
            setMobileOpen(false);
            if (typeof window !== "undefined" && window.location.pathname === "/") {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
          aria-label="Uchitatvam Biometrics Home"
        >
          <Image
            src="/universal-uchi-logo.svg"
            alt="Uchitatvam Mark"
            width={28}
            height={28}
            priority
            referrerPolicy="no-referrer"
            className="w-7 h-7 object-contain shrink-0"
          />
          <span className="font-mono text-xs sm:text-sm font-bold tracking-wider text-[#F8FAFC]">
            UCHITATVAM{" "}
            <span className="text-[#10B981] hidden sm:inline">
              {"//"} BIOMETRICS
            </span>
          </span>
        </Link>

        {/* Center Links: Fuel Engine, Meal Box, Biometrics, Coaches + Guides */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#CBD5E1]"
        >
          <button
            type="button"
            onClick={() => scrollToSection("fuel-engine")}
            className="hover:text-[#FACC15] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Fuel Engine
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("meal-box")}
            className="hover:text-[#FACC15] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Meal Box
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("biometrics")}
            className="hover:text-[#FACC15] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Biometrics
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("coaches")}
            className="hover:text-[#FACC15] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Coaches
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setGuidesOpen((v) => !v)}
              aria-expanded={guidesOpen}
              className={`inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                guidesOpen ? "text-[#FACC15]" : "hover:text-[#FACC15]"
              }`}
            >
              <span>Guides</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  guidesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {guidesOpen && (
              <div className="absolute left-0 top-full mt-3 w-72 bg-[#111613] border border-[#1E2923] rounded-sm shadow-2xl p-1.5 z-50">
                {GUIDE_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setGuidesOpen(false)}
                    className="block px-3 py-2.5 hover:bg-[#19221C] transition-colors"
                  >
                    <div className="text-xs font-bold text-[#F8FAFC]">
                      {item.label}
                    </div>
                    <div className="text-xs text-[#94A3B8] mt-0.5 leading-snug">
                      {item.desc}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Right Actions: Live Sync Status + Log In + Volt Yellow Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => scrollToSection("fuel-engine")}
            className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#111613] border border-[#1E2923] rounded-sm text-[11px] font-mono font-semibold text-[#10B981] hover:border-[#10B981]/50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Radio className="w-3 h-3 text-[#10B981]" />
            <span>{syncReadyLabel}</span>
          </button>

          {session?.user ? (
            <div className="hidden sm:flex items-center gap-2.5">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 text-xs font-mono text-[#94A3B8] hover:text-[#FACC15] transition-colors whitespace-nowrap shrink-0"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FACC15] hover:bg-[#EAB308] text-[#090C0A] rounded-sm text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                onClick={handleFullSignOut}
                aria-label="Sign Out"
                title="Sign Out"
                className="p-2 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-3.5">
              <button
                type="button"
                onClick={onOpenSignIn}
                className="text-sm font-semibold text-[#CBD5E1] hover:text-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={onStartFuelPlan}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FACC15] hover:bg-[#EAB308] text-[#090C0A] rounded-sm text-xs font-bold tracking-tight transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Start Fuel Plan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 border border-[#1E2923] bg-[#111613] text-[#F8FAFC] rounded-sm cursor-pointer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Full-Width Ordinary Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#1E2923] bg-[#090C0A] px-4 sm:px-6 py-4 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono text-[#10B981] pb-2 border-b border-[#1E2923]">
            <Radio className="w-3.5 h-3.5" />
            <span>{syncReadyLabel}</span>
          </div>

          <div className="flex flex-col space-y-1 text-sm font-medium text-[#F8FAFC]">
            <button
              type="button"
              onClick={() => scrollToSection("fuel-engine")}
              className="text-left py-2 px-2 hover:bg-[#111613] cursor-pointer"
            >
              Fuel Engine
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("meal-box")}
              className="text-left py-2 px-2 hover:bg-[#111613] cursor-pointer"
            >
              Meal Box
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("biometrics")}
              className="text-left py-2 px-2 hover:bg-[#111613] cursor-pointer"
            >
              Biometrics
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("coaches")}
              className="text-left py-2 px-2 hover:bg-[#111613] cursor-pointer"
            >
              Coaches
            </button>
          </div>

          <div className="pt-3 border-t border-[#1E2923] space-y-1">
            <p className="px-2 pb-1 text-xs font-mono text-[#94A3B8]">
              ATHLETE GUIDES
            </p>
            {GUIDE_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2 px-2 text-sm text-[#CBD5E1] hover:text-[#FACC15]"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-[#1E2923] grid grid-cols-2 gap-2.5">
            {session?.user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenDashboard();
                  }}
                  className="py-2.5 px-4 bg-[#FACC15] text-[#090C0A] rounded-sm text-xs font-bold cursor-pointer"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={handleFullSignOut}
                  className="py-2.5 px-4 border border-[#1E2923] text-[#F8FAFC] rounded-sm text-xs font-semibold cursor-pointer"
                >
                  Sign Out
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
                  className="py-2.5 px-4 border border-[#1E2923] text-[#F8FAFC] rounded-sm text-xs font-semibold cursor-pointer"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onStartFuelPlan();
                  }}
                  className="py-2.5 px-4 bg-[#FACC15] text-[#090C0A] rounded-sm text-xs font-bold cursor-pointer"
                >
                  Start Fuel Plan →
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

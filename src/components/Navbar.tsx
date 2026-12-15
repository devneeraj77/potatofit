"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  ArrowRight,
  ChevronDown,
  LogOut,
  Menu,
  Shield,
  User,
  X,
} from "lucide-react";

export interface NavbarProps {
  onOpenStreak?: () => void;
  onOpenSignIn?: () => void;
  onOpenTrial?: () => void;
  onOpenDashboard?: () => void;
}

const GUIDE_LINKS = [
  {
    label: "Weight by Height & Age (kg)",
    href: "/weight-guide",
    description: "Ideal weight calculator, Konva blueprint & age execution tips",
  },
  {
    label: "Ideal Ages Atlas (1–120)",
    href: "/ideal-ages",
    description: "Downloadable static HTML5 Canvas lifespan charts",
  },
  {
    label: "Balanced Diet Meals (M / F)",
    href: "/balanced-diet",
    description: "Full-day Indian meal plans for ages 1–120, male & female",
  },
];

export default function Navbar({
  onOpenSignIn,
  onOpenTrial,
  onOpenDashboard,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const [guidesOpen, setGuidesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setGuidesOpen(false);
        setMobileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setGuidesOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    setGuidesOpen(false);
    setMobileOpen(false);
    if (href.startsWith("/#") && pathname === "/") {
      e.preventDefault();
      const targetId = href.replace("/#", "");
      const elem = document.getElementById(targetId);
      if (elem) {
        elem.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleSignIn = () => {
    setGuidesOpen(false);
    setMobileOpen(false);
    if (onOpenSignIn) {
      onOpenSignIn();
    } else {
      router.push("/signin");
    }
  };

  const handleFullSignOut = async () => {
    setGuidesOpen(false);
    setMobileOpen(false);
    try {
      await fetch("/api/auth/social/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore if no social session cookie
    }
    await signOut({ redirect: false });
  };

  const handleTrial = () => {
    setGuidesOpen(false);
    setMobileOpen(false);
    if (onOpenTrial) {
      onOpenTrial();
    } else if (pathname === "/") {
      const anchor = document.getElementById("fuel-engine");
      if (anchor) {
        anchor.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        router.push("/onboarding");
      }
    } else {
      router.push("/onboarding");
    }
  };

  const handleDashboard = () => {
    setGuidesOpen(false);
    setMobileOpen(false);
    if (onOpenDashboard) {
      onOpenDashboard();
    } else {
      router.push("/dashboard");
    }
  };

  const isGuideActive =
    pathname === "/weight-guide" ||
    pathname === "/ideal-ages" ||
    pathname === "/balanced-diet";

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full border-b border-[#757761]/25 bg-[#F4F6F5]/95 dark:bg-[#0B0E0C]/95 backdrop-blur-md text-[#121815] dark:text-[#E2E7DE] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          href="/"
          onClick={(e) => {
            if (pathname === "/") {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
            setGuidesOpen(false);
            setMobileOpen(false);
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7fe72] rounded-lg"
          aria-label="Uchitatvam Home"
        >
          <Image
            src="/universal-uchi-logo.svg"
            alt="Uchitatvam"
            width={30}
            height={30}
            priority
            referrerPolicy="no-referrer"
            className="w-7 h-7 object-contain shrink-0"
          />
          <span className="font-heading font-bold text-lg tracking-tight text-[#121815] dark:text-white">
            Uchitatvam
          </span>
        </Link>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#505445] dark:text-[#CBD2C7]"
        >
          <Link
            href="/#fuel-engine"
            onClick={(e) => handleAnchorClick(e, "/#fuel-engine")}
            className="hover:text-[#121815] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
          >
            Fuel Engine
          </Link>

          <Link
            href="/#meal-box"
            onClick={(e) => handleAnchorClick(e, "/#meal-box")}
            className="hover:text-[#121815] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
          >
            Meal Box
          </Link>

          {/* Standard Dropdown for Reference Guides */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setGuidesOpen((v) => !v)}
              aria-expanded={guidesOpen}
              className={`inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                guidesOpen || isGuideActive
                  ? "text-[#121815] dark:text-[#f7fe72] font-semibold"
                  : "hover:text-[#121815] dark:hover:text-[#f7fe72]"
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
              <div className="absolute left-0 top-full mt-3 w-72 rounded-xl border border-[#757761]/30 bg-white dark:bg-[#121815] shadow-lg p-1.5 z-50">
                {GUIDE_LINKS.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setGuidesOpen(false)}
                      className={`block rounded-lg px-3 py-2.5 transition-colors ${
                        active
                          ? "bg-[#EAEFEA] dark:bg-[#1A241E] text-[#121815] dark:text-[#f7fe72]"
                          : "hover:bg-[#F4F6F5] dark:hover:bg-white/5 text-[#121815] dark:text-white"
                      }`}
                    >
                      <div className="text-xs font-semibold">{item.label}</div>
                      <div className="text-[11px] text-[#505445] dark:text-[#A0A493] mt-0.5 leading-snug">
                        {item.description}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            href="/leaderboards"
            onClick={() => setGuidesOpen(false)}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              pathname === "/leaderboards"
                ? "text-[#121815] dark:text-[#f7fe72] font-semibold"
                : "hover:text-[#121815] dark:hover:text-[#f7fe72]"
            }`}
          >
            Leaderboards
          </Link>

          <Link
            href="/rewards"
            onClick={() => setGuidesOpen(false)}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              pathname === "/rewards"
                ? "text-[#121815] dark:text-[#f7fe72] font-semibold"
                : "hover:text-[#121815] dark:hover:text-[#f7fe72]"
            }`}
          >
            Rewards
          </Link>
        </nav>

        {/* Zone 3: Right Actions */}
        <div className="flex items-center gap-3 shrink-0">
          {session?.user ? (
            <div className="hidden sm:flex items-center gap-2.5">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#505445] dark:text-[#A0A493] hover:text-[#121815] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
                title="Admin Control Center"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>

              <button
                type="button"
                onClick={handleDashboard}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#121815] text-white dark:bg-[#f7fe72] dark:text-[#0B0E0C] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>

              <button
                type="button"
                onClick={handleFullSignOut}
                className="p-2 rounded-lg text-[#505445] dark:text-[#A0A493] hover:text-[#121815] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-4">
              <button
                type="button"
                onClick={handleSignIn}
                className="text-sm font-medium text-[#505445] dark:text-[#CBD2C7] hover:text-[#121815] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Sign In
              </button>

              <button
                type="button"
                onClick={handleTrial}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-[#121815] text-white dark:bg-[#f7fe72] dark:text-[#0B0E0C] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Start Trial</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-[#121815] dark:text-[#E2E7DE] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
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

      {/* Standard Full-Width Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#757761]/25 bg-[#F4F6F5] dark:bg-[#0B0E0C] px-4 sm:px-6 py-4 space-y-4">
          <div className="flex flex-col space-y-1 text-sm font-medium">
            <Link
              href="/#fuel-engine"
              onClick={(e) => handleAnchorClick(e, "/#fuel-engine")}
              className="py-2 px-2 rounded-lg text-[#121815] dark:text-[#E2E7DE] hover:bg-black/5 dark:hover:bg-white/5"
            >
              Fuel Engine
            </Link>
            <Link
              href="/#meal-box"
              onClick={(e) => handleAnchorClick(e, "/#meal-box")}
              className="py-2 px-2 rounded-lg text-[#121815] dark:text-[#E2E7DE] hover:bg-black/5 dark:hover:bg-white/5"
            >
              Meal Box
            </Link>
            <Link
              href="/leaderboards"
              onClick={() => setMobileOpen(false)}
              className="py-2 px-2 rounded-lg text-[#121815] dark:text-[#E2E7DE] hover:bg-black/5 dark:hover:bg-white/5"
            >
              Leaderboards
            </Link>
            <Link
              href="/rewards"
              onClick={() => setMobileOpen(false)}
              className="py-2 px-2 rounded-lg text-[#121815] dark:text-[#E2E7DE] hover:bg-black/5 dark:hover:bg-white/5"
            >
              Rewards
            </Link>
          </div>

          <div className="pt-3 border-t border-[#757761]/20 space-y-1">
            <p className="px-2 pb-1 text-xs font-mono text-[#505445] dark:text-[#A0A493]">
              Health &amp; Diet Guides
            </p>
            {GUIDE_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2 px-2 rounded-lg text-sm font-medium text-[#121815] dark:text-[#E2E7DE] hover:bg-black/5 dark:hover:bg-white/5"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-[#757761]/20 flex flex-col gap-2">
            {session?.user ? (
              <>
                <button
                  type="button"
                  onClick={handleDashboard}
                  className="w-full py-2.5 px-4 rounded-lg text-xs font-bold bg-[#121815] text-white dark:bg-[#f7fe72] dark:text-[#0B0E0C] cursor-pointer"
                >
                  Open Dashboard
                </button>
                <div className="flex items-center justify-between pt-1">
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="text-xs font-medium text-[#505445] dark:text-[#A0A493] hover:text-[#121815] dark:hover:text-[#f7fe72]"
                  >
                    Admin Control Center
                  </Link>
                  <button
                    type="button"
                    onClick={handleFullSignOut}
                    className="text-xs font-medium text-rose-500 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="py-2.5 px-4 rounded-lg text-xs font-semibold border border-[#757761]/35 text-[#121815] dark:text-white cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={handleTrial}
                  className="py-2.5 px-4 rounded-lg text-xs font-bold bg-[#121815] text-white dark:bg-[#f7fe72] dark:text-[#0B0E0C] cursor-pointer"
                >
                  Start Trial
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, ChevronDown, LogOut, Menu, X } from "lucide-react";
import { ThemeToggleQuick } from "@/components/ThemeToggleGlide";
import UchitatvamLogo from "@/components/UchitatvamLogo";

interface PrecisionNavbarProps {
  syncReadyLabel?: string;
  onOpenSignIn: () => void;
  onStartFuelPlan: () => void;
  onOpenDashboard: () => void;
}

const PRIMARY_SECTIONS = [
  { id: "fuel-engine", label: "Fuel Engine" },
  { id: "meal-box", label: "Meal Box" },
  { id: "biometrics", label: "Biometrics" },
  { id: "coaches", label: "Coaches" },
] as const;

const GUIDE_LINKS = [
  {
    label: "Balanced Diet (1–120)",
    caption: "Full-day Indian meal plans",
    href: "/balanced-diet",
  },
  {
    label: "BMI Meter",
    caption: "Interactive health index gauge",
    href: "/bmi-meter",
  },
  {
    label: "Weight Guide (kg)",
    caption: "Ideal weight by height & age",
    href: "/weight-guide",
  },
  {
    label: "Ideal Ages Atlas",
    caption: "Lifespan nutrition reference",
    href: "/ideal-ages",
  },
];

const BUDGET_LINKS = [
  {
    label: "Budget Planner Hub",
    caption: "Set monthly cap & compare tiers",
    href: "/budget-planner",
  },
  {
    label: "Personal Budget",
    caption: "Solo macro grocery plan",
    href: "/budget-planner/personal",
  },
  {
    label: "Family Budget",
    caption: "Shared household kitchen scaling",
    href: "/budget-planner/family",
  },
  {
    label: "Batch Budget",
    caption: "Hostels, academies & cohorts",
    href: "/budget-planner/batch",
  },
];

const EASE_CALM = [0.22, 1, 0.36, 1] as const;

export default function PrecisionNavbar({
  onOpenSignIn,
  onStartFuelPlan,
  onOpenDashboard,
}: PrecisionNavbarProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState<string>("fuel-engine");
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 38,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
      return;
    }
    const elements = PRIMARY_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: "-22% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
        setToolsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setToolsOpen(false);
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
    setToolsOpen(false);
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      router.push(`/#${id}`);
    }
  };

  const handleFullSignOut = async () => {
    setMobileOpen(false);
    setToolsOpen(false);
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

  const highlightedKey = hoveredNav ?? (toolsOpen ? "tools" : activeNav);

  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 w-full border-b text-[var(--text-primary)] transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled
            ? "bg-[var(--bg-surface)]/95 backdrop-blur-md border-[var(--border-hairline)] shadow-[0_1px_0_0_var(--border-hairline)]"
            : "bg-[var(--bg-canvas)]/92 backdrop-blur-sm border-[var(--border-hairline)]"
        }`}
      >
        <div
          className={`max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 lg:gap-8 transition-[height] duration-300 ease-out ${
            scrolled ? "h-14" : "h-14 sm:h-16"
          }`}
        >
          {/* Zone 1: Brand mark */}
          <Link
            href="/"
            onClick={(e) => {
              setMobileOpen(false);
              setToolsOpen(false);
              if (typeof window !== "undefined" && window.location.pathname === "/") {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)] transition-opacity hover:opacity-80"
            aria-label="Uchitatvam Home"
          >
            <UchitatvamLogo size="sm" variant="dark" />
          </Link>

          {/* Zone 2: Desktop Navigation with sliding hairline indicator */}
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredNav(null)}
            className="hidden lg:flex items-center h-full gap-1 text-[13.5px] font-medium"
          >
            {PRIMARY_SECTIONS.map((item) => {
              const isHighlighted = highlightedKey === item.id;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  onMouseEnter={() => setHoveredNav(item.id)}
                  onFocus={() => setHoveredNav(item.id)}
                  className={`relative h-full px-3.5 inline-flex items-center cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-brand)] ${
                    isActive || isHighlighted
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isHighlighted && (
                    <motion.span
                      layoutId="precision-nav-indicator"
                      transition={{ type: "spring", stiffness: 460, damping: 36 }}
                      className="absolute left-3.5 right-3.5 bottom-0 h-[2px] bg-[var(--accent-brand)]"
                    />
                  )}
                </button>
              );
            })}

            <Link
              href="/budget-planner"
              onMouseEnter={() => setHoveredNav("budget")}
              onFocus={() => setHoveredNav("budget")}
              className={`relative h-full px-3.5 inline-flex items-center whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-brand)] ${
                highlightedKey === "budget"
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span>Budget Planner</span>
              {highlightedKey === "budget" && (
                <motion.span
                  layoutId="precision-nav-indicator"
                  transition={{ type: "spring", stiffness: 460, damping: 36 }}
                  className="absolute left-3.5 right-3.5 bottom-0 h-[2px] bg-[var(--accent-brand)]"
                />
              )}
            </Link>

            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              onMouseEnter={() => setHoveredNav("tools")}
              onFocus={() => setHoveredNav("tools")}
              aria-expanded={toolsOpen}
              aria-haspopup="menu"
              className={`relative h-full px-3.5 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-brand)] ${
                toolsOpen || highlightedKey === "tools"
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span>Tools</span>
              <motion.span
                animate={{ rotate: toolsOpen ? 180 : 0 }}
                transition={{ duration: 0.22, ease: EASE_CALM }}
                className="inline-flex"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </motion.span>
              {highlightedKey === "tools" && (
                <motion.span
                  layoutId="precision-nav-indicator"
                  transition={{ type: "spring", stiffness: 460, damping: 36 }}
                  className="absolute left-3.5 right-3.5 bottom-0 h-[2px] bg-[var(--accent-brand)]"
                />
              )}
            </button>
          </nav>

          {/* Zone 3: Theme & Account Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggleQuick />

            {session?.user ? (
              <div className="hidden md:flex items-center gap-2">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={onOpenDashboard}
                  className="h-9 px-4 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
                >
                  Dashboard
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={handleFullSignOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="w-9 h-9 inline-flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-none transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
                >
                  <LogOut className="w-4 h-4" />
                </motion.button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenSignIn}
                  className="h-9 px-3.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[13px] font-medium text-[var(--text-primary)] rounded-none transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
                >
                  Log in
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={onStartFuelPlan}
                  className="h-9 px-4 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
                >
                  Start fuel plan
                </motion.button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setToolsOpen(false);
                setMobileOpen((v) => !v);
              }}
              className="lg:hidden w-9 h-9 inline-flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] rounded-none cursor-pointer shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileOpen ? (
                  <motion.span
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.16, ease: EASE_CALM }}
                    className="inline-flex"
                  >
                    <X className="w-4 h-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="open"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.16, ease: EASE_CALM }}
                    className="inline-flex"
                  >
                    <Menu className="w-4 h-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Scroll-linked hairline progress bar */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: "0% 50%" }}
          className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[var(--accent-brand)] pointer-events-none"
        />

        {/* Animated Desktop Bento Tools Panel */}
        <AnimatePresence>
          {toolsOpen && (
            <motion.div
              role="menu"
              aria-label="Tools and planners"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_CALM }}
              className="hidden lg:block absolute left-0 right-0 top-full bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] shadow-[0_14px_34px_-22px_rgba(31,30,28,0.28)]"
            >
              <div className="max-w-[1360px] mx-auto px-8 py-6 grid grid-cols-12 gap-6">
                <div className="col-span-6 space-y-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                    01 · Guides &amp; Lifespan Atlas
                  </p>
                  <div className="bento-grid grid-cols-2">
                    {GUIDE_LINKS.map((item, idx) => (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18, delay: idx * 0.03, ease: EASE_CALM }}
                        className="bento-cell"
                      >
                        <Link
                          href={item.href}
                          role="menuitem"
                          onClick={() => setToolsOpen(false)}
                          className="group flex items-start justify-between gap-2 p-4 h-full hover:bg-[var(--bg-subtle)] transition-colors"
                        >
                          <div className="space-y-1">
                            <span className="block text-[13.5px] font-medium text-[var(--text-primary)]">
                              {item.label}
                            </span>
                            <span className="block text-[12px] text-[var(--text-secondary)] leading-snug">
                              {item.caption}
                            </span>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-secondary)] group-hover:text-[var(--accent-brand)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-0.5" />
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="col-span-6 space-y-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                    02 · Budget Studio
                  </p>
                  <div className="bento-grid grid-cols-2">
                    {BUDGET_LINKS.map((item, idx) => (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.18,
                          delay: 0.06 + idx * 0.03,
                          ease: EASE_CALM,
                        }}
                        className="bento-cell"
                      >
                        <Link
                          href={item.href}
                          role="menuitem"
                          onClick={() => setToolsOpen(false)}
                          className="group flex items-start justify-between gap-2 p-4 h-full hover:bg-[var(--bg-subtle)] transition-colors"
                        >
                          <div className="space-y-1">
                            <span className="block text-[13.5px] font-medium text-[var(--text-primary)]">
                              {item.label}
                            </span>
                            <span className="block text-[12px] text-[var(--text-secondary)] leading-snug">
                              {item.caption}
                            </span>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-secondary)] group-hover:text-[var(--accent-brand)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-0.5" />
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="mobile-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: EASE_CALM }}
              className="lg:hidden overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              <div className="px-4 sm:px-6 py-5 space-y-5 max-h-[82vh] overflow-y-auto">
                <div className="bento-grid grid-cols-1">
                  {PRIMARY_SECTIONS.map((item, idx) => (
                    <motion.button
                      key={item.id}
                      type="button"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.18, delay: idx * 0.03, ease: EASE_CALM }}
                      onClick={() => scrollToSection(item.id)}
                      className={`bento-cell flex items-center justify-between text-left px-4 py-3.5 text-[14px] font-medium hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors ${
                        activeNav === item.id
                          ? "text-[var(--accent-brand)] bg-[var(--bg-subtle)]/60"
                          : "text-[var(--text-primary)]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                        0{idx + 1}
                      </span>
                    </motion.button>
                  ))}
                  <Link
                    href="/budget-planner"
                    onClick={() => setMobileOpen(false)}
                    className="bento-cell flex items-center justify-between px-4 py-3.5 text-[14px] font-medium text-[var(--accent-brand)] hover:bg-[var(--bg-subtle)] transition-colors"
                  >
                    <span>Budget Planner</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="space-y-2.5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                    Guides &amp; Planners
                  </p>
                  <div className="bento-grid grid-cols-1 sm:grid-cols-2">
                    {[...GUIDE_LINKS, ...BUDGET_LINKS.slice(1)].map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="bento-cell flex items-center justify-between px-4 py-3 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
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
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Subtle backdrop scrim when desktop Tools panel or mobile drawer is open */}
      <AnimatePresence>
        {(toolsOpen || mobileOpen) && (
          <motion.div
            key="nav-scrim"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              setToolsOpen(false);
              setMobileOpen(false);
            }}
            className="fixed inset-0 z-30 bg-[#1F1E1C]/20 backdrop-blur-[1px]"
          />
        )}
      </AnimatePresence>
    </>
  );
}

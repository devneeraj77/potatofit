"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import UchitatvamLogo from "@/components/UchitatvamLogo";
import { ThemeToggleQuick } from "@/components/ThemeToggleGlide";

export interface SubpageNavItem {
  label: string;
  href: string;
  isAnchor?: boolean;
}

interface SubpageHeaderProps {
  navItems: SubpageNavItem[];
  ctaHref?: string;
  ctaLabel?: string;
}

const EASE_CALM = [0.22, 1, 0.36, 1] as const;

export default function SubpageHeader({
  navItems,
  ctaHref = "/dashboard",
  ctaLabel = "Dashboard",
}: SubpageHeaderProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const isLoggedIn = Boolean(session?.user?.email);
  const resolvedCtaHref =
    ctaHref === "/dashboard" && !isLoggedIn ? "/signin?callbackUrl=/dashboard" : ctaHref;
  const resolvedCtaLabel =
    ctaHref === "/dashboard" && !isLoggedIn ? "Log in" : ctaLabel;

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
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (headerRef.current && target && !headerRef.current.contains(target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [menuOpen]);

  const activeRouteItem = navItems.find((item) => !item.isAnchor && pathname === item.href);
  const highlightedHref = hoveredHref ?? activeRouteItem?.href ?? null;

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
          <Link
            href="/"
            className="whitespace-nowrap shrink-0 min-w-0 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
          >
            <UchitatvamLogo size="sm" variant="dark" />
          </Link>

          <nav
            aria-label="Subpage navigation"
            onMouseLeave={() => setHoveredHref(null)}
            className="hidden lg:flex items-center h-full gap-1 text-[13.5px] font-medium"
          >
            {navItems.map((item) => {
              const isActive = !item.isAnchor && pathname === item.href;
              const isHighlighted = highlightedHref === item.href;
              const classes = `relative h-full px-3.5 inline-flex items-center whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-brand)] ${
                isActive || isHighlighted
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`;

              const underline = isHighlighted ? (
                <motion.span
                  layoutId="subpage-nav-indicator"
                  transition={{ type: "spring", stiffness: 460, damping: 36 }}
                  className="absolute left-3.5 right-3.5 bottom-0 h-[2px] bg-[var(--accent-brand)]"
                />
              ) : null;

              return item.isAnchor ? (
                <a
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  onFocus={() => setHoveredHref(item.href)}
                  className={classes}
                >
                  <span>{item.label}</span>
                  {underline}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  onFocus={() => setHoveredHref(item.href)}
                  className={classes}
                >
                  <span>{item.label}</span>
                  {underline}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggleQuick />

            <Link
              href={resolvedCtaHref}
              className="hidden sm:inline-flex items-center h-9 px-4 rounded-none text-[13px] font-medium bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
            >
              {resolvedCtaLabel}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {menuOpen ? (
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

        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: "0% 50%" }}
          className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[var(--accent-brand)] pointer-events-none"
        />

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              key="subpage-mobile-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: EASE_CALM }}
              className="lg:hidden overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              <div className="px-4 sm:px-6 py-4 space-y-3">
                <nav aria-label="Mobile navigation" className="bento-grid grid-cols-1">
                  {navItems.map((item, idx) => {
                    const isActive = !item.isAnchor && pathname === item.href;
                    const cls = `bento-cell flex items-center justify-between px-4 py-3.5 text-[14px] font-medium transition-colors ${
                      isActive
                        ? "text-[var(--accent-brand)] bg-[var(--bg-subtle)]/70"
                        : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    }`;
                    return (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.16, delay: idx * 0.03, ease: EASE_CALM }}
                      >
                        {item.isAnchor ? (
                          <a href={item.href} onClick={() => setMenuOpen(false)} className={cls}>
                            <span>{item.label}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                          </a>
                        ) : (
                          <Link
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            aria-current={isActive ? "page" : undefined}
                            className={cls}
                          >
                            <span>{item.label}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                          </Link>
                        )}
                      </motion.div>
                    );
                  })}
                </nav>

                <Link
                  href={resolvedCtaHref}
                  onClick={() => setMenuOpen(false)}
                  className="sm:hidden w-full h-11 inline-flex items-center justify-center rounded-none text-[13px] font-medium bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
                >
                  {resolvedCtaLabel}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="subpage-scrim"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-30 lg:hidden bg-[#1F1E1C]/20 backdrop-blur-[1px]"
          />
        )}
      </AnimatePresence>
    </>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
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

export default function SubpageHeader({
  navItems,
  ctaHref = "/dashboard",
  ctaLabel = "Dashboard",
}: SubpageHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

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

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-hairline)] text-[var(--text-primary)] transition-colors"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-6 lg:gap-8">
        <Link
          href="/"
          className="whitespace-nowrap shrink-0 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
        >
          <UchitatvamLogo size="sm" variant="dark" />
        </Link>

        <nav
          aria-label="Subpage navigation"
          className="hidden lg:flex items-center gap-6 text-[14px] font-medium text-[var(--text-secondary)]"
        >
          {navItems.map((item) => {
            const isActive = !item.isAnchor && pathname === item.href;
            const classes = `py-1 border-b transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)] ${
              isActive
                ? "border-[var(--accent-brand)] text-[var(--text-primary)]"
                : "border-transparent hover:border-[var(--border-hairline)] hover:text-[var(--text-primary)]"
            }`;
            return item.isAnchor ? (
              <a key={item.href} href={item.href} className={classes}>
                {item.label}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={classes}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggleQuick />

          <Link
            href={ctaHref}
            className="hidden sm:inline-flex items-center h-9 px-4 rounded-none text-[13px] font-medium bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
          >
            {ctaLabel}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 sm:px-6 py-4 space-y-3">
          <nav aria-label="Mobile navigation" className="bento-grid grid-cols-1">
            {navItems.map((item) => {
              const isActive = !item.isAnchor && pathname === item.href;
              const cls = `bento-cell px-4 py-3 text-[14px] font-medium transition-colors ${
                isActive
                  ? "text-[var(--accent-brand)] bg-[var(--accent-brand-subtle)]"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              }`;
              return item.isAnchor ? (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cls}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={cls}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            href={ctaHref}
            onClick={() => setMenuOpen(false)}
            className="sm:hidden w-full h-11 inline-flex items-center justify-center rounded-none text-[13px] font-medium bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
          >
            {ctaLabel}
          </Link>
        </div>
      )}
    </header>
  );
}

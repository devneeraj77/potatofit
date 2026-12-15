"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import PotatoFitLogo from "@/components/PotatoFitLogo";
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
  ctaLabel = "Open Dashboard",
}: SubpageHeaderProps) {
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
      className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#0B0E0C]/95 backdrop-blur-xl border-b border-[#D5DDD6] dark:border-[#757761]/25 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-6">
        <Link href="/" className="whitespace-nowrap shrink-0 min-w-0">
          <PotatoFitLogo size="sm" variant="dark" />
        </Link>

        <nav
          aria-label="Primary subpage navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium text-[#37413B] dark:text-[#CBD2C7]"
        >
          {navItems.map((item) =>
            item.isAnchor ? (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-[#111814] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-[#111814] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggleQuick />

          <Link
            href={ctaHref}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#f7fe72] hover:bg-[#e7ee62] text-[#0B0E0C] transition-colors whitespace-nowrap shrink-0"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#F5F7F5] dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/35 text-[#111814] dark:text-white hover:border-[#854D0E]/60 dark:hover:border-[#f7fe72]/60 transition-colors cursor-pointer shrink-0"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer */}
      {menuOpen && (
        <div className="lg:hidden border-t border-[#D5DDD6] dark:border-[#757761]/25 bg-white dark:bg-[#0B0E0C] shadow-xl">
          <nav
            aria-label="Mobile navigation"
            className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-1"
          >
            {navItems.map((item) =>
              item.isAnchor ? (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium text-[#111814] dark:text-[#F1F5EE] hover:bg-[#EDF1ED] dark:hover:bg-[#121815] transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium text-[#111814] dark:text-[#F1F5EE] hover:bg-[#EDF1ED] dark:hover:bg-[#121815] transition-colors"
                >
                  {item.label}
                </Link>
              )
            )}

            <div className="pt-2 mt-1 border-t border-[#E4EAE4] dark:border-[#757761]/20 sm:hidden">
              <Link
                href={ctaHref}
                onClick={() => setMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#f7fe72] hover:bg-[#e7ee62] text-[#0B0E0C] transition-colors"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

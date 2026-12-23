"use client";

import React, { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";

interface ThemeToggleGlideProps {
  className?: string;
  size?: "sm" | "md";
}

// React 19 recommended hydration-safe mount helper
const emptySubscribe = () => () => {};
function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function ThemeToggleGlide({ className = "", size = "sm" }: ThemeToggleGlideProps) {
  const isClient = useIsClient();
  const { theme, setTheme } = useTheme();

  const options = [
    { id: "system", label: "System", icon: Monitor },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "light", label: "Light", icon: Sun },
  ] as const;

  const currentTheme = isClient ? (theme || "light") : "light";
  const activeIndex = options.findIndex((opt) => opt.id === currentTheme);
  const safeIndex = activeIndex >= 0 ? activeIndex : 2;

  // Direct and deterministic theme switch handler
  const handleSelect = (selectedTheme: "system" | "dark" | "light") => {
    setTheme(selectedTheme);

    if (typeof window !== "undefined" && typeof document !== "undefined") {
      const root = document.documentElement;
      let isDark = false;

      if (selectedTheme === "dark") {
        isDark = true;
      } else if (selectedTheme === "light") {
        isDark = false;
      } else {
        isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      }

      if (isDark) {
        root.classList.add("dark");
        root.classList.remove("light");
        root.setAttribute("data-theme", "dark");
      } else {
        root.classList.remove("dark");
        root.classList.add("light");
        root.setAttribute("data-theme", "light");
      }

      try {
        localStorage.setItem("theme", selectedTheme);
      } catch {
        // ignore storage errors in restricted contexts
      }
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label="Theme mode selector"
      className={`relative inline-grid grid-cols-3 items-center p-0.5 rounded-[2px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] select-none transition-colors ${
        size === "sm" ? "w-52 sm:w-60 h-8" : "w-60 sm:w-68 h-9"
      } ${className}`}
    >
      <div
        className="absolute top-0.5 bottom-0.5 rounded-[1px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] transition-transform duration-200 ease-out pointer-events-none"
        style={{
          width: "calc(33.333% - 1.33px)",
          left: "2px",
          transform: `translateX(${safeIndex * 100}%)`,
        }}
      />

      {options.map((opt) => {
        const Icon = opt.icon;
        const isActive = currentTheme === opt.id;

        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={`${opt.label} theme`}
            title={`Switch to ${opt.label} theme`}
            onClick={() => handleSelect(opt.id)}
            className={`relative z-10 flex items-center justify-center gap-1.5 rounded-[1px] font-medium transition-colors cursor-pointer ${
              isActive
                ? "text-[var(--text-primary)] font-semibold"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            } ${size === "sm" ? "text-[11px] h-7" : "text-xs h-8"}`}
          >
            <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-[var(--accent-brand)]" : ""}`} />
            <span className="font-mono text-[10px] tracking-wide">
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function ThemeToggleQuick({
  className = "",
  showLabel = false,
}: {
  className?: string;
  showLabel?: boolean;
}) {
  const isClient = useIsClient();
  const { theme, setTheme, resolvedTheme } = useTheme();

  const isDark = isClient
    ? (resolvedTheme ?? theme) === "dark"
    : false;

  const toggle = () => {
    const nextTheme = isDark ? "light" : "dark";
    setTheme(nextTheme);

    if (typeof window !== "undefined" && typeof document !== "undefined") {
      const root = document.documentElement;
      if (nextTheme === "dark") {
        root.classList.add("dark");
        root.classList.remove("light");
        root.setAttribute("data-theme", "dark");
      } else {
        root.classList.remove("dark");
        root.classList.add("light");
        root.setAttribute("data-theme", "light");
      }
      try {
        localStorage.setItem("theme", nextTheme);
      } catch {
        // ignore
      }
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-none border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)] ${
        showLabel ? "px-3 py-2 text-xs font-medium min-h-[38px]" : "w-9 h-9"
      } bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--text-primary)] ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 shrink-0 text-[var(--accent-brand)]" />
          {showLabel && <span>Light</span>}
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 shrink-0 text-[var(--text-primary)]" />
          {showLabel && <span>Dark</span>}
        </>
      )}
    </button>
  );
}

export default ThemeToggleGlide;

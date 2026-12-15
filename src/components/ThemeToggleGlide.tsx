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

  const currentTheme = isClient ? (theme || "dark") : "dark";
  const activeIndex = options.findIndex((opt) => opt.id === currentTheme);
  const safeIndex = activeIndex >= 0 ? activeIndex : 1;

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
      className={`relative inline-grid grid-cols-3 items-center p-1 rounded-full bg-[#EAEFEA] dark:bg-[#121815] border border-[#757761]/35 shadow-inner select-none transition-colors ${
        size === "sm" ? "w-52 sm:w-60 h-8" : "w-60 sm:w-68 h-9"
      } ${className}`}
    >
      {/* Smooth Sliding Glide Pill Indicator with Brand Theme Colors */}
      <div
        className="absolute top-1 bottom-1 rounded-full bg-[#121815] dark:bg-gradient-to-r dark:from-[#f7fe72] dark:to-[#f4e76e] shadow-md transition-transform duration-300 ease-out pointer-events-none"
        style={{
          width: "calc(33.333% - 2.66px)",
          left: "1.33px",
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
            className={`relative z-10 flex items-center justify-center gap-1.5 rounded-full font-bold transition-all cursor-pointer ${
              isActive
                ? "text-white dark:text-[#0B0E0C] font-black drop-shadow-xs"
                : "text-[#505445] hover:text-[#121815] dark:text-[#CBD2C7] dark:hover:text-[#f7fe72]"
            } ${size === "sm" ? "text-[11px] h-6" : "text-xs h-7"}`}
          >
            <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-white dark:text-[#0B0E0C]" : ""}`} />
            <span className="font-mono text-[10px] uppercase tracking-wider">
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
    : true;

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
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
        showLabel ? "px-3 py-2 text-xs font-semibold" : "p-2"
      } bg-[#EDF1ED] hover:bg-[#E2E8E2] border-[#C9D3CB] text-[#111814] dark:bg-[#121815] dark:hover:bg-[#19221C] dark:border-[#757761]/35 dark:text-[#f7fe72] ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 shrink-0" />
          {showLabel && <span>Light Mode</span>}
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 shrink-0" />
          {showLabel && <span>Dark Mode</span>}
        </>
      )}
    </button>
  );
}

export default ThemeToggleGlide;

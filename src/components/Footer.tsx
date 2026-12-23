"use client";

import React from "react";
import Link from "next/link";
import UchitatvamLogo from "./UchitatvamLogo";
import { PWAInstallButton } from "./PWAInstallButton";

export default function Footer() {
  return (
    <footer className="bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] border-t border-[var(--border-hairline)] dark:border-[var(--border-hairline)] pt-14 pb-12 text-[#262A21] dark:text-[var(--text-secondary)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[var(--border-hairline)]">
          
          {/* Brand Column (Top Left of Footer) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <UchitatvamLogo size="md" variant="dark" subtext="Appropriateness" />
              
            </div>

            <p className="text-xs sm:text-sm text-[#505445] dark:text-[var(--text-secondary)] leading-relaxed max-w-sm">
              Science-backed longevity, hybrid strength protocols, and restorative recovery engineered for everyday human performance.
            </p>

            <div className="pt-2">
              <span className="text-xs font-semibold text-[var(--accent-brand)] dark:text-[var(--accent-brand)] uppercase tracking-wider block mb-2 font-mono">
                Seamless Wearable Biomarker Sync
              </span>
              <div className="flex flex-wrap gap-2 text-xs font-semibold text-[var(--text-primary)] dark:text-[var(--text-secondary)]">
                {["Apple Health", "WHOOP 4.0", "Garmin Connect", "Oura Ring Gen3", "Polar"].map((device) => (
                  <span
                    key={device}
                    className="px-2.5 py-1 rounded-md bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-[11px] text-[var(--text-primary)] dark:text-[var(--text-primary)] shadow-xs"
                  >
                    {device}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Links Column 1: Protocols */}
          <div>
            <h4 className="text-xs font-bold text-[var(--text-primary)] dark:text-white uppercase tracking-wider mb-4 font-mono">
              Strength &amp; Protocols
            </h4>
            <ul className="space-y-2.5 text-xs text-[#505445] dark:text-[var(--text-secondary)] font-medium">
              <li><a href="#programs" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Adaptive Hypertrophy</a></li>
              <li><a href="#programs" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Olympic Barbell Lifts</a></li>
              <li><a href="#programs" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Home Dumbbell Circuits</a></li>
              <li><a href="#programs" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Progressive Overload Scheme</a></li>
              <li><a href="#programs" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Velocity-Based Training</a></li>
            </ul>
          </div>

          {/* Links Column 2: Recovery */}
          <div>
            <h4 className="text-xs font-bold text-[var(--text-primary)] dark:text-white uppercase tracking-wider mb-4 font-mono">
              Sleep &amp; Recovery
            </h4>
            <ul className="space-y-2.5 text-xs text-[#505445] dark:text-[var(--text-secondary)] font-medium">
              <li><a href="#recovery" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Circadian Phase Tuning</a></li>
              <li><a href="#recovery" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Box Breathwork Protocol</a></li>
              <li><a href="#recovery" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Sauna &amp; Cold Plunge Logs</a></li>
              <li><a href="#nutrition" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Metabolic Nutrient Timing</a></li>
              <li><a href="#nutrition" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Electrolyte Partitioning</a></li>
            </ul>
          </div>

          {/* Links Column 3: Platform */}
          <div>
            <h4 className="text-xs font-bold text-[var(--text-primary)] dark:text-white uppercase tracking-wider mb-4 font-mono">
              Specialists &amp; Trust
            </h4>
            <ul className="space-y-2.5 text-xs text-[#505445] dark:text-[var(--text-secondary)] font-medium">
              <li><a href="#coaches" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Board Certified Coaches</a></li>
              <li><Link href="/weight-guide" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Weight by Height &amp; Age (kg)</Link></li>
              <li><Link href="/ideal-ages" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Ideal Ages Atlas (1–120)</Link></li>
              <li><Link href="/balanced-diet" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Balanced Diet Meals (M / F)</Link></li>
              <li><Link href="/leaderboards" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Member Leaderboard</Link></li>
              <li><Link href="/rewards" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Digital Rewards &amp; Perks</Link></li>
              <li><a href="#community" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">Peer Support Network</a></li>
              <li><Link href="/admin" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors text-[11px] font-mono font-semibold text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">Admin Control Center →</Link></li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-[#505445] dark:text-[var(--text-secondary)]">
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left flex-wrap">
            <p>© 2026 Uchitatvam Inc. All rights reserved.</p>
            <span className="hidden sm:inline text-[var(--text-secondary)]/40">•</span>
            <span className="text-[11px] font-mono text-[#505445] dark:text-[var(--text-secondary)]">Theme: Auto (System)</span>
            <span className="hidden sm:inline text-[var(--text-secondary)]/40">•</span>
            <PWAInstallButton variant="pill" className="text-xs" />
          </div>
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center">
            <Link href="/privacy" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">
              Terms of Service
            </Link>
            <Link href="/privacy#section-6" className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors">
              Biometric Security
            </Link>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.dispatchEvent(new CustomEvent("open-cookie-preferences"));
                }
              }}
              className="hover:text-[var(--text-primary)] dark:hover:text-[var(--accent-brand)] transition-colors cursor-pointer"
            >
              Cookie Preferences
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}

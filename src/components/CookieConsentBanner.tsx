"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";

interface CookiePreferences {
  essential: boolean;
  biometrics: boolean;
  localKirana: boolean;
  analytics: boolean;
  timestamp: string;
}

const STORAGE_KEY = "uchitatvam_cookie_consent_v1";

export default function CookieConsentBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [prefs, setPrefs] = useState<CookiePreferences>({
    essential: true,
    biometrics: true,
    localKirana: true,
    analytics: false,
    timestamp: "",
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) {
          setIsVisible(true);
        } else {
          const parsed = JSON.parse(saved);
          setPrefs(parsed);
        }
      } catch {
        setIsVisible(true);
      }
    }, 700);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleOpen = () => {
      setIsVisible(true);
      setShowPreferences(true);
    };
    window.addEventListener("open-cookie-preferences", handleOpen);
    return () => window.removeEventListener("open-cookie-preferences", handleOpen);
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showPreferences) {
        setShowPreferences(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isVisible, showPreferences]);

  const saveConsent = (updatedPrefs: CookiePreferences) => {
    const record = {
      ...updatedPrefs,
      essential: true,
      timestamp: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch (e) {
      console.warn("Could not save cookie preferences", e);
    }
    setPrefs(record);
    setIsVisible(false);
    setShowPreferences(false);
  };

  const handleAcceptAll = () => {
    saveConsent({
      essential: true,
      biometrics: true,
      localKirana: true,
      analytics: true,
      timestamp: "",
    });
  };

  const handleRejectNonEssential = () => {
    saveConsent({
      essential: true,
      biometrics: false,
      localKirana: false,
      analytics: false,
      timestamp: "",
    });
  };

  const handleSavePreferences = () => {
    saveConsent(prefs);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          role="region"
          aria-label="Cookie consent and privacy preferences"
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-16 md:bottom-0 inset-x-0 z-50 p-3 sm:p-5 pointer-events-none"
        >
          <div className="max-w-4xl mx-auto w-full pointer-events-auto">
            <div className="bento-grid grid-cols-1 bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_12px_40px_rgba(31,30,28,0.10)]">
              {!showPreferences ? (
                <div className="bento-cell p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-[var(--text-secondary)]">
                      <span className="font-medium text-[var(--accent-brand)]">
                        Privacy &amp; cookies
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Uchitatvam</span>
                    </div>
                    <p className="text-[13px] sm:text-[14px] text-[var(--text-primary)] leading-relaxed">
                      We use essential cookies for sign-in and theme state, plus optional local
                      storage for wearable metrics and nearby mandi suggestions. Your health data
                      is never sold.
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[var(--text-secondary)]">
                      <Link
                        href="/privacy"
                        className="underline underline-offset-4 decoration-[var(--border-hairline)] hover:text-[var(--text-primary)] hover:decoration-[var(--accent-brand)] transition-colors"
                      >
                        Privacy policy
                      </Link>
                      <span aria-hidden="true">·</span>
                      <Link
                        href="/terms"
                        className="underline underline-offset-4 decoration-[var(--border-hairline)] hover:text-[var(--text-primary)] hover:decoration-[var(--accent-brand)] transition-colors"
                      >
                        Terms
                      </Link>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => setShowPreferences(true)}
                        className="underline underline-offset-4 decoration-[var(--border-hairline)] hover:text-[var(--text-primary)] hover:decoration-[var(--accent-brand)] transition-colors cursor-pointer"
                      >
                        Customize preferences
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={handleRejectNonEssential}
                      className="flex-1 md:flex-none h-10 px-4 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[13px] font-medium text-[var(--text-primary)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
                    >
                      Essential only
                    </button>
                    <button
                      type="button"
                      onClick={handleAcceptAll}
                      className="flex-1 md:flex-none h-10 px-5 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
                    >
                      Accept all
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bento-cell max-h-[82vh] overflow-y-auto">
                  <div className="px-5 sm:px-7 py-5 border-b border-[var(--border-hairline)] flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                      <p className="text-[12px] text-[var(--text-secondary)]">
                        Storage preferences
                      </p>
                      <h3 className="font-heading text-[17px] font-semibold text-[var(--text-primary)]">
                        Cookie &amp; local data controls
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPreferences(false)}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-none border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer shrink-0"
                      aria-label="Close preferences view"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="divide-y divide-[var(--border-hairline)]">
                    {/* Strictly Necessary */}
                    <div className="px-5 sm:px-7 py-4 flex items-start justify-between gap-5">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 text-[13px]">
                          <span className="font-medium text-[var(--text-primary)]">
                            Strictly necessary
                          </span>
                          <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                            Always active
                          </span>
                        </div>
                        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                          Required for sign-in sessions, CSRF protection, and saved light or dark
                          theme selection.
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-[var(--accent-positive)] shrink-0 pt-0.5">
                        On
                      </span>
                    </div>

                    {/* Biometric Sync */}
                    <div className="px-5 sm:px-7 py-4 flex items-start justify-between gap-5">
                      <div className="space-y-1">
                        <span className="block text-[13px] font-medium text-[var(--text-primary)]">
                          Wearable biometric sync
                        </span>
                        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                          Keeps heart-rate, HRV, and sleep calibration values in local browser
                          memory for live meal-box adjustments.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrefs((p) => ({ ...p, biometrics: !p.biometrics }))}
                        aria-label="Toggle wearable biometrics synchronization"
                        aria-pressed={prefs.biometrics}
                        className={`shrink-0 h-8 min-w-[60px] px-2.5 border rounded-none font-mono text-[11px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)] ${
                          prefs.biometrics
                            ? "bg-[var(--accent-brand-subtle)] border-[var(--accent-brand-border)] text-[var(--accent-brand)] font-medium"
                            : "bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {prefs.biometrics ? "On" : "Off"}
                      </button>
                    </div>

                    {/* Local Kirana */}
                    <div className="px-5 sm:px-7 py-4 flex items-start justify-between gap-5">
                      <div className="space-y-1">
                        <span className="block text-[13px] font-medium text-[var(--text-primary)]">
                          Local mandi &amp; vendor mapping
                        </span>
                        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                          Remembers your regional market preference to match seasonal produce and
                          whole-food protein costs.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrefs((p) => ({ ...p, localKirana: !p.localKirana }))}
                        aria-label="Toggle local kirana grocery cache"
                        aria-pressed={prefs.localKirana}
                        className={`shrink-0 h-8 min-w-[60px] px-2.5 border rounded-none font-mono text-[11px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)] ${
                          prefs.localKirana
                            ? "bg-[var(--accent-brand-subtle)] border-[var(--accent-brand-border)] text-[var(--accent-brand)] font-medium"
                            : "bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {prefs.localKirana ? "On" : "Off"}
                      </button>
                    </div>

                    {/* Analytics */}
                    <div className="px-5 sm:px-7 py-4 flex items-start justify-between gap-5">
                      <div className="space-y-1">
                        <span className="block text-[13px] font-medium text-[var(--text-primary)]">
                          Experience diagnostics
                        </span>
                        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                          Anonymous performance checks to catch rendering issues and slow pages.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrefs((p) => ({ ...p, analytics: !p.analytics }))}
                        aria-label="Toggle anonymous analytics"
                        aria-pressed={prefs.analytics}
                        className={`shrink-0 h-8 min-w-[60px] px-2.5 border rounded-none font-mono text-[11px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)] ${
                          prefs.analytics
                            ? "bg-[var(--accent-brand-subtle)] border-[var(--accent-brand-border)] text-[var(--accent-brand)] font-medium"
                            : "bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {prefs.analytics ? "On" : "Off"}
                      </button>
                    </div>
                  </div>

                  <div className="px-5 sm:px-7 py-4 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setShowPreferences(false)}
                      className="text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-hairline)] cursor-pointer"
                    >
                      Back
                    </button>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={handleRejectNonEssential}
                        className="flex-1 sm:flex-none h-9 px-4 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[12px] font-medium text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Essential only
                      </button>
                      <button
                        type="button"
                        onClick={handleSavePreferences}
                        className="flex-1 sm:flex-none h-9 px-4 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Save preferences
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

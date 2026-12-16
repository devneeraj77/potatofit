"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Mail,
  SlidersHorizontal,
  Watch,
} from "lucide-react";
import PrecisionNavbar from "@/components/PrecisionNavbar";
import BiometricFuelStudio from "@/components/BiometricFuelStudio";
import BiometricTelemetryGrid from "@/components/BiometricTelemetryGrid";
import BookingModal from "@/components/BookingModal";
import SignInModal from "@/components/SignInModal";
import GuidedSessionModal from "@/components/GuidedSessionModal";
import DashboardView from "@/components/DashboardView";
import type { Coach } from "@/components/CoachesGrid";
import {
  WEARABLE_SOURCES,
  calculateAthleteMacros,
  type ActivityTier,
  type AthleteGoal,
  type WearableSource,
} from "@/lib/precision-fuel-data";

export default function Home() {
  const [viewMode, setViewMode] = useState<"landing" | "dashboard">("landing");

  // Quick-Calibrator state (shared across Hero, Studio, Telemetry Grid & Mobile Bar)
  const [goal, setGoal] = useState<AthleteGoal>("lean_gain");
  const [weightKg, setWeightKg] = useState(74);
  const [heightCm, setHeightCm] = useState(176);
  const [activity, setActivity] = useState<ActivityTier>("high_volume");

  // Connected Wearables state (Google Fit + Garmin active by default -> 640 kcal baseline burn)
  const [connectedWearables, setConnectedWearables] = useState<
    WearableSource["id"][]
  >(["google_fit", "garmin"]);

  // Lead-capture state
  const [leadContact, setLeadContact] = useState("");
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);

  // Modals
  const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);
  const [isGuidedSessionOpen, setIsGuidedSessionOpen] = useState(false);
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);

  const wearableBurnKcal = useMemo(
    () =>
      WEARABLE_SOURCES.filter((w) => connectedWearables.includes(w.id)).reduce(
        (acc, w) => acc + w.activeBurnDelta,
        0
      ),
    [connectedWearables]
  );

  // Adjust relative to 640 kcal baseline so toggling wearables visibly adapts calorie/carb targets
  const wearableDeltaFromBaseline = wearableBurnKcal - 640;

  const calibratedMacros = useMemo(
    () =>
      calculateAthleteMacros(
        { goal, weightKg, heightCm, activity },
        wearableDeltaFromBaseline
      ),
    [goal, weightKg, heightCm, activity, wearableDeltaFromBaseline]
  );

  const toggleWearable = (id: WearableSource["id"]) => {
    setConnectedWearables((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToFuelEngine = () => scrollToId("fuel-engine");

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = leadContact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned);
    const isPhone = /^[+\d][\d\s-]{8,16}$/.test(cleaned);

    if (!isEmail && !isPhone) {
      setLeadError("Enter a valid email address or 10-digit WhatsApp number.");
      return;
    }
    setLeadError(null);
    setLeadSubmitted(true);
    setLeadContact("");
  };

  if (viewMode === "dashboard") {
    return (
      <DashboardView
        onBackToHome={() => setViewMode("landing")}
        onOpenGuidedSession={() => setIsGuidedSessionOpen(true)}
      />
    );
  }

  const syncLabel =
    connectedWearables.length > 0
      ? "GOOGLE FIT / WATCH READY"
      : "CONNECT WEARABLE";

  return (
    <div className="min-h-screen overflow-x-clip flex flex-col bg-[#F5F7F5] dark:bg-[#090C0A] text-[#111814] dark:text-[#F8FAFC] selection:bg-[#FACC15] selection:text-[#090C0A] pb-20 md:pb-0 transition-colors">
      {/* 2. Sticky Navigation Header */}
      <PrecisionNavbar
        syncReadyLabel={syncLabel}
        onOpenSignIn={() => setIsSignInModalOpen(true)}
        onStartFuelPlan={scrollToFuelEngine}
        onOpenDashboard={() => setViewMode("dashboard")}
      />

      <main className="flex-1 min-w-0">
        {/* 3. Hero Section — Action-First Biometric Entry (12-Column Asymmetric Split) */}
        <section
          aria-labelledby="hero-heading"
          className="max-w-7xl mx-auto py-10 sm:py-14 px-4 sm:px-6 border-b border-[#D5DDD6] dark:border-[#1E2923]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left 7 Columns */}
            <div className="lg:col-span-7 min-w-0 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <p className="font-mono text-xs tracking-wider text-emerald-700 dark:text-[#10B981]">
                  [SYS.01 {"//"} ATHLETIC NUTRITION &amp; BIOMETRIC TELEMETRY]
                </p>

                <h1
                  id="hero-heading"
                  className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#111814] dark:text-[#F8FAFC] leading-[1.05]"
                >
                  Fuel Your Performance The{" "}
                  <span className="text-[#854D0E] dark:text-[#FACC15]">Uchitatvam</span> Way.
                </h1>

                <p className="text-sm sm:text-base text-[#37413B] dark:text-[#CBD5E1] max-w-2xl leading-relaxed">
                  Sync your smartwatch recovery data or enter your body metrics
                  to generate calibrated daily Indian meal boxes and macro
                  targets.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={scrollToFuelEngine}
                    className="inline-flex items-center gap-2 bg-[#FACC15] hover:bg-[#EAB308] text-[#090C0A] px-6 py-3.5 rounded-sm text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Start Fuel Plan</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToId("wearable-sync")}
                    className="inline-flex items-center gap-2 bg-white dark:bg-transparent hover:bg-[#EDF1ED] dark:hover:bg-[#111613] text-[#111814] dark:text-[#F8FAFC] border border-[#C9D3CB] dark:border-[#1E2923] hover:border-[#854D0E]/50 dark:hover:border-[#FACC15]/60 px-6 py-3.5 rounded-sm text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Watch className="w-4 h-4 text-emerald-700 dark:text-[#10B981]" />
                    <span>Sync Wearable</span>
                  </button>
                </div>
              </div>

              {/* 3-Item Trust Strip */}
              <div className="pt-6 border-t border-[#D5DDD6] dark:border-[#1E2923] grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  "130g+ Daily Protein Options",
                  "Live Google Fit & Smartwatch Sync",
                  "Zero Guesswork Macros",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 text-sm text-[#37413B] dark:text-[#CBD5E1]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-[#10B981] shrink-0" />
                    <span className="font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 5 Columns — Interactive Quick-Calibrator Card */}
            <div className="lg:col-span-5 min-w-0 bg-white dark:bg-[#111613] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm p-5 sm:p-6 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#D5DDD6] dark:border-[#1E2923]">
                  <div className="flex items-center gap-2 min-w-0">
                    <SlidersHorizontal className="w-4 h-4 text-[#854D0E] dark:text-[#FACC15] shrink-0" />
                    <h2 className="text-sm font-bold uppercase tracking-wide text-[#111814] dark:text-[#F8FAFC] truncate">
                      Quick Macro Calibrator
                    </h2>
                  </div>
                  <span className="font-mono text-[11px] text-emerald-700 dark:text-[#10B981] shrink-0">
                    LIVE ENGINE
                  </span>
                </div>

                {/* Goal Selector */}
                <div className="space-y-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-[#58645C] dark:text-[#94A3B8] block">
                    01. Primary Performance Goal
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "lean_gain", label: "Lean Muscle Gain" },
                        { id: "endurance", label: "Endurance / Run" },
                        { id: "fat_cut", label: "Fat Cut" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setGoal(item.id)}
                        className={`px-2.5 py-2.5 rounded-sm text-xs font-bold border transition-colors cursor-pointer text-center ${
                          goal === item.id
                            ? "bg-[#FACC15] text-[#090C0A] border-[#FACC15]"
                            : "bg-[#EDF1ED] dark:bg-[#090C0A] text-[#37413B] dark:text-[#CBD5E1] border-[#D5DDD6] dark:border-[#1E2923] hover:border-[#854D0E]/50 dark:hover:border-[#334155]"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Weight (kg) & Height (cm) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <label htmlFor="calc-weight" className="text-[#58645C] dark:text-[#94A3B8]">
                        WEIGHT (KG)
                      </label>
                      <span className="text-[#111814] dark:text-[#F8FAFC] font-bold tabular-nums">
                        {weightKg} kg
                      </span>
                    </div>
                    <input
                      id="calc-weight"
                      type="range"
                      min={45}
                      max={120}
                      value={weightKg}
                      onChange={(e) => setWeightKg(Number(e.target.value))}
                      className="w-full accent-[#854D0E] dark:accent-[#FACC15] cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <label htmlFor="calc-height" className="text-[#58645C] dark:text-[#94A3B8]">
                        HEIGHT (CM)
                      </label>
                      <span className="text-[#111814] dark:text-[#F8FAFC] font-bold tabular-nums">
                        {heightCm} cm
                      </span>
                    </div>
                    <input
                      id="calc-height"
                      type="range"
                      min={145}
                      max={205}
                      value={heightCm}
                      onChange={(e) => setHeightCm(Number(e.target.value))}
                      className="w-full accent-[#854D0E] dark:accent-[#FACC15] cursor-pointer"
                    />
                  </div>
                </div>

                {/* Daily Activity Level */}
                <div className="space-y-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-[#58645C] dark:text-[#94A3B8] block">
                    02. Daily Activity Level
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "moderate", label: "Moderate (4×/wk)" },
                        { id: "high_volume", label: "High Volume" },
                        { id: "two_a_day", label: "Two-a-Day" },
                      ] as const
                    ).map((tier) => (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setActivity(tier.id)}
                        className={`px-2 py-2 rounded-sm text-xs font-semibold border transition-colors cursor-pointer ${
                          activity === tier.id
                            ? "bg-emerald-50 dark:bg-[#141E18] text-emerald-800 dark:text-[#10B981] border-emerald-600/60 dark:border-[#10B981]/60"
                            : "bg-[#EDF1ED] dark:bg-[#090C0A] text-[#58645C] dark:text-[#94A3B8] border-[#D5DDD6] dark:border-[#1E2923] hover:text-[#111814] dark:hover:text-[#F8FAFC]"
                        }`}
                      >
                        {tier.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Instant Target Readout + Generate CTA */}
              <div className="pt-4 border-t border-[#D5DDD6] dark:border-[#1E2923] space-y-3">
                <div className="bg-[#EDF1ED] dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] p-3.5 rounded-sm font-mono text-xs tabular-nums">
                  <span className="text-[#58645C] dark:text-[#94A3B8] block mb-1">
                    LIVE CALIBRATED OUTPUT
                  </span>
                  <p className="text-[#111814] dark:text-[#F8FAFC] font-bold leading-relaxed">
                    TARGET:{" "}
                    <span className="text-[#854D0E] dark:text-[#FACC15]">
                      {calibratedMacros.kcal.toLocaleString()} KCAL
                    </span>{" "}
                    •{" "}
                    <span className="text-emerald-700 dark:text-[#10B981]">
                      {calibratedMacros.proteinG}G PROTEIN
                    </span>{" "}
                    • {calibratedMacros.carbsG}G CARBS
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToId("meal-box")}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#FACC15] hover:bg-[#EAB308] text-[#090C0A] px-5 py-3 rounded-sm text-sm font-bold transition-colors cursor-pointer"
                >
                  <span>Generate My Meal Box</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Unified Biometric Sync & AI Meal Box Studio */}
        <BiometricFuelStudio
          calibratedMacros={calibratedMacros}
          connectedWearables={connectedWearables}
          onToggleWearable={toggleWearable}
          onOpenDashboard={() => setViewMode("dashboard")}
        />

        {/* 5, 6, 7. Comparison Matrix + 2x2 Telemetry Grid + Certified Coaches */}
        <BiometricTelemetryGrid
          weightKg={weightKg}
          calibratedMacros={calibratedMacros}
          onBookCoach={(coach) => setSelectedCoach(coach)}
        />

        {/* 8A. Compact Action-Driven Lead-Capture Strip */}
        <section
          aria-labelledby="blueprint-heading"
          className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-b border-[#D5DDD6] dark:border-[#1E2923]"
        >
          <div className="bg-white dark:bg-[#111613] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <p className="font-mono text-xs uppercase tracking-wider text-emerald-700 dark:text-[#10B981]">
                FREE ATHLETE PDF &amp; MACRO PROTOCOL
              </p>
              <h2
                id="blueprint-heading"
                className="text-xl sm:text-2xl font-bold text-[#111814] dark:text-[#F8FAFC]"
              >
                Get Your Free 7-Day High-Protein Indian Athlete Blueprint
              </h2>
              <p className="text-sm text-[#37413B] dark:text-[#CBD5E1]">
                Includes exact raw-weight grocery lists, vegetarian &amp;
                non-veg 135g+ protein recipes, and race-day hydration charts.
              </p>
            </div>

            <div className="w-full lg:w-auto lg:min-w-[380px] min-w-0">
              {leadSubmitted ? (
                <div className="flex items-center gap-2.5 p-4 bg-emerald-50 dark:bg-[#090C0A] border border-emerald-600/40 dark:border-[#10B981]/50 rounded-sm text-sm text-emerald-800 dark:text-[#10B981] font-mono">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    Blueprint dispatched. Check your inbox or WhatsApp.
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleLeadSubmit}
                  className="space-y-2"
                  noValidate
                >
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Mail className="w-4 h-4 text-[#58645C] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <label htmlFor="blueprint-contact" className="sr-only">
                        Email or WhatsApp number
                      </label>
                      <input
                        id="blueprint-contact"
                        type="text"
                        value={leadContact}
                        onChange={(e) => setLeadContact(e.target.value)}
                        placeholder="Email or WhatsApp (+91...)"
                        className="w-full pl-10 pr-4 py-3 bg-[#F5F7F5] dark:bg-[#090C0A] border border-[#C9D3CB] dark:border-[#1E2923] focus:border-[#854D0E] dark:focus:border-[#FACC15] focus:outline-none rounded-sm text-sm text-[#111814] dark:text-[#F8FAFC] placeholder:text-[#64748B]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-6 py-3 bg-[#FACC15] hover:bg-[#EAB308] text-[#090C0A] rounded-sm text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Send Blueprint →
                    </button>
                  </div>
                  {leadError && (
                    <p className="text-xs font-mono text-amber-700 dark:text-amber-400">
                      {leadError}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* 8B. Clean 4-Column Footer */}
      <footer className="bg-[#EDF1ED] dark:bg-[#090C0A] text-[#58645C] dark:text-[#94A3B8] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-b border-[#D5DDD6] dark:border-[#1E2923]">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Image
                src="/universal-uchi-logo.svg"
                alt="Uchitatvam"
                width={26}
                height={26}
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-contain"
              />
              <span className="font-mono text-sm font-bold tracking-wider text-[#111814] dark:text-[#F8FAFC]">
                UCHITATVAM
              </span>
            </div>
            <p className="text-sm text-[#58645C] dark:text-[#94A3B8] leading-relaxed">
              Precision athletic fuel and biometric telemetry built for Indian
              athletes, runners, and strength lifters.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111814] dark:text-[#F8FAFC]">
              Platform
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="#fuel-engine"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Biometric Fuel Engine
                </a>
              </li>
              <li>
                <a
                  href="#meal-box"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Daily Meal Box Studio
                </a>
              </li>
              <li>
                <a
                  href="#biometrics"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Telemetry &amp; Streaks
                </a>
              </li>
              <li>
                <a
                  href="#coaches"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Certified Coaches
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111814] dark:text-[#F8FAFC]">
              Reference Tools
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/bmi-meter"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Precision BMI Meter
                </Link>
              </li>
              <li>
                <Link
                  href="/balanced-diet"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Balanced Diet Meals (M / F)
                </Link>
              </li>
              <li>
                <Link
                  href="/weight-guide"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Weight by Height &amp; Age (kg)
                </Link>
              </li>
              <li>
                <Link
                  href="/ideal-ages"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Ideal Ages Atlas (1–120)
                </Link>
              </li>
              <li>
                <Link
                  href="/budget-planner"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Budget Planner (Personal / Family / Batch)
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111814] dark:text-[#F8FAFC]">
              Account &amp; Trust
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/dashboard"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Athlete Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/rewards"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Fuel Vouchers &amp; Perks
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Privacy &amp; Biometric Security
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-[#58645C] dark:text-[#64748B]">
          <p>© 2026 Uchitatvam Biometrics Inc. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="hover:text-[#854D0E] dark:hover:text-[#FACC15] transition-colors">
              Admin Operations
            </Link>
            <span>·</span>
            <span>Precision Indian Athletic Fuel</span>
          </div>
        </div>
      </footer>

      {/* 8C. Mobile-Only Sticky Telemetry Bottom Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#090C0A]/95 backdrop-blur-md border-t border-[#D5DDD6] dark:border-[#1E2923] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="font-mono text-xs tabular-nums min-w-0">
          <span className="text-[#58645C] dark:text-[#94A3B8] block text-[10px]">
            LIVE TARGET
          </span>
          <span className="text-[#111814] dark:text-[#F8FAFC] font-bold">
            {calibratedMacros.kcal.toLocaleString()} kcal •{" "}
            <span className="text-emerald-700 dark:text-[#10B981]">
              {calibratedMacros.proteinG}g P
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={scrollToFuelEngine}
          className="px-4 py-2 bg-[#FACC15] hover:bg-[#EAB308] text-[#090C0A] rounded-sm text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Build Plan
        </button>
      </div>

      {/* Existing Modals */}
      <BookingModal
        coach={selectedCoach}
        isOpen={!!selectedCoach}
        onClose={() => setSelectedCoach(null)}
      />

      <SignInModal
        isOpen={isSignInModalOpen}
        onClose={() => setIsSignInModalOpen(false)}
        onOpenDashboard={() => setViewMode("dashboard")}
      />

      <GuidedSessionModal
        isOpen={isGuidedSessionOpen}
        onClose={() => setIsGuidedSessionOpen(false)}
      />
    </div>
  );
}

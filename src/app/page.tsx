"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Minus, Plus } from "lucide-react";
import PrecisionNavbar from "@/components/PrecisionNavbar";
import BiometricFuelStudio from "@/components/BiometricFuelStudio";
import BiometricTelemetryGrid from "@/components/BiometricTelemetryGrid";
import BookingModal from "@/components/BookingModal";
import SignInModal from "@/components/SignInModal";
import GuidedSessionModal from "@/components/GuidedSessionModal";
import DashboardView from "@/components/DashboardView";
import UchitatvamLogo from "@/components/UchitatvamLogo";
import {
  FuelTelemetryProvider,
  useFuelTelemetry,
} from "@/components/FuelTelemetryContext";
import type { Coach } from "@/components/CoachesGrid";
import type { PrecisionCoach } from "@/lib/precision-fuel-data";

const GOALS = [
  { id: "lean_gain", label: "Lean Gain" },
  { id: "endurance", label: "Endurance" },
  { id: "fat_cut", label: "Fat Cut" },
] as const;

const VOLUMES = [
  { id: "moderate", label: "Moderate" },
  { id: "high_volume", label: "High Vol" },
  { id: "two_a_day", label: "Two-a-Day" },
] as const;

function UchitatvamHomeContent() {
  const router = useRouter();
  const { data: session } = useSession();
  const isLoggedIn = Boolean(session?.user?.email);
  const {
    goal,
    setGoal,
    weightKg,
    setWeightKg,
    heightCm,
    setHeightCm,
    activity,
    setActivity,
    calibratedMacros,
    connectedWearables,
    extraBurnKcal,
  } = useFuelTelemetry();

  const [briefingEmail, setBriefingEmail] = useState("");
  const [briefingError, setBriefingError] = useState("");
  const [briefingSubmitted, setBriefingSubmitted] = useState(false);

  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isGuidedOpen, setIsGuidedOpen] = useState(false);
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const [showDashboard, setShowDashboard] = useState(false);

  const handleStartFuelPlan = () => {
    document.getElementById("fuel-engine")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleJumpToMealBox = () => {
    document.getElementById("meal-box")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleBriefingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = briefingEmail.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setBriefingError("Enter a valid email address.");
      return;
    }
    setBriefingError("");
    setBriefingSubmitted(true);
    setBriefingEmail("");
  };

  const handleArrowCycle = <T extends string>(
    e: React.KeyboardEvent,
    items: readonly { id: T }[],
    current: T,
    onChange: (next: T) => void
  ) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const idx = items.findIndex((i) => i.id === current);
    const delta = e.key === "ArrowRight" ? 1 : -1;
    const nextIdx = (idx + delta + items.length) % items.length;
    onChange(items[nextIdx].id);
  };

  const totalMacroKcal = Math.max(
    1,
    calibratedMacros.proteinG * 4 +
      calibratedMacros.carbsG * 4 +
      calibratedMacros.fatsG * 9
  );
  const proteinPct = Math.round(((calibratedMacros.proteinG * 4) / totalMacroKcal) * 100);
  const carbsPct = Math.round(((calibratedMacros.carbsG * 4) / totalMacroKcal) * 100);
  const fatsPct = Math.max(0, 100 - proteinPct - carbsPct);

  if (showDashboard && isLoggedIn) {
    return (
      <>
        <DashboardView
          onBackToHome={() => setShowDashboard(false)}
          onOpenGuidedSession={() => setIsGuidedOpen(true)}
        />
        <GuidedSessionModal
          isOpen={isGuidedOpen}
          onClose={() => setIsGuidedOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors">
      <PrecisionNavbar
        onOpenSignIn={() => setIsSignInOpen(true)}
        onStartFuelPlan={handleStartFuelPlan}
        onOpenDashboard={() => router.push("/dashboard")}
      />

      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10 sm:space-y-14">
        {/* SECTION 1: Balanced Hairline Japanese Bento Hero + Live Calibrator */}
        <section aria-labelledby="hero-heading" className="bento-grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 Columns: Editorial Summary + Navigation Row */}
          <div className="bento-cell lg:col-span-7 flex flex-col justify-between">
            <div className="p-5 sm:p-7 lg:p-10 space-y-6">
              <p className="text-[12px] tracking-wide text-[var(--text-secondary)]">
                Indian Athletic Fuel · Biometric Nutrition Workspace
              </p>

              <h1
                id="hero-heading"
                className="font-heading font-semibold tracking-[-0.03em] leading-[1.08] text-[var(--text-primary)] text-[clamp(2.1rem,4vw,3.4rem)] max-w-2xl"
              >
                Calm, precise Indian nutrition synced to your daily biometrics.
              </h1>

              <p className="text-[15px] sm:text-[16px] text-[var(--text-secondary)] max-w-xl leading-[1.65]">
                Calibrate daily calories, protein, and hydration for your training
                block. Adjustments flow directly into raw-weight Indian meal boxes,
                wearable load charts, and monthly grocery budgets.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleJumpToMealBox}
                  className="h-11 px-6 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
                >
                  Open Meal Box Studio
                </button>
                <Link
                  href="/budget-planner"
                  className="h-11 px-5 inline-flex items-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] rounded-none text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
                >
                  Budget Planner
                </Link>
                <Link
                  href="/balanced-diet"
                  className="h-11 px-4 inline-flex items-center text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-hairline)] hover:decoration-[var(--accent-brand)] transition-colors whitespace-nowrap shrink-0"
                >
                  Balanced Diet (1–120)
                </Link>
                <Link
                  href="/bmi-meter"
                  className="h-11 px-4 inline-flex items-center text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-hairline)] hover:decoration-[var(--accent-brand)] transition-colors whitespace-nowrap shrink-0"
                >
                  BMI Meter
                </Link>
              </div>
            </div>

            {/* Bottom 3-Cell Hairline KPI Strip */}
            <dl className="grid grid-cols-3 gap-px bg-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
              <div className="bg-[var(--bg-surface)] p-5 sm:p-6">
                <dt className="text-[12px] text-[var(--text-secondary)]">
                  Verified nutrients
                </dt>
                <dd className="font-mono text-xl sm:text-2xl font-medium text-[var(--text-primary)] tabular-nums mt-1.5">
                  34+
                </dd>
              </div>
              <div className="bg-[var(--bg-surface)] p-5 sm:p-6">
                <dt className="text-[12px] text-[var(--text-secondary)]">
                  Lifespan atlas
                </dt>
                <dd className="font-mono text-xl sm:text-2xl font-medium text-[var(--text-primary)] tabular-nums mt-1.5">
                  1–120 yrs
                </dd>
              </div>
              <div className="bg-[var(--bg-surface)] p-5 sm:p-6">
                <dt className="text-[12px] text-[var(--text-secondary)]">
                  Wearable streams
                </dt>
                <dd className="font-mono text-xl sm:text-2xl font-medium text-[var(--accent-brand)] tabular-nums mt-1.5">
                  {connectedWearables.length}/4 active
                </dd>
              </div>
            </dl>
          </div>

          {/* Right 5 Columns: Live Quick Macro Calibrator */}
          <aside
            aria-label="Live macro calibrator"
            className="bento-cell lg:col-span-5 flex flex-col justify-between"
          >
            {/* Target Readout */}
            <div className="p-5 sm:p-7 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/55 flex items-end justify-between gap-4">
              <div>
                <p className="text-[12px] text-[var(--text-secondary)]">
                  Daily calibrated target
                </p>
                <p className="font-mono text-3xl sm:text-[34px] font-medium leading-none text-[var(--text-primary)] tabular-nums mt-2">
                  {calibratedMacros.kcal.toLocaleString()}
                  <span className="text-[13px] font-normal text-[var(--text-secondary)] ml-1.5">
                    kcal
                  </span>
                </p>
              </div>
              <p className="font-mono text-[12px] text-[var(--text-secondary)] tabular-nums text-right">
                +{extraBurnKcal} kcal load
              </p>
            </div>

            {/* Calibrator Controls */}
            <div className="p-5 sm:p-7 space-y-6 flex-1">
              {/* Training Goal */}
              <div className="space-y-2">
                <span className="block text-[12px] text-[var(--text-secondary)]">
                  Training goal
                </span>
                <div
                  role="radiogroup"
                  aria-label="Training goal"
                  onKeyDown={(e) => handleArrowCycle(e, GOALS, goal, setGoal)}
                  className="bento-grid grid-cols-3"
                >
                  {GOALS.map((item) => {
                    const active = goal === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setGoal(item.id)}
                        className={`min-h-[40px] px-2 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-brand)] ${
                          active
                            ? "bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] font-semibold"
                            : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/60"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weight & Height Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label
                      htmlFor="cal-weight"
                      className="text-[12px] text-[var(--text-secondary)]"
                    >
                      Weight
                    </label>
                    <div className="inline-flex items-center border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                      <button
                        type="button"
                        aria-label="Decrease weight by 1 kg"
                        onClick={() => setWeightKg(weightKg - 1)}
                        className="w-7 h-7 inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono text-[12px] px-2 tabular-nums text-[var(--text-primary)] min-w-[50px] text-center">
                        {weightKg} kg
                      </span>
                      <button
                        type="button"
                        aria-label="Increase weight by 1 kg"
                        onClick={() => setWeightKg(weightKg + 1)}
                        className="w-7 h-7 inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <input
                    id="cal-weight"
                    type="range"
                    min={40}
                    max={120}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="precision-slider"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label
                      htmlFor="cal-height"
                      className="text-[12px] text-[var(--text-secondary)]"
                    >
                      Height
                    </label>
                    <div className="inline-flex items-center border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                      <button
                        type="button"
                        aria-label="Decrease height by 1 cm"
                        onClick={() => setHeightCm(heightCm - 1)}
                        className="w-7 h-7 inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono text-[12px] px-2 tabular-nums text-[var(--text-primary)] min-w-[56px] text-center">
                        {heightCm} cm
                      </span>
                      <button
                        type="button"
                        aria-label="Increase height by 1 cm"
                        onClick={() => setHeightCm(heightCm + 1)}
                        className="w-7 h-7 inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <input
                    id="cal-height"
                    type="range"
                    min={140}
                    max={205}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="precision-slider"
                  />
                </div>
              </div>

              {/* Volume Tier */}
              <div className="space-y-2">
                <span className="block text-[12px] text-[var(--text-secondary)]">
                  Weekly volume
                </span>
                <div
                  role="radiogroup"
                  aria-label="Weekly volume"
                  onKeyDown={(e) => handleArrowCycle(e, VOLUMES, activity, setActivity)}
                  className="bento-grid grid-cols-3"
                >
                  {VOLUMES.map((tier) => {
                    const active = activity === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setActivity(tier.id)}
                        className={`min-h-[40px] px-2 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-brand)] ${
                          active
                            ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
                            : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/60"
                        }`}
                      >
                        {tier.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clean 4-Column Macro Readout */}
              <div className="pt-5 border-t border-[var(--border-hairline)] space-y-3">
                <div className="grid grid-cols-4 gap-3 font-mono">
                  <div>
                    <span className="text-[11px] text-[var(--accent-brand)] block">
                      Protein
                    </span>
                    <span className="text-[15px] font-medium tabular-nums text-[var(--text-primary)]">
                      {calibratedMacros.proteinG}g
                    </span>
                    <span className="block text-[11px] text-[var(--text-secondary)] tabular-nums">
                      {proteinPct}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[var(--text-secondary)] block">
                      Carbs
                    </span>
                    <span className="text-[15px] font-medium tabular-nums text-[var(--text-primary)]">
                      {calibratedMacros.carbsG}g
                    </span>
                    <span className="block text-[11px] text-[var(--text-secondary)] tabular-nums">
                      {carbsPct}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[var(--text-secondary)] block">
                      Fats
                    </span>
                    <span className="text-[15px] font-medium tabular-nums text-[var(--text-primary)]">
                      {calibratedMacros.fatsG}g
                    </span>
                    <span className="block text-[11px] text-[var(--text-secondary)] tabular-nums">
                      {fatsPct}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[var(--text-secondary)] block">
                      Water
                    </span>
                    <span className="text-[15px] font-medium tabular-nums text-[var(--text-primary)]">
                      {calibratedMacros.hydrationL}L
                    </span>
                    <span className="block text-[11px] text-[var(--text-secondary)]">
                      daily
                    </span>
                  </div>
                </div>

                <div className="w-full h-1 flex bg-[var(--bg-subtle)]" aria-hidden="true">
                  <div
                    className="h-full bg-[var(--accent-brand)] transition-all duration-200"
                    style={{ width: `${proteinPct}%` }}
                  />
                  <div
                    className="h-full bg-[var(--text-primary)] transition-all duration-200"
                    style={{ width: `${carbsPct}%` }}
                  />
                  <div
                    className="h-full bg-[var(--text-secondary)]/55 transition-all duration-200"
                    style={{ width: `${fatsPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Footer Action Row */}
            <div className="px-5 sm:px-7 py-3.5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <button
                type="button"
                onClick={() => setIsGuidedOpen(true)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer underline underline-offset-4 decoration-[var(--border-hairline)]"
              >
                5-minute recovery reset
              </button>
              <button
                type="button"
                onClick={handleJumpToMealBox}
                className="font-medium text-[var(--accent-brand)] hover:underline underline-offset-4 cursor-pointer"
              >
                Jump to meal box
              </button>
            </div>
          </aside>
        </section>

        {/* SECTION 2: Wearable Sync & Meal Box Studio */}
        <BiometricFuelStudio onOpenDashboard={() => setShowDashboard(true)} />

        {/* SECTION 3–5: Benchmark Table, 2x2 Telemetry Bento, Coaches */}
        <BiometricTelemetryGrid
          onBookCoach={(coach: PrecisionCoach) => setSelectedCoach(coach)}
        />

        {/* SECTION 6: Weekly Briefing Lead Capture */}
        <section
          aria-labelledby="briefing-heading"
          className="bento-grid grid-cols-1 lg:grid-cols-12"
        >
          <div className="bento-cell lg:col-span-7 p-5 sm:p-7 lg:p-9 space-y-2.5">
            <p className="text-[12px] text-[var(--text-secondary)]">
              Weekly briefing
            </p>
            <h2
              id="briefing-heading"
              className="font-heading text-2xl sm:text-[28px] font-semibold text-[var(--text-primary)]"
            >
              Sunday mandi fuel and macro protocols
            </h2>
            <p className="text-[14px] sm:text-[15px] text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Seasonal whole-food Indian protein swaps, endurance gut planning,
              and printable weekly grocery budget sheets.
            </p>
          </div>

          <div className="bento-cell lg:col-span-5 p-5 sm:p-7 lg:p-9 flex flex-col justify-center gap-3">
            {briefingSubmitted ? (
              <div
                role="status"
                className="p-4 border border-[var(--accent-brand-border)] bg-[var(--accent-brand-subtle)] text-[13px] font-medium text-[var(--accent-brand)]"
              >
                Confirmed. Your first Sunday protocol will arrive shortly.
              </div>
            ) : (
              <form onSubmit={handleBriefingSubmit} noValidate className="space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                  <input
                    type="email"
                    required
                    value={briefingEmail}
                    onChange={(e) => {
                      setBriefingEmail(e.target.value);
                      if (briefingError) setBriefingError("");
                    }}
                    placeholder="athlete@domain.com"
                    aria-label="Email address for weekly protocol"
                    aria-invalid={Boolean(briefingError)}
                    className="flex-1 h-11 px-4 bg-[var(--bg-surface)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-none focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[var(--accent-brand)]"
                  />
                  <button
                    type="submit"
                    className="h-11 px-5 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Subscribe
                  </button>
                </div>
                {briefingError && (
                  <p role="alert" className="text-[12px] text-[var(--accent-brand)]">
                    {briefingError}
                  </p>
                )}
              </form>
            )}
            <p className="text-[12px] text-[var(--text-secondary)]">
              Private · No promotional noise · Unsubscribe in one click
            </p>
          </div>
        </section>
      </main>

      {/* Quiet Bento Footer */}
      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] mt-6">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-[var(--border-hairline)]">
            <div className="lg:col-span-2 space-y-3">
              <UchitatvamLogo size="md" variant="dark" subtext="Precision Fuel" />
              <p className="text-[13px] max-w-md leading-relaxed">
                Calm, structured Indian athletic nutrition synced to wearable
                biometrics, lifespan diet guides, and daily grocery budgets.
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-[12px] font-medium text-[var(--text-primary)]">
                Nutrition tools
              </h3>
              <ul className="space-y-1.5 text-[13px]">
                <li>
                  <Link href="/balanced-diet" className="hover:text-[var(--text-primary)] transition-colors">
                    Balanced Diet
                  </Link>
                </li>
                <li>
                  <Link href="/budget-planner" className="hover:text-[var(--text-primary)] transition-colors">
                    Budget Planner
                  </Link>
                </li>
                <li>
                  <Link href="/bmi-meter" className="hover:text-[var(--text-primary)] transition-colors">
                    BMI Meter
                  </Link>
                </li>
                <li>
                  <Link href="/weight-guide" className="hover:text-[var(--text-primary)] transition-colors">
                    Weight Guide
                  </Link>
                </li>
                <li>
                  <Link href="/ideal-ages" className="hover:text-[var(--text-primary)] transition-colors">
                    Ideal Ages
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-[12px] font-medium text-[var(--text-primary)]">
                Account &amp; policies
              </h3>
              <ul className="space-y-1.5 text-[13px]">
                {isLoggedIn ? (
                  <li>
                    <Link href="/dashboard" className="hover:text-[var(--text-primary)] transition-colors">
                      Athlete Dashboard
                    </Link>
                  </li>
                ) : (
                  <>
                    <li>
                      <Link href="/signin?callbackUrl=/dashboard" className="hover:text-[var(--text-primary)] transition-colors">
                        Log in
                      </Link>
                    </li>
                    <li>
                      <Link href="/signin?mode=signup&callbackUrl=/dashboard" className="hover:text-[var(--text-primary)] transition-colors">
                        Sign up
                      </Link>
                    </li>
                  </>
                )}
                <li>
                  <Link href="/budget-planner/personal" className="hover:text-[var(--text-primary)] transition-colors">
                    Personal Budget
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-[var(--text-primary)] transition-colors">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[var(--text-primary)] transition-colors">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12px]">
            <span>© 2026 Uchitatvam</span>
            <span className="font-mono">uchitatvam.vercel.app</span>
          </div>
        </div>
      </footer>

      <SignInModal
        isOpen={isSignInOpen}
        onClose={() => setIsSignInOpen(false)}
        onOpenDashboard={() => router.push("/dashboard")}
      />

      <BookingModal
        coach={selectedCoach}
        isOpen={Boolean(selectedCoach)}
        onClose={() => setSelectedCoach(null)}
      />

      <GuidedSessionModal
        isOpen={isGuidedOpen}
        onClose={() => setIsGuidedOpen(false)}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <FuelTelemetryProvider>
      <UchitatvamHomeContent />
    </FuelTelemetryProvider>
  );
}

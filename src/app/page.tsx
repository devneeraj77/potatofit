"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Flame,
  Mail,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wallet,
} from "lucide-react";
import PrecisionNavbar from "@/components/PrecisionNavbar";
import BiometricFuelStudio from "@/components/BiometricFuelStudio";
import BiometricTelemetryGrid from "@/components/BiometricTelemetryGrid";
import BookingModal from "@/components/BookingModal";
import SignInModal from "@/components/SignInModal";
import GuidedSessionModal from "@/components/GuidedSessionModal";
import DashboardView from "@/components/DashboardView";
import UchitatvamLogo from "@/components/UchitatvamLogo";
import type { Coach } from "@/components/CoachesGrid";
import {
  WEARABLE_SOURCES,
  calculateAthleteMacros,
  type ActivityTier,
  type AthleteGoal,
  type PrecisionCoach,
  type WearableSource,
} from "@/lib/precision-fuel-data";

export default function HomePage() {
  const router = useRouter();

  // Quick-Calibrator State
  const [goal, setGoal] = useState<AthleteGoal>("lean_gain");
  const [weightKg, setWeightKg] = useState<number>(74);
  const [heightCm, setHeightCm] = useState<number>(176);
  const [activity, setActivity] = useState<ActivityTier>("high_volume");

  // Connected Wearables State
  const [connectedWearables, setConnectedWearables] = useState<
    WearableSource["id"][]
  >(["google_fit", "garmin"]);

  // Lead-Capture Briefing State
  const [briefingEmail, setBriefingEmail] = useState("");
  const [briefingSubmitted, setBriefingSubmitted] = useState(false);

  // Modals & Dashboard Toggle State
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isGuidedOpen, setIsGuidedOpen] = useState(false);
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const [showDashboard, setShowDashboard] = useState(false);

  const extraBurnKcal = useMemo(() => {
    return WEARABLE_SOURCES.filter((w) =>
      connectedWearables.includes(w.id)
    ).reduce((sum, w) => sum + w.activeBurnDelta, 0);
  }, [connectedWearables]);

  const calibratedMacros = useMemo(
    () =>
      calculateAthleteMacros(
        { goal, weightKg, heightCm, activity },
        extraBurnKcal
      ),
    [goal, weightKg, heightCm, activity, extraBurnKcal]
  );

  const handleToggleWearable = (id: WearableSource["id"]) => {
    setConnectedWearables((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleStartFuelPlan = () => {
    const el = document.getElementById("fuel-engine");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleBriefingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!briefingEmail.trim()) return;
    setBriefingSubmitted(true);
    setBriefingEmail("");
  };

  if (showDashboard) {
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
    <div className="min-h-screen overflow-x-clip bg-[#F5F7F5] dark:bg-[#090C0A] text-[#111814] dark:text-[#F8FAFC] transition-colors">
      <PrecisionNavbar
        syncReadyLabel="GOOGLE FIT / WATCH READY"
        onOpenSignIn={() => setIsSignInOpen(true)}
        onStartFuelPlan={handleStartFuelPlan}
        onOpenDashboard={() => router.push("/dashboard")}
      />

      <main>
        {/* SECTION 1: Hero & Quick-Calibrator Instrument */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-16 sm:pt-14 sm:pb-20 border-b border-[#D5DDD6] dark:border-[#1E2923]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left 7 Columns: Precision Athletic Headline & Quick Links */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#EDF1ED] dark:bg-[#111613] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm font-mono text-xs text-emerald-700 dark:text-[#10B981]">
                <Activity className="w-3.5 h-3.5" />
                <span>[SYS.01 // PRECISION INDIAN ATHLETIC TELEMETRY]</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#111814] dark:text-[#F8FAFC] leading-[1.06]">
                Precision Indian{" "}
                <span className="text-[#854D0E] dark:text-[#FACC15]">
                  Athletic Fuel
                </span>
                , Synced to Your Biometrics.
              </h1>

              <p className="text-base sm:text-lg text-[#37413B] dark:text-[#CBD5E1] max-w-2xl leading-relaxed">
                Dial in your exact calorie, protein, and hydration floor for your
                training block—then build measured Indian athletic meal boxes and
                track daily nutrition budgets across Personal, Family, and
                Class/Batch rosters.
              </p>

              {/* Primary Action Row */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleStartFuelPlan}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#FACC15] hover:bg-[#EAB308] text-[#090C0A] rounded-sm text-xs font-bold tracking-wide transition-colors cursor-pointer"
                >
                  <span>Build My Meal Box</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <Link
                  href="/budget-planner"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white dark:bg-[#111613] hover:bg-[#EDF1ED] dark:hover:bg-[#19221C] border border-[#D5DDD6] dark:border-[#1E2923] text-[#111814] dark:text-[#F8FAFC] rounded-sm text-xs font-bold tracking-wide transition-colors"
                >
                  <Wallet className="w-4 h-4 text-[#854D0E] dark:text-[#FACC15]" />
                  <span>Budget Planner</span>
                </Link>

                <Link
                  href="/balanced-diet"
                  className="inline-flex items-center gap-2 px-4 py-3 bg-white dark:bg-[#111613] hover:bg-[#EDF1ED] dark:hover:bg-[#19221C] border border-[#D5DDD6] dark:border-[#1E2923] text-[#37413B] dark:text-[#CBD5E1] rounded-sm text-xs font-semibold transition-colors"
                >
                  <span>Balanced Diet (1–120)</span>
                </Link>

                <Link
                  href="/bmi-meter"
                  className="inline-flex items-center gap-2 px-4 py-3 bg-white dark:bg-[#111613] hover:bg-[#EDF1ED] dark:hover:bg-[#19221C] border border-[#D5DDD6] dark:border-[#1E2923] text-[#37413B] dark:text-[#CBD5E1] rounded-sm text-xs font-semibold transition-colors"
                >
                  <Scale className="w-3.5 h-3.5 text-emerald-700 dark:text-[#10B981]" />
                  <span>BMI Meter</span>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#D5DDD6] dark:border-[#1E2923] font-mono">
                <div>
                  <span className="text-xl sm:text-2xl font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums">
                    34+
                  </span>
                  <span className="block text-[11px] text-[#58645C] dark:text-[#94A3B8]">
                    MICRO-VERIFIED NUTRIENTS
                  </span>
                </div>
                <div>
                  <span className="text-xl sm:text-2xl font-bold text-emerald-700 dark:text-[#10B981] tabular-nums">
                    1–120 yrs
                  </span>
                  <span className="block text-[11px] text-[#58645C] dark:text-[#94A3B8]">
                    LIFESPAN DIET ATLAS
                  </span>
                </div>
                <div>
                  <span className="text-xl sm:text-2xl font-bold text-[#854D0E] dark:text-[#FACC15] tabular-nums">
                    4 Streams
                  </span>
                  <span className="block text-[11px] text-[#58645C] dark:text-[#94A3B8]">
                    WEARABLE TELEMETRY
                  </span>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Live Quick-Calibrator Panel */}
            <div className="lg:col-span-5 bg-white dark:bg-[#111613] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#D5DDD6] dark:border-[#1E2923]">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#854D0E] dark:text-[#FACC15]" />
                  <h2 className="text-sm font-bold uppercase tracking-wide text-[#111814] dark:text-[#F8FAFC]">
                    Quick Macro Calibrator
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-emerald-700 dark:text-[#10B981]">
                  LIVE ENGINE
                </span>
              </div>

              {/* Goal Selector */}
              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] text-[#58645C] dark:text-[#94A3B8] uppercase">
                  Training Objective
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "lean_gain", label: "Lean Gain" },
                      { id: "endurance", label: "Endurance" },
                      { id: "fat_cut", label: "Fat Cut" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setGoal(item.id)}
                      className={`py-2 px-2.5 rounded-sm font-mono text-xs font-bold border transition-colors cursor-pointer ${
                        goal === item.id
                          ? "bg-[#FACC15] text-[#090C0A] border-[#EAB308]"
                          : "bg-[#F8FAF8] dark:bg-[#090C0A] text-[#37413B] dark:text-[#CBD5E1] border-[#D5DDD6] dark:border-[#1E2923]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Weight & Height Inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <label
                      htmlFor="cal-weight"
                      className="text-[#58645C] dark:text-[#94A3B8]"
                    >
                      WEIGHT (KG)
                    </label>
                    <span className="font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums">
                      {weightKg} kg
                    </span>
                  </div>
                  <input
                    id="cal-weight"
                    type="range"
                    min={40}
                    max={120}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full accent-[#854D0E] dark:accent-[#FACC15] cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <label
                      htmlFor="cal-height"
                      className="text-[#58645C] dark:text-[#94A3B8]"
                    >
                      HEIGHT (CM)
                    </label>
                    <span className="font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums">
                      {heightCm} cm
                    </span>
                  </div>
                  <input
                    id="cal-height"
                    type="range"
                    min={140}
                    max={205}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="w-full accent-[#854D0E] dark:accent-[#FACC15] cursor-pointer"
                  />
                </div>
              </div>

              {/* Activity Tier */}
              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] text-[#58645C] dark:text-[#94A3B8] uppercase">
                  Weekly Volume Tier
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "moderate", label: "Moderate" },
                      { id: "high_volume", label: "High Vol" },
                      { id: "two_a_day", label: "Two-a-Day" },
                    ] as const
                  ).map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setActivity(tier.id)}
                      className={`py-2 px-2 rounded-sm font-mono text-xs font-bold border transition-colors cursor-pointer ${
                        activity === tier.id
                          ? "bg-emerald-700 dark:bg-[#10B981] text-white dark:text-[#090C0A] border-emerald-700 dark:border-[#10B981]"
                          : "bg-[#F8FAF8] dark:bg-[#090C0A] text-[#37413B] dark:text-[#CBD5E1] border-[#D5DDD6] dark:border-[#1E2923]"
                      }`}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Output Readout */}
              <div className="bg-[#F8FAF8] dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm p-4 space-y-3">
                <div className="flex items-baseline justify-between font-mono">
                  <span className="text-xs text-[#58645C] dark:text-[#94A3B8] flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#FACC15]" />
                    DAILY CALORIE TARGET
                  </span>
                  <span className="text-2xl font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums">
                    {calibratedMacros.kcal.toLocaleString()} kcal
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 pt-2.5 border-t border-[#D5DDD6] dark:border-[#1E2923] font-mono">
                  <div>
                    <span className="text-[10px] text-emerald-700 dark:text-[#10B981] block">
                      PROTEIN
                    </span>
                    <span className="text-sm font-bold tabular-nums">
                      {calibratedMacros.proteinG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#854D0E] dark:text-[#FACC15] block">
                      CARBS
                    </span>
                    <span className="text-sm font-bold tabular-nums">
                      {calibratedMacros.carbsG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#58645C] dark:text-[#94A3B8] block">
                      FATS
                    </span>
                    <span className="text-sm font-bold tabular-nums">
                      {calibratedMacros.fatsG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-sky-600 dark:text-[#38BDF8] block">
                      WATER
                    </span>
                    <span className="text-sm font-bold tabular-nums">
                      {calibratedMacros.hydrationL}L
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsGuidedOpen(true)}
                className="w-full py-2.5 px-4 bg-[#EDF1ED] dark:bg-[#090C0A] hover:bg-[#E2E8E3] dark:hover:bg-[#19221C] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm text-xs font-mono font-semibold text-[#111814] dark:text-[#F8FAFC] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#FACC15]" />
                <span>Launch 5-Min Parasympathetic Reset</span>
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 2: Biometric Sync & Meal Box Studio */}
        <BiometricFuelStudio
          calibratedMacros={calibratedMacros}
          connectedWearables={connectedWearables}
          onToggleWearable={handleToggleWearable}
          onOpenDashboard={() => setShowDashboard(true)}
        />

        {/* SECTION 3–7: Comparison Matrix, 2x2 Telemetry Grid, and Coaches */}
        <BiometricTelemetryGrid
          weightKg={weightKg}
          calibratedMacros={calibratedMacros}
          onBookCoach={(coach: PrecisionCoach) => setSelectedCoach(coach)}
        />

        {/* SECTION 8: Weekly Protocol & Mandi Briefing Capture */}
        <section
          aria-labelledby="briefing-heading"
          className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-b border-[#D5DDD6] dark:border-[#1E2923]"
        >
          <div className="bg-white dark:bg-[#111613] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-2 max-w-xl">
              <p className="font-mono text-xs tracking-wider uppercase text-emerald-700 dark:text-[#10B981]">
                [SYS.06 // WEEKLY ATHLETIC BRIEFING]
              </p>
              <h2
                id="briefing-heading"
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111814] dark:text-[#F8FAFC]"
              >
                Receive Sunday Mandi Fuel &amp; Macro Protocols
              </h2>
              <p className="text-sm text-[#37413B] dark:text-[#CBD5E1] leading-relaxed">
                Get seasonal whole-food Indian protein swaps, marathon gut
                periodization guides, and weekly grocery budget sheets. Zero spam.
              </p>
            </div>

            <div className="w-full lg:w-auto lg:min-w-[380px]">
              {briefingSubmitted ? (
                <div className="p-4 bg-emerald-50 dark:bg-[#141E18] border border-emerald-600/40 dark:border-[#10B981]/50 rounded-sm flex items-center gap-3 text-xs font-mono text-emerald-800 dark:text-[#10B981]">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>
                    Briefing confirmed. Your first Sunday protocol will arrive
                    shortly.
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleBriefingSubmit}
                  className="flex flex-col sm:flex-row gap-2.5"
                >
                  <div className="relative flex-1">
                    <Mail className="w-4 h-4 text-[#58645C] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={briefingEmail}
                      onChange={(e) => setBriefingEmail(e.target.value)}
                      placeholder="athlete@domain.com"
                      aria-label="Email address for weekly protocol"
                      className="w-full pl-10 pr-3.5 py-3 bg-[#F8FAF8] dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm text-sm text-[#111814] dark:text-[#F8FAFC] placeholder:text-[#58645C] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#854D0E] dark:focus:border-[#FACC15]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-3 bg-[#FACC15] hover:bg-[#EAB308] text-[#090C0A] rounded-sm text-xs font-bold tracking-wide transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Send Briefing →
                  </button>
                </form>
              )}
              <div className="flex items-center gap-2 mt-2.5 text-[11px] font-mono text-[#58645C] dark:text-[#94A3B8]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-[#10B981]" />
                <span>Private · Unsubscribe in 1 click</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with consistent UchitatvamLogo */}
      <footer className="bg-[#EDF1ED] dark:bg-[#090C0A] py-12 text-[#37413B] dark:text-[#94A3B8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3">
            <UchitatvamLogo size="md" variant="dark" subtext="Precision Fuel" />
            <p className="text-xs max-w-md leading-relaxed">
              Precision Indian athletic nutrition, lifespan diet charts, and
              personal/family/batch grocery budget planning.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono">
            <Link
              href="/balanced-diet"
              className="hover:text-[#111814] dark:hover:text-[#FACC15] transition-colors"
            >
              Balanced Diet
            </Link>
            <Link
              href="/budget-planner"
              className="hover:text-[#111814] dark:hover:text-[#FACC15] transition-colors"
            >
              Budget Planner
            </Link>
            <Link
              href="/bmi-meter"
              className="hover:text-[#111814] dark:hover:text-[#FACC15] transition-colors"
            >
              BMI Meter
            </Link>
            <Link
              href="/weight-guide"
              className="hover:text-[#111814] dark:hover:text-[#FACC15] transition-colors"
            >
              Weight Guide
            </Link>
            <Link
              href="/ideal-ages"
              className="hover:text-[#111814] dark:hover:text-[#FACC15] transition-colors"
            >
              Ideal Ages
            </Link>
            <Link
              href="/privacy"
              className="hover:text-[#111814] dark:hover:text-[#FACC15] transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="hover:text-[#111814] dark:hover:text-[#FACC15] transition-colors"
            >
              Terms
            </Link>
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

"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  Activity,
  Check,
  Droplets,
  Flame,
  HeartPulse,
  Lock,
  RefreshCw,
  ShieldCheck,
  Watch,
} from "lucide-react";
import mealBoxPhoto from "@/assets/images/indian_athlete_mealbox_1797353647314.jpg";
import {
  MEAL_BOX_SLOTS,
  WEARABLE_SOURCES,
  type CalibratedMacros,
  type WearableSource,
} from "@/lib/precision-fuel-data";

interface BiometricFuelStudioProps {
  calibratedMacros: CalibratedMacros;
  connectedWearables: WearableSource["id"][];
  onToggleWearable: (id: WearableSource["id"]) => void;
  onOpenDashboard: () => void;
}

export default function BiometricFuelStudio({
  calibratedMacros,
  connectedWearables,
  onToggleWearable,
  onOpenDashboard,
}: BiometricFuelStudioProps) {
  const [slotIndices, setSlotIndices] = useState<Record<string, number>>({
    "pre-workout": 0,
    "post-run-lunch": 0,
    "evening-snack": 0,
    "night-dinner": 0,
  });
  const [planLocked, setPlanLocked] = useState(false);

  const handleSwapDish = (slotId: string, optionCount: number) => {
    setPlanLocked(false);
    setSlotIndices((prev) => ({
      ...prev,
      [slotId]: ((prev[slotId] ?? 0) + 1) % optionCount,
    }));
  };

  const activeMeals = useMemo(() => {
    return MEAL_BOX_SLOTS.map((slot) => {
      const idx = slotIndices[slot.id] ?? 0;
      return {
        slot,
        dish: slot.options[idx],
        optionIndex: idx,
      };
    });
  }, [slotIndices]);

  const boxTotals = useMemo(() => {
    return activeMeals.reduce(
      (acc, item) => ({
        kcal: acc.kcal + item.dish.kcal,
        proteinG: acc.proteinG + item.dish.proteinG,
        carbsG: acc.carbsG + item.dish.carbsG,
        fatsG: acc.fatsG + item.dish.fatsG,
        priceInr: acc.priceInr + item.dish.priceInr,
      }),
      { kcal: 0, proteinG: 0, carbsG: 0, fatsG: 0, priceInr: 0 }
    );
  }, [activeMeals]);

  const activeBurnKcal = useMemo(() => {
    const sum = WEARABLE_SOURCES.filter((w) =>
      connectedWearables.includes(w.id)
    ).reduce((acc, w) => acc + w.activeBurnDelta, 0);
    return sum;
  }, [connectedWearables]);

  const recoveryScore = useMemo(() => {
    const active = WEARABLE_SOURCES.filter((w) =>
      connectedWearables.includes(w.id)
    );
    if (active.length === 0) return 82;
    const avg =
      active.reduce((acc, w) => acc + w.recoveryReadout, 0) / active.length;
    return Math.round(avg) - (active.length === 2 ? 2 : 0);
  }, [connectedWearables]);

  // SVG Donut math for Protein / Carbs / Fats calories
  const pCal = boxTotals.proteinG * 4;
  const cCal = boxTotals.carbsG * 4;
  const fCal = boxTotals.fatsG * 9;
  const totalMacroCal = Math.max(1, pCal + cCal + fCal);
  const pPct = (pCal / totalMacroCal) * 100;
  const cPct = (cCal / totalMacroCal) * 100;
  const fPct = 100 - pPct - cPct;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const pLen = (pPct / 100) * circumference;
  const cLen = (cPct / 100) * circumference;
  const fLen = (fPct / 100) * circumference;

  return (
    <section
      id="fuel-engine"
      aria-labelledby="studio-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-b border-[#D5DDD6] dark:border-[#1E2923] scroll-mt-16"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="space-y-2">
          <p className="font-mono text-xs tracking-wider uppercase text-emerald-700 dark:text-[#10B981]">
            [SYS.02 {"//"} BIOMETRIC SYNC &amp; MEAL BOX STUDIO]
          </p>
          <h2
            id="studio-heading"
            className="text-2xl sm:text-4xl font-bold tracking-tight text-[#111814] dark:text-[#F8FAFC]"
          >
            Biometric Sync &amp; Calibrated Meal Box Builder
          </h2>
          <p className="text-sm text-[#37413B] dark:text-[#CBD5E1] max-w-2xl leading-relaxed">
            Connect your wearable stream on the left to adjust training load,
            then customize all four measured Indian athletic meal slots on the
            right.
          </p>
        </div>

        <div className="font-mono text-xs text-[#58645C] dark:text-[#94A3B8] tabular-nums shrink-0">
          CALIBRATED TARGET:{" "}
          <span className="text-[#854D0E] dark:text-[#FACC15] font-bold">
            {calibratedMacros.kcal.toLocaleString()} KCAL
          </span>{" "}
          ·{" "}
          <span className="text-emerald-700 dark:text-[#10B981] font-bold">
            {calibratedMacros.proteinG}G P
          </span>
        </div>
      </div>

      {/* Unified 12-Column Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-[#111613] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm overflow-x-clip">
        {/* LEFT 4 COLUMNS: Wearable & Telemetry Source */}
        <div
          id="wearable-sync"
          className="lg:col-span-4 min-w-0 border-b lg:border-b-0 lg:border-r border-[#D5DDD6] dark:border-[#1E2923] p-4 sm:p-6 flex flex-col justify-between gap-6 bg-[#F8FAF8] dark:bg-[#0E1310] scroll-mt-20"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#D5DDD6] dark:border-[#1E2923]">
              <div className="flex items-center gap-2">
                <Watch className="w-4 h-4 text-[#854D0E] dark:text-[#FACC15]" />
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#111814] dark:text-[#F8FAFC]">
                  Wearable Telemetry Source
                </h3>
              </div>
              <span className="font-mono text-[11px] text-emerald-700 dark:text-[#10B981] tabular-nums">
                {connectedWearables.length}/4 LIVE
              </span>
            </div>

            {/* Compact One-Click Connector Rows */}
            <div className="space-y-2.5">
              {WEARABLE_SOURCES.map((source) => {
                const isConnected = connectedWearables.includes(source.id);
                return (
                  <button
                    key={source.id}
                    type="button"
                    onClick={() => onToggleWearable(source.id)}
                    aria-pressed={isConnected}
                    className={`w-full text-left px-3.5 py-3 rounded-sm border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                      isConnected
                        ? "bg-emerald-50/80 dark:bg-[#141E18] border-emerald-600/50 dark:border-[#10B981]/60"
                        : "bg-white dark:bg-[#090C0A] border-[#D5DDD6] dark:border-[#1E2923] hover:border-[#854D0E]/50 dark:hover:border-[#334155]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#111814] dark:text-[#F8FAFC]">
                          {source.name}
                        </span>
                        <span className="font-mono text-[11px] text-[#58645C] dark:text-[#94A3B8] tabular-nums">
                          +{source.activeBurnDelta} kcal
                        </span>
                      </div>
                      <p className="text-xs text-[#58645C] dark:text-[#94A3B8] truncate mt-0.5">
                        {source.protocol}
                      </p>
                    </div>

                    <span
                      className={`font-mono text-[11px] font-bold px-2 py-1 rounded-sm border shrink-0 ${
                        isConnected
                          ? "bg-emerald-100 dark:bg-[#10B981]/15 text-emerald-800 dark:text-[#10B981] border-emerald-600/40 dark:border-[#10B981]/40"
                          : "bg-[#EDF1ED] dark:bg-[#111613] text-[#58645C] dark:text-[#94A3B8] border-[#D5DDD6] dark:border-[#1E2923]"
                      }`}
                    >
                      {isConnected ? "SYNCED" : "CONNECT"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Daily Output Summary */}
          <div className="pt-5 border-t border-[#D5DDD6] dark:border-[#1E2923] space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-[#58645C] dark:text-[#94A3B8]">
                Live Daily Output Summary
              </span>
              <Activity className="w-4 h-4 text-emerald-700 dark:text-[#10B981]" />
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="min-w-0 bg-white dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] p-2.5 sm:p-3 rounded-sm">
                <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-mono text-[#58645C] dark:text-[#94A3B8]">
                  <Flame className="w-3 h-3 text-[#854D0E] dark:text-[#FACC15] shrink-0" />
                  <span className="truncate">BURN</span>
                </div>
                <p className="font-mono text-base sm:text-lg font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums mt-1">
                  {activeBurnKcal}
                </p>
                <p className="font-mono text-[10px] sm:text-[11px] text-[#58645C] dark:text-[#94A3B8]">kcal</p>
              </div>

              <div className="min-w-0 bg-white dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] p-2.5 sm:p-3 rounded-sm">
                <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-mono text-[#58645C] dark:text-[#94A3B8]">
                  <HeartPulse className="w-3 h-3 text-emerald-700 dark:text-[#10B981] shrink-0" />
                  <span className="truncate">RECOV</span>
                </div>
                <p className="font-mono text-base sm:text-lg font-bold text-emerald-700 dark:text-[#10B981] tabular-nums mt-1">
                  {recoveryScore}%
                </p>
                <p className="font-mono text-[10px] sm:text-[11px] text-[#58645C] dark:text-[#94A3B8] truncate">sleep/HRV</p>
              </div>

              <div className="min-w-0 bg-white dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] p-2.5 sm:p-3 rounded-sm">
                <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-mono text-[#58645C] dark:text-[#94A3B8]">
                  <Droplets className="w-3 h-3 text-sky-600 dark:text-[#38BDF8] shrink-0" />
                  <span className="truncate">WATER</span>
                </div>
                <p className="font-mono text-base sm:text-lg font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums mt-1">
                  {calibratedMacros.hydrationL}
                </p>
                <p className="font-mono text-[10px] sm:text-[11px] text-[#58645C] dark:text-[#94A3B8]">liters</p>
              </div>
            </div>

            <p className="text-xs text-[#58645C] dark:text-[#94A3B8] leading-relaxed">
              Toggle any connected device above to simulate real-time calorie
              burn adjustment on your carbohydrate &amp; hydration targets.
            </p>
          </div>
        </div>

        {/* RIGHT 8 COLUMNS: Calibrated Daily Meal Box Builder */}
        <div id="meal-box" className="lg:col-span-8 min-w-0 flex flex-col justify-between scroll-mt-20">
          <div className="p-4 sm:p-6 space-y-6">
            {/* Top Row: 4:3 Athletic Meal Box Photo + Macro Donut Ring */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              {/* 4:3 Photography Preview */}
              <div className="md:col-span-7 relative aspect-[4/3] bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm overflow-hidden">
                <Image
                  src={mealBoxPhoto}
                  alt="Measured Indian high-protein athletic meal box with herb paneer tikka, yellow moong dal, millet rice, broccoli, and kachumber"
                  fill
                  sizes="(max-width: 768px) 100vw, 45vw"
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090C0A] via-[#090C0A]/75 to-transparent p-4">
                  <p className="font-mono text-[11px] text-[#FACC15] uppercase tracking-wider">
                    MEASURED REGIONAL INDIAN ATHLETE BOX
                  </p>
                  <p className="text-sm font-bold text-[#F8FAFC] mt-0.5">
                    Raw-weight verified · Zero seed-oil gravy fillers
                  </p>
                </div>
              </div>

              {/* Macro Donut Ring & Breakdown */}
              <div className="md:col-span-5 bg-[#F8FAF8] dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-[#58645C] dark:text-[#94A3B8]">
                    BOX MACRO RING
                  </span>
                  <span className="font-mono text-xs text-emerald-700 dark:text-[#10B981] tabular-nums">
                    {boxTotals.proteinG}g PROTEIN
                  </span>
                </div>

                <div className="flex items-center justify-center py-1">
                  <div className="relative w-36 h-36">
                    <svg
                      viewBox="0 0 132 132"
                      className="w-full h-full -rotate-90"
                      aria-label="Macro distribution ring"
                    >
                      <circle
                        cx="66"
                        cy="66"
                        r={radius}
                        fill="none"
                        stroke="var(--gauge-track)"
                        strokeWidth="12"
                      />
                      {/* Protein Segment (Emerald) */}
                      <circle
                        cx="66"
                        cy="66"
                        r={radius}
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="12"
                        strokeDasharray={`${pLen} ${circumference}`}
                        strokeDashoffset={0}
                      />
                      {/* Carbs Segment (Volt Yellow) */}
                      <circle
                        cx="66"
                        cy="66"
                        r={radius}
                        fill="none"
                        stroke="#EAB308"
                        strokeWidth="12"
                        strokeDasharray={`${cLen} ${circumference}`}
                        strokeDashoffset={-pLen}
                      />
                      {/* Fats Segment (Slate) */}
                      <circle
                        cx="66"
                        cy="66"
                        r={radius}
                        fill="none"
                        stroke="#64748B"
                        strokeWidth="12"
                        strokeDasharray={`${fLen} ${circumference}`}
                        strokeDashoffset={-(pLen + cLen)}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="font-mono text-xl font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums">
                        {boxTotals.kcal.toLocaleString()}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#58645C] dark:text-[#94A3B8]">
                        BOX KCAL
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#D5DDD6] dark:border-[#1E2923] text-left font-mono">
                  <div>
                    <span className="text-[11px] text-emerald-700 dark:text-[#10B981] block">
                      PROTEIN
                    </span>
                    <span className="text-sm font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums">
                      {boxTotals.proteinG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#854D0E] dark:text-[#FACC15] block">
                      CARBS
                    </span>
                    <span className="text-sm font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums">
                      {boxTotals.carbsG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#58645C] dark:text-[#94A3B8] block">
                      FATS
                    </span>
                    <span className="text-sm font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums">
                      {boxTotals.fatsG}g
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Interactive Meal Slot Rows */}
            <div className="border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm divide-y divide-[#D5DDD6] dark:divide-[#1E2923] bg-[#F8FAF8] dark:bg-[#090C0A]">
              {activeMeals.map(({ slot, dish }) => (
                <div
                  key={slot.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#EDF1ED] dark:hover:bg-[#111613] transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-mono">
                      <span className="text-[#854D0E] dark:text-[#FACC15] font-bold">
                        {slot.indexLabel}. {slot.slotTitle}
                      </span>
                      <span className="text-[#94A3B8] dark:text-[#475569]">·</span>
                      <span className="text-[#58645C] dark:text-[#94A3B8] tabular-nums">
                        {slot.timing}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#111814] dark:text-[#F8FAFC]">
                      {dish.name}
                    </h4>
                    <p className="text-xs text-[#58645C] dark:text-[#94A3B8] leading-relaxed">
                      {dish.rawBreakdown}
                    </p>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="font-mono text-xs text-left sm:text-right tabular-nums space-y-0.5">
                      <div className="text-[#111814] dark:text-[#F8FAFC] font-bold">
                        {dish.kcal} kcal
                      </div>
                      <div className="text-emerald-700 dark:text-[#10B981]">
                        {dish.proteinG}g P · {dish.carbsG}g C · {dish.fatsG}g F
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSwapDish(slot.id, slot.options.length)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-[#111613] hover:bg-[#EDF1ED] dark:hover:bg-[#1A241E] border border-[#C9D3CB] dark:border-[#1E2923] hover:border-[#854D0E]/60 dark:hover:border-[#FACC15]/60 rounded-sm text-xs font-mono font-semibold text-[#111814] dark:text-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Swap Dish</span>
                      <RefreshCw className="w-3 h-3 text-[#854D0E] dark:text-[#FACC15]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sticky Bottom Studio Bar (desktop sticky only to avoid mobile bottom bar collision) */}
          <div className="md:sticky md:bottom-0 md:z-20 bg-white/95 dark:bg-[#0B0F0C]/95 backdrop-blur-md border-t border-[#D5DDD6] dark:border-[#1E2923] px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-sm">
                <span className="text-[#58645C] dark:text-[#94A3B8]">Daily Plan Total:</span>
                <span className="text-lg font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums">
                  ₹{boxTotals.priceInr}/day
                </span>
                <span className="text-xs text-emerald-700 dark:text-[#10B981] tabular-nums">
                  ({boxTotals.proteinG}g Protein · {boxTotals.kcal} kcal)
                </span>
              </div>
              {planLocked ? (
                <p className="text-xs font-mono text-emerald-700 dark:text-[#10B981] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Plan locked to your biometric profile — kitchen prep synced.
                  </span>
                </p>
              ) : (
                <p className="text-xs text-[#58645C] dark:text-[#94A3B8]">
                  Freshly cooked daily with raw-weight macro verification.
                </p>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {planLocked ? (
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#10B981] hover:bg-[#059669] text-[#090C0A] rounded-sm text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-4 h-4" />
                  <span>Open Athlete Dashboard →</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setPlanLocked(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FACC15] hover:bg-[#EAB308] text-[#090C0A] rounded-sm text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Lock This Daily Plan</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

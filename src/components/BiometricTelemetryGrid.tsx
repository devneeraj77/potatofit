"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  Award,
  Check,
  Droplets,
  Minus,
  Plus,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  COMPARISON_MATRIX_ROWS,
  PRECISION_COACHES,
  type CalibratedMacros,
  type PrecisionCoach,
} from "@/lib/precision-fuel-data";

interface BiometricTelemetryGridProps {
  weightKg: number;
  calibratedMacros: CalibratedMacros;
  onBookCoach: (coach: PrecisionCoach) => void;
}

const TRACK_SPLITS = {
  "400m": {
    label: "400m Interval Repeats",
    avgPace: "1:18 / 400m",
    burnKcal: 485,
    points: [
      { label: "Rep 1", paceSec: 79, burn: 60 },
      { label: "Rep 2", paceSec: 78, burn: 122 },
      { label: "Rep 3", paceSec: 77, burn: 186 },
      { label: "Rep 4", paceSec: 76, burn: 252 },
      { label: "Rep 5", paceSec: 77, burn: 318 },
      { label: "Rep 6", paceSec: 78, burn: 398 },
      { label: "Rep 7", paceSec: 75, burn: 485 },
    ],
  },
  "1600m": {
    label: "1600m Threshold Tempo",
    avgPace: "5:52 / 1600m",
    burnKcal: 640,
    points: [
      { label: "Lap 1", paceSec: 89, burn: 88 },
      { label: "Lap 2", paceSec: 88, burn: 178 },
      { label: "Lap 3", paceSec: 88, burn: 270 },
      { label: "Lap 4", paceSec: 87, burn: 365 },
      { label: "Lap 5", paceSec: 86, burn: 458 },
      { label: "Lap 6", paceSec: 85, burn: 550 },
      { label: "Lap 7", paceSec: 84, burn: 640 },
    ],
  },
};

const PROTEIN_STREAK_DAYS = [
  { day: "Mon", grams: 142, target: 135 },
  { day: "Tue", grams: 138, target: 135 },
  { day: "Wed", grams: 128, target: 135 },
  { day: "Thu", grams: 146, target: 135 },
  { day: "Fri", grams: 140, target: 135 },
  { day: "Sat", grams: 151, target: 135 },
  { day: "Sun", grams: 136, target: 135 },
];

export default function BiometricTelemetryGrid({
  weightKg,
  calibratedMacros,
  onBookCoach,
}: BiometricTelemetryGridProps) {
  const [splitMode, setSplitMode] = useState<"400m" | "1600m">("400m");
  const [loggedWaterL, setLoggedWaterL] = useState(2.5);

  const activeSplit = TRACK_SPLITS[splitMode];
  const hydrationPct = Math.min(
    100,
    Math.round((loggedWaterL / calibratedMacros.hydrationL) * 100)
  );

  // Build 8-week weight & lean mass trend anchored to user's weightKg
  const weightTrend = useMemo(() => {
    const offsets = [-1.4, -1.1, -0.9, -0.6, -0.5, -0.3, -0.1, 0];
    return offsets.map((delta, i) => ({
      week: `W${i + 1}`,
      kg: Number((weightKg + delta).toFixed(1)),
      leanPct: Number((81.4 + i * 0.25).toFixed(1)),
    }));
  }, [weightKg]);

  const minTrendKg = Math.min(...weightTrend.map((p) => p.kg)) - 0.5;
  const maxTrendKg = Math.max(...weightTrend.map((p) => p.kg)) + 0.5;

  const weightPathPoints = weightTrend
    .map((pt, i) => {
      const x = 18 + (i / (weightTrend.length - 1)) * 324;
      const y =
        104 - ((pt.kg - minTrendKg) / Math.max(0.1, maxTrendKg - minTrendKg)) * 74;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const burnPathPoints = activeSplit.points
    .map((pt, i) => {
      const x = 18 + (i / (activeSplit.points.length - 1)) * 324;
      const y = 104 - (pt.burn / 680) * 78;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <>
      {/* SECTION 5: Focused Comparison Matrix */}
      <section
        aria-labelledby="comparison-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-b border-[#D5DDD6] dark:border-[#1E2923]"
      >
        <div className="space-y-2 mb-8">
          <p className="font-mono text-xs tracking-wider uppercase text-emerald-700 dark:text-[#10B981]">
            [SYS.03 {"//"} PERFORMANCE BENCHMARK]
          </p>
          <h2
            id="comparison-heading"
            className="text-2xl sm:text-4xl font-bold tracking-tight text-[#111814] dark:text-[#F8FAFC]"
          >
            Why Uchitatvam Beats Generic Diets
          </h2>
          <p className="text-sm text-[#37413B] dark:text-[#CBD5E1] max-w-2xl leading-relaxed">
            Built for Indian athletic physiology, daily wearable telemetry, and
            zero guesswork raw-weight portions.
          </p>
        </div>

        <div className="bg-white dark:bg-[#111613] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left border-collapse">
              <thead>
                <tr className="bg-[#EDF1ED] dark:bg-[#0C100D] border-b border-[#D5DDD6] dark:border-[#1E2923] font-mono text-xs uppercase tracking-wider">
                  <th className="py-4 px-5 text-[#58645C] dark:text-[#94A3B8] w-1/4">
                    Metric / Feature
                  </th>
                  <th className="py-4 px-5 text-[#58645C] dark:text-[#94A3B8] w-3/8">
                    Generic Meal Apps
                  </th>
                  <th className="py-4 px-5 text-[#854D0E] dark:text-[#FACC15] w-3/8">
                    Uchitatvam Precision Fuel
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D5DDD6] dark:divide-[#1E2923] text-sm">
                {COMPARISON_MATRIX_ROWS.map((row) => (
                  <tr
                    key={row.metric}
                    className="hover:bg-[#F5F7F5] dark:hover:bg-[#151C18] transition-colors"
                  >
                    <td className="py-4 px-5 font-bold text-[#111814] dark:text-[#F8FAFC] whitespace-nowrap">
                      {row.metric}
                    </td>
                    <td className="py-4 px-5 text-[#58645C] dark:text-[#94A3B8] leading-relaxed">
                      <span className="inline-flex items-start gap-2">
                        <Minus className="w-4 h-4 text-[#94A3B8] dark:text-[#475569] shrink-0 mt-0.5" />
                        <span>{row.genericApps}</span>
                      </span>
                    </td>
                    <td className="py-4 px-5 text-[#111814] dark:text-[#F8FAFC] font-medium leading-relaxed">
                      <span className="inline-flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-700 dark:text-[#10B981] shrink-0 mt-0.5" />
                        <span>{row.uchitatvamFuel}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 6: Streamlined 2x2 Biometric & Habit Telemetry Grid */}
      <section
        id="biometrics"
        aria-labelledby="biometrics-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-b border-[#D5DDD6] dark:border-[#1E2923] scroll-mt-16"
      >
        <div className="space-y-2 mb-8">
          <p className="font-mono text-xs tracking-wider uppercase text-emerald-700 dark:text-[#10B981]">
            [SYS.04 {"//"} BIOMETRIC &amp; HABIT TELEMETRY]
          </p>
          <h2
            id="biometrics-heading"
            className="text-2xl sm:text-4xl font-bold tracking-tight text-[#111814] dark:text-[#F8FAFC]"
          >
            Real-Time Athletic Telemetry &amp; Adherence
          </h2>
          <p className="text-sm text-[#37413B] dark:text-[#CBD5E1] max-w-2xl leading-relaxed">
            Four focused performance modules tracking split-time workload,
            protein streak discipline, electrolyte hydration, and lean mass
            trajectory.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Split-Time & Workout Load Tracker */}
          <article className="bg-white dark:bg-[#111613] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-[#58645C] dark:text-[#94A3B8]">
                  01 · WORKOUT LOAD
                </p>
                <h3 className="text-lg font-bold text-[#111814] dark:text-[#F8FAFC] mt-0.5">
                  Split-Time &amp; Workout Load Tracker
                </h3>
              </div>

              <div className="inline-flex border border-[#D5DDD6] dark:border-[#1E2923] bg-[#EDF1ED] dark:bg-[#090C0A] rounded-sm p-0.5">
                {(["400m", "1600m"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setSplitMode(mode)}
                    className={`px-2.5 py-1 font-mono text-xs font-bold rounded-sm transition-colors cursor-pointer ${
                      splitMode === mode
                        ? "bg-[#FACC15] text-[#090C0A]"
                        : "text-[#58645C] dark:text-[#94A3B8] hover:text-[#111814] dark:hover:text-[#F8FAFC]"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-[#F8FAF8] dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] p-3.5 rounded-sm font-mono">
              <div>
                <span className="text-[11px] text-[#58645C] dark:text-[#94A3B8] block">
                  AVERAGE SPLIT
                </span>
                <span className="text-base font-bold text-[#854D0E] dark:text-[#FACC15] tabular-nums">
                  {activeSplit.avgPace}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-[#58645C] dark:text-[#94A3B8] block">
                  SESSION BURN
                </span>
                <span className="text-base font-bold text-emerald-700 dark:text-[#10B981] tabular-nums">
                  {activeSplit.burnKcal} kcal
                </span>
              </div>
            </div>

            <div className="bg-[#F8FAF8] dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] p-4 rounded-sm">
              <svg
                viewBox="0 0 360 120"
                className="w-full h-32"
                aria-label={`${activeSplit.label} calorie burn curve`}
              >
                {[28, 66, 104].map((y) => (
                  <line
                    key={y}
                    x1="14"
                    y1={y}
                    x2="346"
                    y2={y}
                    stroke="var(--gauge-track)"
                    strokeWidth="1"
                  />
                ))}
                <polyline
                  fill="none"
                  stroke="#EAB308"
                  strokeWidth="2.5"
                  points={burnPathPoints}
                />
                {activeSplit.points.map((pt, i) => {
                  const x = 18 + (i / (activeSplit.points.length - 1)) * 324;
                  const y = 104 - (pt.burn / 680) * 78;
                  return (
                    <g key={pt.label}>
                      <circle cx={x} cy={y} r="3.5" fill="#10B981" />
                      <text
                        x={x}
                        y="117"
                        textAnchor="middle"
                        fill="var(--gauge-muted)"
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </article>

          {/* Card 2: Protein & Micronutrient Streak */}
          <article className="min-w-0 bg-white dark:bg-[#111613] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-xs text-[#58645C] dark:text-[#94A3B8]">
                  02 · 7-DAY ADHERENCE
                </p>
                <h3 className="text-lg font-bold text-[#111814] dark:text-[#F8FAFC] mt-0.5">
                  Protein &amp; Micronutrient Streak
                </h3>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-700 dark:text-[#10B981] tabular-nums shrink-0">
                6 / 7 HIT · 96% AVG
              </span>
            </div>

            <div className="bg-[#F8FAF8] dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] p-4 rounded-sm space-y-3">
              <div className="h-40 flex items-end justify-between gap-2.5 pt-4">
                {PROTEIN_STREAK_DAYS.map((entry) => {
                  const hit = entry.grams >= entry.target;
                  const heightPct = Math.min(100, (entry.grams / 160) * 100);
                  return (
                    <div
                      key={entry.day}
                      className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                    >
                      <span className="font-mono text-[10px] text-[#37413B] dark:text-[#CBD5E1] tabular-nums">
                        {entry.grams}g
                      </span>
                      <div className="w-full bg-[#E2E8E3] dark:bg-[#161F1A] h-28 flex items-end rounded-sm overflow-hidden">
                        <div
                          className={`w-full transition-all ${
                            hit ? "bg-[#10B981]" : "bg-[#EAB308]"
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-[#58645C] dark:text-[#94A3B8]">
                        {entry.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#58645C] dark:text-[#94A3B8]">
              <span>Floor: {calibratedMacros.proteinG}g / day</span>
              <span className="text-emerald-700 dark:text-[#10B981]">
                Iron · B12 · Vitamin D3 Verified
              </span>
            </div>
          </article>

          {/* Card 3: Smart Hydration & Electrolyte Alerts */}
          <article className="min-w-0 bg-white dark:bg-[#111613] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-xs text-[#58645C] dark:text-[#94A3B8]">
                  03 · ELECTROLYTE CADENCE
                </p>
                <h3 className="text-lg font-bold text-[#111814] dark:text-[#F8FAFC] mt-0.5">
                  Smart Hydration &amp; Electrolyte Alerts
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  setLoggedWaterL((prev) =>
                    Number(
                      Math.min(calibratedMacros.hydrationL + 0.5, prev + 0.25).toFixed(2)
                    )
                  )
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FACC15] hover:bg-[#EAB308] text-[#090C0A] rounded-sm font-mono text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>250 ml</span>
              </button>
            </div>

            <div className="space-y-2.5 bg-[#F8FAF8] dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] p-4 rounded-sm">
              <div className="flex items-baseline justify-between font-mono">
                <span className="text-xl font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums">
                  {loggedWaterL.toFixed(2)} L{" "}
                  <span className="text-xs font-normal text-[#58645C] dark:text-[#94A3B8]">
                    / {calibratedMacros.hydrationL} L target
                  </span>
                </span>
                <span className="text-xs font-bold text-emerald-700 dark:text-[#10B981] tabular-nums">
                  {hydrationPct}%
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#E2E8E3] dark:bg-[#161F1A] rounded-sm overflow-hidden">
                <div
                  className="h-full bg-[#10B981] transition-all duration-200"
                  style={{ width: `${hydrationPct}%` }}
                />
              </div>
            </div>

            <ul className="space-y-2 text-xs font-mono">
              <li className="flex items-center justify-between gap-2 py-2 px-3 bg-[#F8FAF8] dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm">
                <span className="flex items-center gap-2 text-[#37413B] dark:text-[#CBD5E1] min-w-0">
                  <Droplets className="w-3.5 h-3.5 text-emerald-700 dark:text-[#10B981] shrink-0" />
                  <span className="truncate">06:30 · Pre-Session 500ml + Rock Salt</span>
                </span>
                <span className="text-emerald-700 dark:text-[#10B981] shrink-0">DONE</span>
              </li>
              <li className="flex items-center justify-between gap-2 py-2 px-3 bg-[#F8FAF8] dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm">
                <span className="flex items-center gap-2 text-[#37413B] dark:text-[#CBD5E1] min-w-0">
                  <Droplets className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#FACC15] shrink-0" />
                  <span className="truncate">16:30 · 750ml + 400mg Sodium / Lemon</span>
                </span>
                <span className="text-[#854D0E] dark:text-[#FACC15] shrink-0">NEXT ALERT</span>
              </li>
            </ul>
          </article>

          {/* Card 4: Weekly Body-Comp & Weight Trend */}
          <article className="min-w-0 bg-white dark:bg-[#111613] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-xs text-[#58645C] dark:text-[#94A3B8]">
                  04 · 8-WEEK RECOMPOSITION
                </p>
                <h3 className="text-lg font-bold text-[#111814] dark:text-[#F8FAFC] mt-0.5">
                  Weekly Body-Comp &amp; Weight Trend
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-700 dark:text-[#10B981] tabular-nums shrink-0">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+1.8% LEAN MASS</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-[#F8FAF8] dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] p-3.5 rounded-sm font-mono">
              <div>
                <span className="text-[11px] text-[#58645C] dark:text-[#94A3B8] block">
                  CURRENT WEIGHT
                </span>
                <span className="text-base font-bold text-[#111814] dark:text-[#F8FAFC] tabular-nums">
                  {weightKg.toFixed(1)} kg
                </span>
              </div>
              <div>
                <span className="text-[11px] text-[#58645C] dark:text-[#94A3B8] block">
                  LEAN TISSUE SHARE
                </span>
                <span className="text-base font-bold text-emerald-700 dark:text-[#10B981] tabular-nums">
                  {weightTrend[weightTrend.length - 1].leanPct}%
                </span>
              </div>
            </div>

            <div className="bg-[#F8FAF8] dark:bg-[#090C0A] border border-[#D5DDD6] dark:border-[#1E2923] p-4 rounded-sm">
              <svg
                viewBox="0 0 360 120"
                className="w-full h-32"
                aria-label="8-week body weight trend"
              >
                {[28, 66, 104].map((y) => (
                  <line
                    key={y}
                    x1="14"
                    y1={y}
                    x2="346"
                    y2={y}
                    stroke="var(--gauge-track)"
                    strokeWidth="1"
                  />
                ))}
                <polyline
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2.5"
                  points={weightPathPoints}
                />
                {weightTrend.map((pt, i) => {
                  const x = 18 + (i / (weightTrend.length - 1)) * 324;
                  const y =
                    104 -
                    ((pt.kg - minTrendKg) /
                      Math.max(0.1, maxTrendKg - minTrendKg)) *
                      74;
                  return (
                    <g key={pt.week}>
                      <circle cx={x} cy={y} r="3.5" fill="#EAB308" />
                      <text
                        x={x}
                        y="117"
                        textAnchor="middle"
                        fill="var(--gauge-muted)"
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        {pt.week}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </article>
        </div>
      </section>

      {/* SECTION 7: Certified Performance Coaches (3-Column High-Contrast Cards) */}
      <section
        id="coaches"
        aria-labelledby="coaches-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-b border-[#D5DDD6] dark:border-[#1E2923] scroll-mt-16"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <p className="font-mono text-xs tracking-wider uppercase text-emerald-700 dark:text-[#10B981]">
              [SYS.05 {"//"} VERIFIED SPECIALISTS]
            </p>
            <h2
              id="coaches-heading"
              className="text-2xl sm:text-4xl font-bold tracking-tight text-[#111814] dark:text-[#F8FAFC]"
            >
              Certified Performance Coaches
            </h2>
            <p className="text-sm text-[#37413B] dark:text-[#CBD5E1] max-w-2xl leading-relaxed">
              Work directly with credentialed sports nutritionists and exercise
              physiologists who audit your wearable telemetry and meal-box
              macros.
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-[#58645C] dark:text-[#94A3B8]">
            <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-[#10B981]" />
            <span>ISSN · CSCS · Ph.D. VERIFIED PANEL</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRECISION_COACHES.map((coach) => (
            <article
              key={coach.id}
              className="bg-white dark:bg-[#111613] border border-[#D5DDD6] dark:border-[#1E2923] rounded-sm overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] bg-[#EDF1ED] dark:bg-[#090C0A] border-b border-[#D5DDD6] dark:border-[#1E2923] overflow-hidden">
                  <Image
                    src={coach.photo}
                    alt={`${coach.name} — ${coach.role}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white dark:from-[#111613] to-transparent" />
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-[#854D0E] dark:text-[#FACC15] font-bold tracking-wider">
                      {coach.badge}
                    </span>
                    <span className="text-emerald-700 dark:text-[#10B981] tabular-nums">
                      {coach.rating.toFixed(2)} ★ ({coach.reviewsCount})
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-[#111814] dark:text-[#F8FAFC]">
                      {coach.name}
                    </h3>
                    <p className="font-mono text-xs text-[#58645C] dark:text-[#94A3B8] mt-0.5">
                      {coach.credentials}
                    </p>
                  </div>

                  <p className="text-sm text-[#37413B] dark:text-[#CBD5E1] leading-relaxed">
                    {coach.bio}
                  </p>

                  <div className="pt-2 border-t border-[#D5DDD6] dark:border-[#1E2923] flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-[#10B981]">
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span>{coach.highlightMetric}</span>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2">
                <button
                  type="button"
                  onClick={() => onBookCoach(coach)}
                  className="w-full py-2.5 px-4 bg-[#EDF1ED] dark:bg-[#090C0A] hover:bg-[#FACC15] text-[#111814] dark:text-[#F8FAFC] hover:text-[#090C0A] border border-[#C9D3CB] dark:border-[#1E2923] hover:border-[#FACC15] rounded-sm text-xs font-bold tracking-wide transition-colors cursor-pointer"
                >
                  Book 1-on-1 Audit
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

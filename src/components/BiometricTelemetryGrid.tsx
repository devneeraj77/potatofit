"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { RotateCcw, Plus } from "lucide-react";
import {
  COMPARISON_MATRIX_ROWS,
  PRECISION_COACHES,
  type PrecisionCoach,
} from "@/lib/precision-fuel-data";
import { useFuelTelemetry } from "@/components/FuelTelemetryContext";

interface BiometricTelemetryGridProps {
  onBookCoach: (coach: PrecisionCoach) => void;
}

const TRACK_SPLITS = {
  "400m": {
    label: "400m Interval Repeats",
    avgPace: "1:18 / 400m",
    burnKcal: 485,
    points: [
      { label: "R1", burn: 60 },
      { label: "R2", burn: 122 },
      { label: "R3", burn: 186 },
      { label: "R4", burn: 252 },
      { label: "R5", burn: 318 },
      { label: "R6", burn: 398 },
      { label: "R7", burn: 485 },
    ],
  },
  "1600m": {
    label: "1600m Threshold Tempo",
    avgPace: "5:52 / 1600m",
    burnKcal: 640,
    points: [
      { label: "L1", burn: 88 },
      { label: "L2", burn: 178 },
      { label: "L3", burn: 270 },
      { label: "L4", burn: 365 },
      { label: "L5", burn: 458 },
      { label: "L6", burn: 550 },
      { label: "L7", burn: 640 },
    ],
  },
};

const PROTEIN_STREAK_BASE = [
  { day: "Mon", mult: 1.05 },
  { day: "Tue", mult: 1.02 },
  { day: "Wed", mult: 0.93 },
  { day: "Thu", mult: 1.08 },
  { day: "Fri", mult: 1.04 },
  { day: "Sat", mult: 1.11 },
  { day: "Sun", mult: 1.01 },
];

export default function BiometricTelemetryGrid({
  onBookCoach,
}: BiometricTelemetryGridProps) {
  const { weightKg, calibratedMacros, loggedWaterL, addWaterCup, resetWater } =
    useFuelTelemetry();
  const [splitMode, setSplitMode] = useState<"400m" | "1600m">("400m");

  const activeSplit = TRACK_SPLITS[splitMode];
  const hydrationPct = Math.min(
    100,
    Math.round((loggedWaterL / calibratedMacros.hydrationL) * 100)
  );

  const proteinStreakDays = useMemo(() => {
    const target = calibratedMacros.proteinG;
    return PROTEIN_STREAK_BASE.map((entry) => ({
      day: entry.day,
      grams: Math.round(target * entry.mult),
      target,
    }));
  }, [calibratedMacros.proteinG]);

  const maxProteinBar = Math.max(
    1,
    ...proteinStreakDays.map((d) => d.grams),
    calibratedMacros.proteinG * 1.15
  );
  const floorPctFromBottom = Math.min(
    90,
    Math.round((calibratedMacros.proteinG / maxProteinBar) * 100)
  );
  const daysHit = proteinStreakDays.filter((d) => d.grams >= d.target).length;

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

  const weightCoords = weightTrend.map((pt, i) => {
    const x = 18 + (i / (weightTrend.length - 1)) * 324;
    const y =
      102 - ((pt.kg - minTrendKg) / Math.max(0.1, maxTrendKg - minTrendKg)) * 72;
    return { x, y, ...pt };
  });
  const weightPathPoints = weightCoords
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  const burnCoords = activeSplit.points.map((pt, i) => {
    const x = 18 + (i / (activeSplit.points.length - 1)) * 324;
    const y = 102 - (pt.burn / 680) * 76;
    return { x, y, ...pt };
  });
  const burnPathPoints = burnCoords
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  return (
    <>
      {/* 02 · Benchmark Matrix */}
      <section aria-labelledby="comparison-heading" className="space-y-4">
        <div className="space-y-1">
          <p className="text-[12px] text-[var(--text-secondary)]">
            02 · Comparison matrix
          </p>
          <h2
            id="comparison-heading"
            className="font-heading text-2xl sm:text-[30px] font-semibold text-[var(--text-primary)]"
          >
            Difference over generic meal apps
          </h2>
        </div>

        <div className="bento-grid grid-cols-1 overflow-hidden">
          <div className="bento-cell overflow-x-auto">
            <table className="w-full min-w-[600px] text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-canvas)] border-b border-[var(--border-hairline)] text-[12px] font-medium text-[var(--text-secondary)]">
                  <th className="py-3.5 px-5 sm:px-7 w-1/4 font-medium">Criterion</th>
                  <th className="py-3.5 px-5 sm:px-7 w-3/8 font-medium">Generic trackers</th>
                  <th className="py-3.5 px-5 sm:px-7 w-3/8 font-medium text-[var(--text-primary)]">
                    Uchitatvam workspace
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-[14px]">
                {COMPARISON_MATRIX_ROWS.map((row) => (
                  <tr
                    key={row.metric}
                    className="hover:bg-[var(--bg-canvas)]/55 transition-colors"
                  >
                    <td className="py-4 px-5 sm:px-7 font-medium text-[var(--text-primary)] whitespace-nowrap">
                      {row.metric}
                    </td>
                    <td className="py-4 px-5 sm:px-7 text-[var(--text-secondary)] leading-relaxed">
                      {row.genericApps}
                    </td>
                    <td className="py-4 px-5 sm:px-7 text-[var(--text-primary)] leading-relaxed">
                      {row.uchitatvamFuel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 03 · 2x2 Biometric & Adherence Bento */}
      <section
        id="biometrics"
        aria-labelledby="biometrics-heading"
        className="space-y-4 scroll-mt-20"
      >
        <div className="space-y-1">
          <p className="text-[12px] text-[var(--text-secondary)]">
            03 · Biometrics &amp; adherence
          </p>
          <h2
            id="biometrics-heading"
            className="font-heading text-2xl sm:text-[30px] font-semibold text-[var(--text-primary)]"
          >
            Training load and weekly rhythm
          </h2>
        </div>

        <div className="bento-grid grid-cols-1 md:grid-cols-2">
          {/* Workout Load */}
          <article className="bento-cell min-w-0 p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[12px] text-[var(--text-secondary)]">Workout load</p>
                <h3 className="text-[16px] font-semibold text-[var(--text-primary)] mt-0.5">
                  Split-time energy curve
                </h3>
              </div>

              <div
                role="radiogroup"
                aria-label="Track distance mode"
                className="bento-grid grid-cols-2"
              >
                {(["400m", "1600m"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={splitMode === mode}
                    onClick={() => setSplitMode(mode)}
                    className={`min-h-[34px] px-3 font-mono text-[12px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-brand)] ${
                      splitMode === mode
                        ? "bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] font-medium"
                        : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 py-3 border-y border-[var(--border-hairline)] font-mono">
              <div>
                <dt className="text-[11px] text-[var(--text-secondary)]">Average split</dt>
                <dd className="text-[16px] font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
                  {activeSplit.avgPace}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-secondary)]">Session burn</dt>
                <dd className="text-[16px] font-medium text-[var(--accent-brand)] tabular-nums mt-0.5">
                  {activeSplit.burnKcal} kcal
                </dd>
              </div>
            </dl>

            <svg
              viewBox="0 0 360 122"
              className="w-full h-36"
              role="img"
              aria-label={`${activeSplit.label} cumulative calorie burn chart`}
            >
              {[26, 64, 102].map((y) => (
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
                stroke="var(--accent-brand)"
                strokeWidth="2"
                points={burnPathPoints}
              />
              {burnCoords.map((pt) => (
                <g key={pt.label}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="3"
                    fill="var(--bg-surface)"
                    stroke="var(--accent-brand)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={pt.x}
                    y="118"
                    textAnchor="middle"
                    fill="var(--gauge-muted)"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </article>

          {/* 7-Day Protein Streak */}
          <article className="bento-cell min-w-0 p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[12px] text-[var(--text-secondary)]">7-day adherence</p>
                <h3 className="text-[16px] font-semibold text-[var(--text-primary)] mt-0.5">
                  Daily protein floor
                </h3>
              </div>
              <span className="font-mono text-[12px] text-[var(--accent-brand)] tabular-nums">
                {daysHit} / 7 met
              </span>
            </div>

            <div className="relative pt-4 pb-1">
              <div className="relative h-36 flex items-end justify-between gap-2.5">
                <div
                  className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[var(--accent-brand)] z-10"
                  style={{ bottom: `calc(${floorPctFromBottom}% + 22px)` }}
                >
                  <span className="absolute right-0 -top-5 font-mono text-[10px] text-[var(--accent-brand)] bg-[var(--bg-surface)] px-1 tabular-nums">
                    {calibratedMacros.proteinG}g
                  </span>
                </div>

                {proteinStreakDays.map((entry) => {
                  const hit = entry.grams >= entry.target;
                  const heightPct = Math.min(
                    100,
                    Math.round((entry.grams / maxProteinBar) * 100)
                  );
                  return (
                    <div
                      key={entry.day}
                      className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                    >
                      <span className="font-mono text-[11px] text-[var(--text-primary)] tabular-nums">
                        {entry.grams}
                      </span>
                      <div className="w-full bg-[var(--bg-subtle)] h-28 flex items-end overflow-hidden">
                        <div
                          className={`w-full transition-all duration-300 ${
                            hit ? "bg-[var(--text-primary)]" : "bg-[var(--accent-brand)]"
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                        {entry.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-hairline)] text-[12px] text-[var(--text-secondary)]">
              <span className="font-mono tabular-nums">Floor {calibratedMacros.proteinG}g / day</span>
              <span>Iron · B12 · D3</span>
            </div>
          </article>

          {/* Hydration Log */}
          <article className="bento-cell min-w-0 p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[12px] text-[var(--text-secondary)]">Hydration</p>
                <h3 className="text-[16px] font-semibold text-[var(--text-primary)] mt-0.5">
                  Fluid &amp; electrolyte log
                </h3>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={resetWater}
                  aria-label="Reset hydration log"
                  title="Reset hydration log"
                  className="w-9 h-9 inline-flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-none cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={addWaterCup}
                  className="inline-flex items-center gap-1 h-9 px-3 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none font-mono text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>250 ml</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5 py-3 border-y border-[var(--border-hairline)]">
              <div className="flex items-baseline justify-between font-mono">
                <span className="text-xl font-medium text-[var(--text-primary)] tabular-nums">
                  {loggedWaterL.toFixed(2)} L
                  <span className="text-[12px] font-normal text-[var(--text-secondary)] ml-1.5">
                    / {calibratedMacros.hydrationL} L
                  </span>
                </span>
                <span className="text-[13px] font-medium text-[var(--accent-brand)] tabular-nums">
                  {hydrationPct}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-brand)] transition-all duration-200"
                  style={{ width: `${hydrationPct}%` }}
                />
              </div>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)] text-[13px]">
              <li className="flex items-center justify-between gap-2 py-2.5">
                <span className="text-[var(--text-primary)]">
                  <span className="font-mono text-[var(--text-secondary)] mr-2">06:30</span>
                  Pre-session 500ml + rock salt
                </span>
                <span className="text-[12px] text-[var(--accent-positive)] shrink-0">Done</span>
              </li>
              <li className="flex items-center justify-between gap-2 py-2.5">
                <span className="text-[var(--text-primary)]">
                  <span className="font-mono text-[var(--text-secondary)] mr-2">16:30</span>
                  750ml + 400mg sodium &amp; lemon
                </span>
                <span className="text-[12px] text-[var(--accent-brand)] shrink-0">Next</span>
              </li>
            </ul>
          </article>

          {/* Body-Comp Trend */}
          <article className="bento-cell min-w-0 p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[12px] text-[var(--text-secondary)]">8-week trend</p>
                <h3 className="text-[16px] font-semibold text-[var(--text-primary)] mt-0.5">
                  Weight &amp; lean tissue
                </h3>
              </div>
              <span className="font-mono text-[12px] text-[var(--accent-positive)] tabular-nums">
                +1.8% lean
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-4 py-3 border-y border-[var(--border-hairline)] font-mono">
              <div>
                <dt className="text-[11px] text-[var(--text-secondary)]">Current weight</dt>
                <dd className="text-[16px] font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
                  {weightKg.toFixed(1)} kg
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-secondary)]">Lean share</dt>
                <dd className="text-[16px] font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
                  {weightTrend[weightTrend.length - 1].leanPct}%
                </dd>
              </div>
            </dl>

            <svg
              viewBox="0 0 360 122"
              className="w-full h-36"
              role="img"
              aria-label="8-week body weight trajectory"
            >
              {[26, 64, 102].map((y) => (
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
                stroke="var(--text-primary)"
                strokeWidth="2"
                points={weightPathPoints}
              />
              {weightCoords.map((pt) => (
                <g key={pt.week}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="3"
                    fill="var(--bg-surface)"
                    stroke="var(--text-primary)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={pt.x}
                    y="118"
                    textAnchor="middle"
                    fill="var(--gauge-muted)"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {pt.week}
                  </text>
                </g>
              ))}
            </svg>
          </article>
        </div>
      </section>

      {/* 04 · Certified Coaches */}
      <section
        id="coaches"
        aria-labelledby="coaches-heading"
        className="space-y-4 scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <p className="text-[12px] text-[var(--text-secondary)]">
              04 · Advisory panel
            </p>
            <h2
              id="coaches-heading"
              className="font-heading text-2xl sm:text-[30px] font-semibold text-[var(--text-primary)]"
            >
              Certified performance coaches
            </h2>
          </div>
          <p className="text-[12px] text-[var(--text-secondary)]">
            ISSN · CSCS · Ph.D. panel
          </p>
        </div>

        <div className="bento-grid grid-cols-1 md:grid-cols-3">
          {PRECISION_COACHES.map((coach) => (
            <article key={coach.id} className="bento-cell flex flex-col justify-between">
              <div>
                <div className="relative aspect-[4/3] bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)] overflow-hidden">
                  <Image
                    src={coach.photo}
                    alt={`${coach.name} — ${coach.role}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    referrerPolicy="no-referrer"
                    className="object-cover object-top"
                  />
                </div>

                <div className="p-5 sm:p-7 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--text-secondary)]">
                    <span>{coach.badge}</span>
                    <span className="font-mono tabular-nums">
                      {coach.rating.toFixed(2)} ({coach.reviewsCount})
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                      {coach.name}
                    </h3>
                    <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                      {coach.credentials}
                    </p>
                  </div>

                  <p className="text-[14px] text-[var(--text-secondary)] leading-relaxed">
                    {coach.bio}
                  </p>

                  <p className="pt-3 border-t border-[var(--border-hairline)] text-[12px] font-mono text-[var(--text-primary)]">
                    {coach.highlightMetric}
                  </p>
                </div>
              </div>

              <div className="px-5 sm:px-7 pb-5 sm:pb-7">
                <button
                  type="button"
                  onClick={() => onBookCoach(coach)}
                  className="w-full h-10 px-4 bg-[var(--bg-surface)] hover:bg-[var(--accent-action)] text-[var(--accent-action-fg)] hover:text-[var(--accent-action-fg)] border border-[var(--border-hairline)] hover:border-[var(--accent-action)] rounded-none text-[13px] font-medium transition-colors cursor-pointer"
                >
                  Book 1-on-1 audit
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

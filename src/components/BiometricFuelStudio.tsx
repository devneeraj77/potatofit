"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check, ChevronDown } from "lucide-react";
import mealBoxPhoto from "@/assets/images/indian_athlete_mealbox_1797353647314.jpg";
import { WEARABLE_SOURCES } from "@/lib/precision-fuel-data";
import { useFuelTelemetry } from "@/components/FuelTelemetryContext";

interface BiometricFuelStudioProps {
  onOpenDashboard: () => void;
  isAuthenticated?: boolean;
}

export default function BiometricFuelStudio({
  onOpenDashboard,
  isAuthenticated = false,
}: BiometricFuelStudioProps) {
  const {
    calibratedMacros,
    connectedWearables,
    toggleWearable,
    extraBurnKcal,
    recoveryScore,
    activeMeals,
    boxTotals,
    selectDishForSlot,
    autoScaleToTarget,
    setAutoScaleToTarget,
    scaleFactor,
    planLocked,
    setPlanLocked,
  } = useFuelTelemetry();

  const [openSwapSlotId, setOpenSwapSlotId] = useState<string | null>(null);

  const pCal = boxTotals.proteinG * 4;
  const cCal = boxTotals.carbsG * 4;
  const fCal = boxTotals.fatsG * 9;
  const totalMacroCal = Math.max(1, pCal + cCal + fCal);
  const pPct = (pCal / totalMacroCal) * 100;
  const cPct = (cCal / totalMacroCal) * 100;
  const fPct = 100 - pPct - cPct;

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const pLen = (pPct / 100) * circumference;
  const cLen = (cPct / 100) * circumference;
  const fLen = (fPct / 100) * circumference;

  const kcalDelta = boxTotals.kcal - calibratedMacros.kcal;
  const isCloselySynced = Math.abs(kcalDelta) <= 80;

  return (
    <section
      id="fuel-engine"
      aria-labelledby="studio-heading"
      className="space-y-4 scroll-mt-20"
    >
      {/* Quiet Section Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[12px] text-[var(--text-secondary)]">
            01 · Daily fuel studio
          </p>
          <h2
            id="studio-heading"
            className="font-heading text-2xl sm:text-[30px] font-semibold text-[var(--text-primary)]"
          >
            Wearable streams &amp; meal box
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[12px]">
          <span className="font-mono text-[var(--text-secondary)] tabular-nums">
            Target {calibratedMacros.kcal.toLocaleString()} kcal · {calibratedMacros.proteinG}g P
          </span>
          <button
            type="button"
            onClick={() => setAutoScaleToTarget(!autoScaleToTarget)}
            aria-pressed={autoScaleToTarget}
            className={`h-9 px-3.5 border rounded-none text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)] ${
              autoScaleToTarget
                ? "bg-[var(--accent-brand-subtle)] border-[var(--accent-brand-border)] text-[var(--accent-brand)]"
                : "bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {autoScaleToTarget
              ? `Auto-scale ${Math.round(scaleFactor * 100)}%`
              : "Base portions 100%"}
          </button>
        </div>
      </div>

      {/* Unified Gap-Free Hairline Bento Container */}
      <div className="bento-grid grid-cols-1 lg:grid-cols-12">
        {/* Top Row Left: 2x2 Wearable Streams */}
        <div id="wearable-sync" className="bento-cell lg:col-span-7 scroll-mt-20">
          <div className="px-5 sm:px-7 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-medium text-[var(--text-primary)]">
              Connected telemetry sources
            </h3>
            <span className="font-mono text-[12px] text-[var(--accent-brand)] tabular-nums">
              {connectedWearables.length}/4 active
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[var(--border-hairline)]">
            {WEARABLE_SOURCES.map((source) => {
              const isConnected = connectedWearables.includes(source.id);
              return (
                <button
                  key={source.id}
                  type="button"
                  onClick={() => toggleWearable(source.id)}
                  aria-pressed={isConnected}
                  className={`text-left px-5 sm:px-7 py-4 min-h-[68px] transition-colors cursor-pointer flex items-center justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-brand)] ${
                    isConnected
                      ? "bg-[var(--accent-brand-subtle)]/65"
                      : "bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                        {source.name}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums shrink-0">
                        +{source.activeBurnDelta} kcal
                      </span>
                    </div>
                    <p className="text-[12px] text-[var(--text-secondary)] truncate mt-0.5">
                      {source.protocol}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-[11px] shrink-0 whitespace-nowrap ${
                      isConnected
                        ? "text-[var(--accent-brand)] font-medium"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {isConnected ? "On" : "Off"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Top Row Right: 3-Cell Output Summary */}
        <div className="bento-cell lg:col-span-5 flex flex-col">
          <div className="px-5 sm:px-7 py-4 border-b border-[var(--border-hairline)]">
            <h3 className="text-[13px] font-medium text-[var(--text-primary)]">
              Daily output summary
            </h3>
          </div>
          <dl className="grid grid-cols-3 gap-px bg-[var(--border-hairline)] flex-1">
            <div className="bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-center">
              <dt className="text-[12px] text-[var(--text-secondary)]">Active burn</dt>
              <dd className="font-mono text-xl sm:text-2xl font-medium text-[var(--text-primary)] tabular-nums mt-1.5">
                {extraBurnKcal}
              </dd>
              <span className="text-[11px] text-[var(--text-secondary)] mt-0.5">kcal added</span>
            </div>
            <div className="bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-center">
              <dt className="text-[12px] text-[var(--text-secondary)]">Recovery</dt>
              <dd className="font-mono text-xl sm:text-2xl font-medium text-[var(--accent-brand)] tabular-nums mt-1.5">
                {recoveryScore}%
              </dd>
              <span className="text-[11px] text-[var(--text-secondary)] mt-0.5">sleep &amp; HRV</span>
            </div>
            <div className="bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-center">
              <dt className="text-[12px] text-[var(--text-secondary)]">Hydration</dt>
              <dd className="font-mono text-xl sm:text-2xl font-medium text-[var(--text-primary)] tabular-nums mt-1.5">
                {calibratedMacros.hydrationL}L
              </dd>
              <span className="text-[11px] text-[var(--text-secondary)] mt-0.5">daily target</span>
            </div>
          </dl>
        </div>

        {/* Middle Row Left: Meal Box Photograph */}
        <div
          id="meal-box"
          className="bento-cell lg:col-span-7 relative min-h-[280px] sm:min-h-[340px] scroll-mt-20 overflow-hidden bg-[var(--bg-subtle)]"
        >
          <Image
            src={mealBoxPhoto}
            alt="Measured Indian high-protein athletic meal box with herb paneer tikka, yellow moong dal, millet rice, broccoli, and kachumber"
            fill
            sizes="(max-width: 1024px) 100vw, 58vw"
            referrerPolicy="no-referrer"
            className="object-cover"
            priority
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F1E1C]/85 via-[#1F1E1C]/40 to-transparent p-5 sm:p-7">
            <p className="text-[12px] text-[#F5F4F1]/80">
              Regional Indian preparation
            </p>
            <p className="text-[15px] font-medium text-[var(--text-primary)] mt-0.5">
              Raw-weight verified · Zero seed-oil gravy fillers
            </p>
          </div>
        </div>

        {/* Middle Row Right: Minimal SVG Macro Ring */}
        <div className="bento-cell lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-[var(--text-primary)]">
              Box macro balance
            </span>
            <span
              className={`font-mono text-[12px] tabular-nums ${
                isCloselySynced
                  ? "text-[var(--accent-positive)]"
                  : "text-[var(--accent-brand)]"
              }`}
            >
              {isCloselySynced
                ? "Aligned"
                : `${kcalDelta > 0 ? "+" : ""}${kcalDelta} kcal`}
            </span>
          </div>

          <div className="flex items-center justify-center py-2">
            <div className="relative w-36 h-36 sm:w-40 sm:h-40">
              <svg
                viewBox="0 0 132 132"
                className="w-full h-full -rotate-90"
                role="img"
                aria-label={`Box totals ${boxTotals.kcal} calories: ${boxTotals.proteinG}g protein, ${boxTotals.carbsG}g carbs, ${boxTotals.fatsG}g fats`}
              >
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="var(--gauge-track)"
                  strokeWidth="8"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="var(--accent-brand)"
                  strokeWidth="8"
                  strokeDasharray={`${pLen} ${circumference}`}
                  strokeDashoffset={0}
                  className="transition-all duration-300"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="var(--text-primary)"
                  strokeWidth="8"
                  strokeDasharray={`${cLen} ${circumference}`}
                  strokeDashoffset={-pLen}
                  className="transition-all duration-300"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="var(--text-secondary)"
                  strokeWidth="8"
                  strokeDasharray={`${fLen} ${circumference}`}
                  strokeDashoffset={-(pLen + cLen)}
                  opacity="0.55"
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-xl font-medium text-[var(--text-primary)] tabular-nums">
                  {boxTotals.kcal.toLocaleString()}
                </span>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  kcal
                </span>
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-3 pt-4 border-t border-[var(--border-hairline)] font-mono">
            <div>
              <dt className="text-[11px] text-[var(--accent-brand)]">Protein</dt>
              <dd className="text-[15px] font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
                {boxTotals.proteinG}g
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[var(--text-secondary)]">Carbs</dt>
              <dd className="text-[15px] font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
                {boxTotals.carbsG}g
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[var(--text-secondary)]">Fats</dt>
              <dd className="text-[15px] font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
                {boxTotals.fatsG}g
              </dd>
            </div>
          </dl>
        </div>

        {/* Bottom Full-Width Meal Slots Ledger */}
        <div className="bento-cell lg:col-span-12 divide-y divide-[var(--border-hairline)]">
          {activeMeals.map((entry) => {
            const { slot, dish, optionIndex } = entry;
            const isDrawerOpen = openSwapSlotId === slot.id;

            return (
              <div key={slot.id}>
                <div className="px-5 sm:px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--bg-canvas)]/60 transition-colors">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-[var(--text-secondary)]">
                      <span className="font-mono">{slot.indexLabel}.</span>
                      <span>{slot.slotTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{slot.timing}</span>
                    </div>
                    <h4 className="text-[15px] font-medium text-[var(--text-primary)]">
                      {dish.name}
                    </h4>
                    <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                      {dish.rawBreakdown}
                    </p>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-5 shrink-0">
                    <div className="font-mono text-[12px] text-left sm:text-right tabular-nums space-y-0.5">
                      <div className="text-[var(--text-primary)] font-medium">
                        {entry.scaledKcal} kcal · ₹{entry.scaledPriceInr}
                      </div>
                      <div className="text-[var(--text-secondary)]">
                        {entry.scaledProteinG}g P · {entry.scaledCarbsG}g C · {entry.scaledFatsG}g F
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-expanded={isDrawerOpen}
                      onClick={() => setOpenSwapSlotId(isDrawerOpen ? null : slot.id)}
                      className={`inline-flex items-center gap-1.5 h-9 px-3.5 border rounded-none text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)] ${
                        isDrawerOpen
                          ? "bg-[var(--accent-brand-subtle)] border-[var(--accent-brand-border)] text-[var(--accent-brand)]"
                          : "bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      <span>Swap</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 ${
                          isDrawerOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {isDrawerOpen && (
                  <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-5 sm:p-7">
                    <p className="text-[12px] text-[var(--text-secondary)] mb-3">
                      Select alternative for {slot.slotTitle.toLowerCase()}
                    </p>
                    <div className="bento-grid grid-cols-1 md:grid-cols-3">
                      {slot.options.map((opt, idx) => {
                        const selected = idx === optionIndex;
                        const optKcal = Math.round((opt.kcal * scaleFactor) / 5) * 5;
                        const optP = Math.round(opt.proteinG * scaleFactor);
                        const optPrice = Math.round(
                          opt.priceInr * (0.45 + 0.55 * scaleFactor)
                        );
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              selectDishForSlot(slot.id, idx);
                              setOpenSwapSlotId(null);
                            }}
                            className={`text-left p-4 sm:p-5 transition-colors cursor-pointer flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-brand)] ${
                              selected
                                ? "bg-[var(--accent-brand-subtle)]"
                                : "bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/55"
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-[13px] font-medium text-[var(--text-primary)] leading-snug">
                                  {opt.name}
                                </span>
                                {selected && (
                                  <Check className="w-4 h-4 text-[var(--accent-brand)] shrink-0 mt-0.5" />
                                )}
                              </div>
                              <p className="text-[12px] text-[var(--text-secondary)] leading-snug">
                                {opt.rawBreakdown}
                              </p>
                            </div>
                            <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border-hairline)] font-mono text-[11px] tabular-nums">
                              <span className="text-[var(--text-secondary)]">
                                {optKcal} kcal · {optP}g P
                              </span>
                              <span className="text-[var(--text-primary)] font-medium">
                                ₹{optPrice}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Summary Action Footer Cell */}
        <div className="bento-cell lg:col-span-12 px-5 sm:px-7 py-5 bg-[var(--bg-canvas)]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 font-mono">
              <span className="text-[13px] text-[var(--text-secondary)]">
                Daily plan total
              </span>
              <span className="text-lg font-medium text-[var(--text-primary)] tabular-nums">
                ₹{boxTotals.priceInr}/day
              </span>
              <span className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                {boxTotals.kcal.toLocaleString()} kcal · {boxTotals.proteinG}g protein
              </span>
            </div>
            <p className="text-[12px] text-[var(--text-secondary)]">
              {planLocked
                ? "Plan saved to your current profile."
                : "Adjust any dish or portion scaling before saving."}
            </p>
          </div>

          {planLocked ? (
            <button
              type="button"
              onClick={onOpenDashboard}
              className="h-10 px-5 bg-[var(--accent-brand)] hover:opacity-90 text-white rounded-none text-[13px] font-medium transition-opacity cursor-pointer whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? "Open dashboard" : "Sign in to open dashboard"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPlanLocked(true)}
              className="h-10 px-5 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Lock daily plan
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

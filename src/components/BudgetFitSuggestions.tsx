"use client";

import React, { useState } from "react";
import { Check, ChevronDown, Loader2 } from "lucide-react";
import type { OriginCountryId } from "@/lib/origin-country-standards";
import {
  formatBudgetMoney,
  type BillingCadence,
} from "@/lib/budget-planner-data";
import type {
  BudgetFitReport,
  BudgetSuggestionOption,
} from "@/lib/budget-fit-engine";
import {
  AI_FOCUS_META,
  type AiBudgetOptimizationPlan,
  type AiOptimizationFocus,
} from "@/lib/budget-ai-types";

interface BudgetFitSuggestionsProps {
  report: BudgetFitReport;
  countryId: OriginCountryId;
  cadence: BillingCadence;
  onApplySuggestion: (option: BudgetSuggestionOption) => void;
  onMatchFloor: (floorMonthlyInr: number) => void;
  aiFocus: AiOptimizationFocus;
  setAiFocus: (focus: AiOptimizationFocus) => void;
  aiNote: string;
  setAiNote: (note: string) => void;
  aiLoading: boolean;
  aiError: string | null;
  aiResult: AiBudgetOptimizationPlan | null;
  aiApplied: boolean;
  onGenerateAi: () => void;
  onApplyAi: () => void;
}

function toCadenceAmount(monthlyInr: number, cadence: BillingCadence): number {
  if (cadence === "daily") return monthlyInr / 30;
  if (cadence === "weekly") return (monthlyInr * 7) / 30;
  return monthlyInr;
}

export default function BudgetFitSuggestions({
  report,
  countryId,
  cadence,
  onApplySuggestion,
  onMatchFloor,
  aiFocus,
  setAiFocus,
  aiNote,
  setAiNote,
  aiLoading,
  aiError,
  aiResult,
  aiApplied,
  onGenerateAi,
  onApplyAi,
}: BudgetFitSuggestionsProps) {
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(false);

  const periodSuffix = cadence === "daily" ? "/day" : cadence === "weekly" ? "/wk" : "/mo";

  const handleApply = (opt: BudgetSuggestionOption) => {
    onApplySuggestion(opt);
    setAppliedId(opt.id);
    window.setTimeout(() => {
      setAppliedId((curr) => (curr === opt.id ? null : curr));
    }, 2000);
  };

  return (
    <section aria-labelledby="suggested-plans-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1">
          <p className="text-[12px] text-[var(--text-secondary)]">
            02 · Suggested inside your manual budget
          </p>
          <h2
            id="suggested-plans-heading"
            className="font-heading text-xl sm:text-2xl font-semibold text-[var(--text-primary)]"
          >
            Best-suited plans for{" "}
            <span className="font-mono tabular-nums text-[var(--accent-brand)]">
              {formatBudgetMoney(toCadenceAmount(report.monthlyCapInr, cadence), countryId)}
              {periodSuffix}
            </span>
          </h2>
        </div>

        <p className="text-[12px] text-[var(--text-secondary)]">
          Calculated live · One-click apply updates configurator &amp; ledger
        </p>
      </div>

      {report.isBelowFloor && (
        <div className="border border-[var(--accent-brand-border)] bg-[var(--accent-brand-subtle)] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-[13px] font-medium text-[var(--accent-brand)]">
              Target is below the minimum viable whole-food floor
            </p>
            <p className="text-[12px] text-[var(--text-secondary)]">
              Lowest whole-food configuration starts at{" "}
              <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                {formatBudgetMoney(toCadenceAmount(report.floorMonthlyInr, cadence), countryId)}
                {periodSuffix}
              </span>
              . Showing the closest practical options below.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onMatchFloor(report.floorMonthlyInr)}
            className="h-9 px-4 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Match minimum floor
          </button>
        </div>
      )}

      {/* 3-Column Gap-Free Hairline Bento Suggestions */}
      <div className="bento-grid grid-cols-1 md:grid-cols-3">
        {report.suggestions.map((opt) => {
          const isApplied = appliedId === opt.id;
          const displayCost = toCadenceAmount(opt.monthlyNetInr, cadence);
          const displayVariance = toCadenceAmount(Math.abs(opt.varianceInr), cadence);

          return (
            <article
              key={opt.id}
              className="bento-cell p-5 sm:p-7 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="text-[var(--text-secondary)]">{opt.rankLabel}</span>
                  <span
                    className={`font-mono text-[11px] font-medium ${
                      opt.fitsBudget
                        ? "text-[var(--accent-positive)]"
                        : "text-[var(--accent-brand)]"
                    }`}
                  >
                    {opt.fitsBudget ? "Fits cap" : "Above cap"}
                  </span>
                </div>

                <div>
                  <h3 className="text-[16px] font-semibold text-[var(--text-primary)] leading-snug">
                    {opt.title}
                  </h3>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-1">
                    {opt.subtitle}
                  </p>
                </div>

                <div className="py-3.5 border-y border-[var(--border-hairline)] space-y-1">
                  <p className="font-mono text-2xl font-medium text-[var(--text-primary)] tabular-nums">
                    {formatBudgetMoney(displayCost, countryId)}
                    <span className="text-[12px] font-normal text-[var(--text-secondary)] ml-1">
                      {periodSuffix}
                    </span>
                  </p>
                  <p className="font-mono text-[12px] tabular-nums text-[var(--text-secondary)]">
                    {opt.fitsBudget
                      ? `Saves ${formatBudgetMoney(displayVariance, countryId)}${periodSuffix}`
                      : `Over by ${formatBudgetMoney(displayVariance, countryId)}${periodSuffix}`}
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-3 font-mono text-[12px]">
                  <div>
                    <dt className="text-[11px] text-[var(--text-secondary)]">Protein / day</dt>
                    <dd className="text-[var(--text-primary)] font-medium tabular-nums mt-0.5">
                      {opt.proteinG}g
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[var(--text-secondary)]">Energy / day</dt>
                    <dd className="text-[var(--text-primary)] font-medium tabular-nums mt-0.5">
                      {opt.kcal.toLocaleString()} kcal
                    </dd>
                  </div>
                </dl>

                <ul className="space-y-1.5 text-[12px] text-[var(--text-secondary)] pt-1">
                  {opt.highlights.map((line) => (
                    <li key={line} className="leading-snug">
                      · {line}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleApply(opt)}
                className={`w-full h-10 px-4 rounded-none text-[13px] font-medium border transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                  isApplied
                    ? "bg-[var(--accent-positive-subtle)] border-[var(--accent-positive)] text-[var(--accent-positive)]"
                    : opt.fitsBudget
                      ? "bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] border-[var(--accent-action)] text-[var(--accent-action-fg)]"
                      : "bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--text-primary)]"
                }`}
              >
                {isApplied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Applied</span>
                  </>
                ) : (
                  <span>Apply this plan</span>
                )}
              </button>
            </article>
          );
        })}
      </div>

      {/* Collapsible Optional Custom Pantry Blueprint */}
      <div id="ai-budget-optimizer" className="bento-grid grid-cols-1">
        <div className="bento-cell">
          <button
            type="button"
            aria-expanded={aiOpen}
            onClick={() => setAiOpen((v) => !v)}
            className="w-full px-5 sm:px-7 py-4 flex items-center justify-between gap-4 text-left hover:bg-[var(--bg-canvas)]/55 transition-colors cursor-pointer"
          >
            <div>
              <p className="text-[13px] font-medium text-[var(--text-primary)]">
                Optional custom pantry &amp; grocery swap blueprint
              </p>
              <p className="text-[12px] text-[var(--text-secondary)]">
                Generate tailored weekly grocery swaps inside your manual cap using custom notes
              </p>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[var(--text-secondary)] shrink-0 transition-transform duration-150 ${
                aiOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {aiOpen && (
            <div className="border-t border-[var(--border-hairline)] p-5 sm:p-7 space-y-5 bg-[var(--bg-canvas)]/45">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 space-y-2">
                  <span className="block text-[12px] text-[var(--text-secondary)]">
                    Optimization priority
                  </span>
                  <div className="bento-grid grid-cols-2">
                    {(Object.keys(AI_FOCUS_META) as AiOptimizationFocus[]).map((focusId) => {
                      const active = aiFocus === focusId;
                      return (
                        <button
                          key={focusId}
                          type="button"
                          onClick={() => setAiFocus(focusId)}
                          className={`px-3 py-2.5 text-left text-[12px] transition-colors cursor-pointer ${
                            active
                              ? "bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] font-medium"
                              : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {AI_FOCUS_META[focusId].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="custom-pantry-note"
                      className="block text-[12px] text-[var(--text-secondary)]"
                    >
                      Dietary constraints or local market notes (optional)
                    </label>
                    <input
                      id="custom-pantry-note"
                      type="text"
                      value={aiNote}
                      onChange={(e) => setAiNote(e.target.value)}
                      placeholder="e.g. No soy chunks, local hostel kitchen, prefer eggs and curd"
                      className="w-full h-11 px-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-none text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                    />
                  </div>
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={onGenerateAi}
                      className="h-10 px-5 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] disabled:opacity-60 text-[var(--accent-action-fg)] rounded-none text-[13px] font-medium transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      {aiLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{aiLoading ? "Generating..." : "Generate blueprint"}</span>
                    </button>
                  </div>
                </div>
              </div>

              {aiError && (
                <p role="alert" className="text-[12px] text-[var(--accent-brand)]">
                  {aiError}
                </p>
              )}

              {aiResult && (
                <div className="bento-grid grid-cols-1 lg:grid-cols-12">
                  <div className="bento-cell lg:col-span-8 p-5 space-y-2.5">
                    <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                      {aiResult.strategyHeadline}
                    </p>
                    <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                      {aiResult.strategySummary}
                    </p>
                    {aiResult.smartSwaps.length > 0 && (
                      <ul className="pt-2 border-t border-[var(--border-hairline)] space-y-1 text-[12px] text-[var(--text-secondary)]">
                        {aiResult.smartSwaps.slice(0, 4).map((swap, idx) => (
                          <li key={`${swap.replaceItem}-${idx}`}>
                            Swap <span className="text-[var(--text-primary)]">{swap.replaceItem}</span>{" "}
                            → <span className="text-[var(--text-primary)]">{swap.useInstead}</span>
                            {swap.estimatedSavingsNote ? ` (${swap.estimatedSavingsNote})` : ""}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="bento-cell lg:col-span-4 p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-1 font-mono text-[12px] text-[var(--text-secondary)]">
                      <div className="text-[var(--text-primary)] font-medium">
                        {aiResult.recommendedMealsPerDay} meals/day · {aiResult.recommendedDietTier.replace(/_/g, " ")}
                      </div>
                      <div>{aiResult.recommendedSourcingMode.replace(/_/g, " ")}</div>
                    </div>
                    <button
                      type="button"
                      onClick={onApplyAi}
                      className={`h-10 px-4 rounded-none text-[13px] font-medium border cursor-pointer ${
                        aiApplied
                          ? "bg-[var(--accent-positive-subtle)] border-[var(--accent-positive)] text-[var(--accent-positive)]"
                          : "bg-[var(--accent-action)] text-[var(--accent-action-fg)] border-[var(--accent-action)]"
                      }`}
                    >
                      {aiApplied ? "Applied to plan" : "Apply blueprint"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

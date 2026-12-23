"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  Droplets,
  FileDown,
  Leaf,
  Scale,
  ShieldCheck,
  Table2,
  Utensils,
} from "lucide-react";
import SubpageHeader, { type SubpageNavItem } from "@/components/SubpageHeader";
import BalancedDietCanvasCard from "@/components/BalancedDietCanvasCard";
import BodyNutritionCalculatorForm from "@/components/BodyNutritionCalculatorForm";
import {
  BALANCED_DIET_BY_AGE,
  type BalancedDietAgePlan,
  type DietPreference,
  type SexViewMode,
} from "@/lib/balanced-diet-data";
import {
  exportBalancedDietPdf,
  type PersonalNutritionPdfSnapshot,
} from "@/lib/balanced-diet-pdf";
import type { LifeEpochId } from "@/lib/ideal-ages-data";
import {
  readBalancedDietSyncProfile,
  saveBalancedDietSyncProfile,
} from "@/lib/balanced-diet-sync";

const BALANCED_DIET_NAV: SubpageNavItem[] = [
  { label: "Nutrition Form", href: "#nutrition-calculator", isAnchor: true },
  { label: "Meal Blueprint", href: "#meal-blueprint", isAnchor: true },
  { label: "Budget Planner", href: "/budget-planner" },
  { label: "BMI Meter", href: "/bmi-meter" },
  { label: "Ideal Ages (1–120)", href: "/ideal-ages" },
];

export default function BalancedDietPage() {
  const [selectedEpochId, setSelectedEpochId] = useState<LifeEpochId>("yuva");
  const [sexView, setSexView] = useState<SexViewMode>("both");
  const [dietPref, setDietPref] = useState<DietPreference>("veg");
  const [copied, setCopied] = useState(false);
  const [pdfExported, setPdfExported] = useState(false);
  const personalSnapshotGetterRef = useRef<
    (() => PersonalNutritionPdfSnapshot) | null
  >(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const saved = readBalancedDietSyncProfile();
      if (!saved) return;
      setDietPref(saved.dietPreference);
      setSelectedEpochId(saved.epochId);
      setSexView(saved.gender);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleDietPrefChange = (nextPref: DietPreference) => {
    setDietPref(nextPref);
    const existing = readBalancedDietSyncProfile();
    if (existing) {
      saveBalancedDietSyncProfile({
        ...existing,
        dietPreference: nextPref,
        updatedAt: new Date().toISOString(),
      });
    }
  };

  const activePlan: BalancedDietAgePlan = useMemo(
    () =>
      BALANCED_DIET_BY_AGE.find((p) => p.epochId === selectedEpochId) ??
      BALANCED_DIET_BY_AGE[3],
    [selectedEpochId]
  );

  const handleDownloadPdf = useCallback(() => {
    const personal = personalSnapshotGetterRef.current
      ? personalSnapshotGetterRef.current()
      : null;
    exportBalancedDietPdf({
      plan: activePlan,
      dietPref,
      sexView,
      personal,
    });
    setPdfExported(true);
    setTimeout(() => setPdfExported(false), 2400);
  }, [activePlan, dietPref, sexView]);

  const showMale = sexView === "both" || sexView === "male";
  const showFemale = sexView === "both" || sexView === "female";

  const handleCopyMealPlan = async () => {
    const modeLabel =
      dietPref === "veg" ? "Vegetarian (Sattvic)" : "Eggetarian / Non-Veg";
    const lines = [
      `UCHITATVAM BALANCED DIET MEAL PLAN · ${activePlan.sanskrit} (${activePlan.ageRange})`,
      `Style: ${modeLabel} | Plate Ratio: ${activePlan.plateRatio.vegetablesFruitsPct}% Veg/Fruit · ${activePlan.plateRatio.proteinPct}% Protein · ${activePlan.plateRatio.wholeGrainsPct}% Whole Grains · ${activePlan.plateRatio.healthyFatsPct}% Healthy Fats`,
      ``,
      ...(showMale
        ? [
            `MALE DAILY TARGET: ${activePlan.male.dailyKcal} kcal | Protein ${activePlan.male.proteinG}g | Carbs ${activePlan.male.carbsG}g | Fats ${activePlan.male.fatsG}g | Fiber ${activePlan.male.fiberG}g | Water ${activePlan.male.waterL}L | Calcium ${activePlan.male.calciumMg}mg | Iron ${activePlan.male.ironMg}mg`,
          ]
        : []),
      ...(showFemale
        ? [
            `FEMALE DAILY TARGET: ${activePlan.female.dailyKcal} kcal | Protein ${activePlan.female.proteinG}g | Carbs ${activePlan.female.carbsG}g | Fats ${activePlan.female.fatsG}g | Fiber ${activePlan.female.fiberG}g | Water ${activePlan.female.waterL}L | Calcium ${activePlan.female.calciumMg}mg | Iron ${activePlan.female.ironMg}mg`,
          ]
        : []),
      ``,
      `FULL-DAY 6-MEAL BLUEPRINT`,
      ...activePlan.meals.map((m) => {
        const dish = dietPref === "veg" ? m.vegMeal : m.nonVegMeal;
        const portions = [
          showMale
            ? `Male: ${m.malePortion} (${m.maleKcal} kcal, ${m.maleProteinG}g P)`
            : null,
          showFemale
            ? `Female: ${m.femalePortion} (${m.femaleKcal} kcal, ${m.femaleProteinG}g P)`
            : null,
        ]
          .filter(Boolean)
          .join(" | ");
        return `- ${m.timing} ${m.slotName}: ${dish} — ${portions}`;
      }),
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard restricted
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] text-[var(--text-primary)] dark:text-[var(--text-primary)] selection:bg-[var(--accent-brand-subtle)] selection:text-[var(--text-primary)] transition-colors">
      <SubpageHeader navItems={BALANCED_DIET_NAV} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 sm:space-y-14">
        {/* Intro Header */}
        <section className="space-y-4 max-w-4xl">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
            Universal Ahara Standard · Ages 1 to 120 Years · Male &amp; Female Balanced Diet Meals
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--text-primary)] dark:text-white leading-[1.1]">
            Balanced Diet Meals for{" "}
            <span className="text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">All Ideal Ages</span>
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed max-w-3xl">
            Complete full-day balanced Indian whole-food meal plans calibrated
            separately for both Male and Female physiology across every human
            life stage from age 1 to 120. Switch between Vegetarian Sattvic and
            Eggetarian/Non-Veg options, compare exact Male vs. Female portion
            sizes, and download a printable Thali plate reference card.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
            <span>Personal 34-Nutrient Body Form</span>
            <span>·</span>
            <span>8 Universal Age Stages (1–120 yrs)</span>
            <span>·</span>
            <span>Dedicated Male &amp; Female Portions</span>
            <span>·</span>
            <span>6 Structured Meals / Day</span>
          </div>
        </section>

        {/* Personal Body Nutrition Calculator Form (Age, Height, Weight, Gender -> All 34 Nutrients) */}
        <BodyNutritionCalculatorForm
          dietPreference={dietPref}
          onSyncToMealPlan={(epochId, selectedGender) => {
            setSelectedEpochId(epochId);
            setSexView(selectedGender);
          }}
          onDownloadPdf={handleDownloadPdf}
          pdfExported={pdfExported}
          snapshotGetterRef={personalSnapshotGetterRef}
        />

        {/* Interactive Age Epoch Selector & Filter Bar */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {BALANCED_DIET_BY_AGE.map((plan) => {
              const isSelected = plan.epochId === activePlan.epochId;
              return (
                <button
                  key={plan.epochId}
                  type="button"
                  onClick={() => setSelectedEpochId(plan.epochId)}
                  className={`px-3.5 py-2 rounded-[2px] text-xs font-bold transition-colors cursor-pointer border whitespace-nowrap shrink-0 ${
                    isSelected
                      ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] border-[var(--accent-brand-border)] dark:border-[var(--accent-brand-border)]"
                      : "bg-white dark:bg-[var(--bg-surface)] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] border-[var(--border-hairline)] dark:border-[var(--border-hairline)] hover:border-[var(--accent-brand)] dark:hover:border-[var(--accent-brand)]"
                  }`}
                >
                  {plan.ageRange} · {plan.sanskrit}
                </button>
              );
            })}
          </div>

          {/* Filter & Utility Toolbar */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 pt-2 border-t border-[var(--border-hairline)] dark:border-[var(--border-hairline)]">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 w-full xl:w-auto">
              {/* Sex View Mode */}
              <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-[2px] bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] w-full sm:w-auto">
                {(
                  [
                    { id: "both", label: "Compare Male & Female", shortLabel: "Both" },
                    { id: "male", label: "Male Plan", shortLabel: "Male" },
                    { id: "female", label: "Female Plan", shortLabel: "Female" },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setSexView(mode.id)}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap text-center ${
                      sexView === mode.id
                        ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
                        : "text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span className="sm:hidden">{mode.shortLabel}</span>
                    <span className="hidden sm:inline">{mode.label}</span>
                  </button>
                ))}
              </div>

              {/* Veg vs Non-Veg Preference */}
              <div className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-[2px] bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleDietPrefChange("veg")}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    dietPref === "veg"
                      ? "bg-emerald-500 dark:bg-emerald-400 text-white dark:text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Leaf className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden">Vegetarian</span>
                  <span className="hidden sm:inline">Vegetarian (Sattvic)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDietPrefChange("nonveg")}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    dietPref === "nonveg"
                      ? "bg-[var(--accent-brand)] text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Utensils className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden">Egg / Non-Veg</span>
                  <span className="hidden sm:inline">Eggetarian / Non-Veg</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-bold bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {pdfExported ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Downloaded PDF</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyMealPlan}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-semibold bg-white hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-surface)] dark:hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] dark:text-white border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-[var(--accent-brand)]" />
                    <span className="text-emerald-700 dark:text-[var(--accent-brand)]">Copied Meal Plan</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                    <span>Copy Meal Plan</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Active Age Stage Overview & Male vs Female Daily Macro Cards */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
              Active Stage · {activePlan.ageRange} · {activePlan.sanskrit} (
              {activePlan.english})
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] dark:text-white tracking-tight">
              Male vs. Female Daily Nutritional Targets ({activePlan.ageRange})
            </h2>
            <p className="text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)] max-w-3xl leading-relaxed">
              {activePlan.summary}
            </p>
          </div>

          <div
            className={`grid grid-cols-1 ${
              sexView === "both" ? "lg:grid-cols-2" : "lg:grid-cols-1"
            } gap-6`}
          >
            {showMale && (
              <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-6 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)]">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
                      Male Reference Target · {activePlan.ageRange}
                    </p>
                    <h3 className="text-2xl sm:text-3xl font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums mt-1">
                      {activePlan.male.dailyKcal.toLocaleString()} kcal
                      <span className="text-xs font-normal text-[var(--text-secondary)] dark:text-[var(--text-secondary)] ml-2">
                        / day
                      </span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-sky-700 dark:text-sky-300 tabular-nums">
                    <Droplets className="w-3.5 h-3.5" />
                    <span>{activePlan.male.waterL} L Water</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 text-left">
                  <div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Protein
                    </span>
                    <span className="text-base font-mono font-bold text-[var(--accent-brand)] dark:text-[var(--accent-brand)] tabular-nums">
                      {activePlan.male.proteinG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Carbs
                    </span>
                    <span className="text-base font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                      {activePlan.male.carbsG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Fats
                    </span>
                    <span className="text-base font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                      {activePlan.male.fatsG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Fiber
                    </span>
                    <span className="text-base font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {activePlan.male.fiberG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Calcium
                    </span>
                    <span className="text-base font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                      {activePlan.male.calciumMg}mg
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Iron
                    </span>
                    <span className="text-base font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                      {activePlan.male.ironMg}mg
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--border-hairline)] dark:border-[var(--border-hairline)] space-y-1.5">
                  <p className="text-xs font-mono text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
                    Priority Micronutrients: {activePlan.male.keyMicronutrients}
                  </p>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
                    {activePlan.male.physiologicalFocus}
                  </p>
                </div>
              </div>
            )}

            {showFemale && (
              <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-6 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)]">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      Female Reference Target · {activePlan.ageRange}
                    </p>
                    <h3 className="text-2xl sm:text-3xl font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums mt-1">
                      {activePlan.female.dailyKcal.toLocaleString()} kcal
                      <span className="text-xs font-normal text-[var(--text-secondary)] dark:text-[var(--text-secondary)] ml-2">
                        / day
                      </span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-sky-700 dark:text-sky-300 tabular-nums">
                    <Droplets className="w-3.5 h-3.5" />
                    <span>{activePlan.female.waterL} L Water</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 text-left">
                  <div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Protein
                    </span>
                    <span className="text-base font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {activePlan.female.proteinG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Carbs
                    </span>
                    <span className="text-base font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                      {activePlan.female.carbsG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Fats
                    </span>
                    <span className="text-base font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                      {activePlan.female.fatsG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Fiber
                    </span>
                    <span className="text-base font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {activePlan.female.fiberG}g
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Calcium
                    </span>
                    <span className="text-base font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                      {activePlan.female.calciumMg}mg
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Iron
                    </span>
                    <span className="text-base font-mono font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                      {activePlan.female.ironMg}mg
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--border-hairline)] dark:border-[var(--border-hairline)] space-y-1.5">
                  <p className="text-xs font-mono text-emerald-700 dark:text-emerald-300">
                    Priority Micronutrients:{" "}
                    {activePlan.female.keyMicronutrients}
                  </p>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
                    {activePlan.female.physiologicalFocus}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Full-Day 6-Meal Balanced Blueprint */}
        <section id="meal-blueprint" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)] pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
                <Clock className="w-3.5 h-3.5" />
                <span>Full-Day Meal Architecture</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] dark:text-white tracking-tight">
                6-Meal Balanced Diet Blueprint ({activePlan.sanskrit} ·{" "}
                {activePlan.ageRange})
              </h2>
            </div>
            <p className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
              Showing:{" "}
              {dietPref === "veg"
                ? "Vegetarian (Sattvic Whole Food)"
                : "Eggetarian / Clean Non-Veg"}
            </p>
          </div>

          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] divide-y divide-[#E4EAE4] dark:divide-[var(--border-hairline)] overflow-hidden">
            {activePlan.meals.map((meal, index) => {
              const dish = dietPref === "veg" ? meal.vegMeal : meal.nonVegMeal;
              return (
                <div
                  key={meal.id}
                  className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start hover:bg-[var(--bg-canvas)] dark:hover:bg-[#161F1A]/60 transition-colors"
                >
                  {/* Time & Meal Slot */}
                  <div className="lg:col-span-3 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="text-[var(--accent-brand)] dark:text-[var(--accent-brand)] font-bold tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[#8B968E] dark:text-[var(--text-secondary)]">·</span>
                      <span className="text-[var(--text-primary)] dark:text-white font-semibold tabular-nums">
                        {meal.timing}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[var(--text-primary)] dark:text-white">
                      {meal.slotName}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">{meal.plateRole}</p>
                  </div>

                  {/* Balanced Dish Composition */}
                  <div
                    className={`${
                      sexView === "both" ? "lg:col-span-4" : "lg:col-span-5"
                    } space-y-1`}
                  >
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                      Balanced Meal Composition
                    </span>
                    <p className="text-sm text-[var(--text-primary)] dark:text-[var(--text-primary)] leading-relaxed">
                      {dish}
                    </p>
                  </div>

                  {/* Male & Female Portion Columns */}
                  <div
                    className={`${
                      sexView === "both"
                        ? "lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
                        : "lg:col-span-4"
                    }`}
                  >
                    {showMale && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs font-mono">
                          <span className="text-[var(--accent-brand)] dark:text-[var(--accent-brand)] font-bold">Male</span>
                          <span className="text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
                            {meal.maleKcal} kcal · {meal.maleProteinG}g P
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
                          {meal.malePortion}
                        </p>
                      </div>
                    )}

                    {showFemale && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs font-mono">
                          <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                            Female
                          </span>
                          <span className="text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
                            {meal.femaleKcal} kcal · {meal.femaleProteinG}g P
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
                          {meal.femalePortion}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Age-Stage Universal Nutrition Principles */}
          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                Key Execution Rules for {activePlan.sanskrit} (
                {activePlan.ageRange})
              </span>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
              {activePlan.universalRules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[var(--accent-brand)] dark:text-[var(--accent-brand)] mt-0.5 shrink-0 tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Downloadable Static Canvas Thali Plate & Macro Card */}
        <section id="plate-visual" className="scroll-mt-24">
          <BalancedDietCanvasCard
            plan={activePlan}
            dietPreference={dietPref}
            onDownloadPdf={handleDownloadPdf}
            pdfExported={pdfExported}
          />
        </section>

        {/* All Ideal Ages (1 to 120) Male vs Female Balanced Diet Matrix */}
        <section id="all-ages-matrix" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)] pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
                <Table2 className="w-3.5 h-3.5" />
                <span>Complete Lifespan Overview</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] dark:text-white tracking-tight">
                All Ideal Ages (1–120) · Male &amp; Female Daily Diet Matrix
              </h2>
            </div>
            <p className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
              Click any age bracket row to open its full 6-meal plan above
            </p>
          </div>

          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--bg-subtle)] dark:bg-[#0F1411] border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                  <tr>
                    <th className="py-3.5 px-4 whitespace-nowrap">Age Stage</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Male kcal / Protein
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Female kcal / Protein
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Water (M / F)
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Calcium (M / F)
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Iron (M / F)
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Plate Ratio (V · P · G · F)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4EAE4] dark:divide-[var(--border-hairline)] text-xs">
                  {BALANCED_DIET_BY_AGE.map((plan) => {
                    const isSelected = plan.epochId === activePlan.epochId;
                    return (
                      <tr
                        key={plan.epochId}
                        onClick={() => setSelectedEpochId(plan.epochId)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[var(--accent-brand-subtle)] dark:bg-[var(--accent-brand-subtle)]"
                            : "hover:bg-[var(--bg-canvas)] dark:hover:bg-[var(--bg-subtle)]"
                        }`}
                      >
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`font-bold ${
                              isSelected
                                ? "text-[var(--accent-brand)] dark:text-[var(--accent-brand)]"
                                : "text-[var(--text-primary)] dark:text-white"
                            }`}
                          >
                            {plan.sanskrit}
                          </span>
                          <span className="text-[#8B968E] dark:text-[var(--text-secondary)]"> · </span>
                          <span className="font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
                            {plan.ageRange}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[var(--accent-brand)] dark:text-[var(--accent-brand)] tabular-nums whitespace-nowrap">
                          {plan.male.dailyKcal.toLocaleString()} kcal ·{" "}
                          {plan.male.proteinG}g
                        </td>
                        <td className="py-3.5 px-4 font-mono text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap">
                          {plan.female.dailyKcal.toLocaleString()} kcal ·{" "}
                          {plan.female.proteinG}g
                        </td>
                        <td className="py-3.5 px-4 font-mono text-sky-700 dark:text-sky-300 tabular-nums whitespace-nowrap">
                          {plan.male.waterL} L / {plan.female.waterL} L
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
                          {plan.male.calciumMg} / {plan.female.calciumMg} mg
                        </td>
                        <td className="py-3.5 px-4 font-mono text-amber-700 dark:text-amber-300 tabular-nums whitespace-nowrap">
                          {plan.male.ironMg} / {plan.female.ironMg} mg
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
                          {plan.plateRatio.vegetablesFruitsPct}% ·{" "}
                          {plan.plateRatio.proteinPct}% ·{" "}
                          {plan.plateRatio.wholeGrainsPct}% ·{" "}
                          {plan.plateRatio.healthyFatsPct}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Cross-Navigation to Companion Reference Pages */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-8">
          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
                <Scale className="w-3.5 h-3.5" />
                <span>WHO Global &amp; Asian Dial</span>
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] dark:text-white">
                Precision BMI Meter
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
                Inspect your live semicircular BMI dial, BMI Prime, Ponderal
                Index, and height-calibrated WHO weight zones in Metric or
                Imperial units.
              </p>
            </div>
            <Link
              href="/bmi-meter"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-brand)] dark:text-[var(--accent-brand)] hover:underline whitespace-nowrap"
            >
              <span>Open BMI Meter</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
                <Scale className="w-3.5 h-3.5" />
                <span>Personalized Body Weight</span>
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] dark:text-white">
                Ideal Weight by Height &amp; Age (kg)
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
                Calculate custom target weight in kg for your exact height,
                frame, and age with tailored daily exercise frequency.
              </p>
            </div>
            <Link
              href="/weight-guide"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-brand)] dark:text-[var(--accent-brand)] hover:underline whitespace-nowrap"
            >
              <span>Open Weight Calculator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <Table2 className="w-3.5 h-3.5" />
                <span>Universal 1–120 Lifespan Charts</span>
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] dark:text-white">
                Ideal Ages Canvas Atlas (1–120 Years)
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
                Download high-resolution static HTML5 Canvas charts of universal
                weight, Prana calories, sleep, and vitality from age 1 to 120.
              </p>
            </div>
            <Link
              href="/ideal-ages"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-brand)] dark:text-[var(--accent-brand)] hover:underline whitespace-nowrap"
            >
              <span>Open Ideal Ages Atlas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  Calculator,
  Check,
  Copy,
  Droplets,
  FileDown,
  Flame,
  Globe,
  Scale,
  Sparkles,
} from "lucide-react";
import BmiMeterGauge from "@/components/BmiMeterGauge";
import {
  ORIGIN_COUNTRIES,
  getOriginCountryStandard,
  type OriginCountryId,
} from "@/lib/origin-country-standards";
import {
  ACTIVITY_OPTIONS,
  GOAL_OPTIONS,
  calculateFullBodyNutrition,
  cmToFeetInches,
  feetInchesToCm,
  formatHeightFeetInches,
  getFoodSourcesForPreference,
  kgToLb,
  lbToKg,
  type ActivityLevelId,
  type BiologicalGender,
  type NutrientCategoryId,
  type NutritionGoalId,
  type UnitSystem,
} from "@/lib/body-nutrition-calculator";
import type { DietPreference } from "@/lib/balanced-diet-data";
import type { LifeEpochId } from "@/lib/ideal-ages-data";
import type { PersonalNutritionPdfSnapshot } from "@/lib/balanced-diet-pdf";
import {
  readBalancedDietSyncProfile,
  saveBalancedDietSyncProfile,
} from "@/lib/balanced-diet-sync";

interface BodyNutritionCalculatorFormProps {
  dietPreference: DietPreference;
  onSyncToMealPlan: (epochId: LifeEpochId, gender: BiologicalGender) => void;
  onDownloadPdf?: () => void;
  pdfExported?: boolean;
  snapshotGetterRef?: React.MutableRefObject<(() => PersonalNutritionPdfSnapshot) | null>;
}

type FilterTabId = "all" | NutrientCategoryId;

const CATEGORY_TABS: { id: FilterTabId; label: string }[] = [
  { id: "macros", label: "Macronutrients (7)" },
  { id: "vitamins", label: "Vitamins (13)" },
  { id: "minerals", label: "Minerals (10)" },
  { id: "hydration", label: "Hydration & Balance (4)" },
  { id: "all", label: "All 34 Nutrients" },
];

export default function BodyNutritionCalculatorForm({
  dietPreference,
  onSyncToMealPlan,
  onDownloadPdf,
  pdfExported = false,
  snapshotGetterRef,
}: BodyNutritionCalculatorFormProps) {
  // Origin Country & Global unit system (SI Metric vs US/UK Imperial)
  const [originCountry, setOriginCountry] = useState<OriginCountryId>("IN");
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("metric");

  // Form inputs (canonical values stored in metric cm/kg + imperial draft inputs synced seamlessly)
  const [gender, setGender] = useState<BiologicalGender>("male");
  const [ageInput, setAgeInput] = useState<string>("28");
  const [heightCmInput, setHeightCmInput] = useState<string>("174");
  const [heightFtInput, setHeightFtInput] = useState<string>("5");
  const [heightInInput, setHeightInInput] = useState<string>("9");
  const [weightKgInput, setWeightKgInput] = useState<string>("70");
  const [weightLbInput, setWeightLbInput] = useState<string>("154.3");

  const [activity, setActivity] = useState<ActivityLevelId>("moderate");
  const [goal, setGoal] = useState<NutritionGoalId>("maintain");

  const router = useRouter();
  const [activeTab, setActiveTab] = useState<FilterTabId>("all");
  const [formError, setFormError] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const [hasSavedSync, setHasSavedSync] = useState(false);
  const hasInteractedRef = useRef(false);

  // Sync canonical metric values from whichever unit system is active
  const parsedAge = Math.max(1, Math.min(120, Number(ageInput) || 28));
  const parsedHeightCm =
    unitSystem === "metric"
      ? Math.max(50, Math.min(230, Number(heightCmInput) || 174))
      : Math.max(
          50,
          Math.min(
            230,
            feetInchesToCm(Number(heightFtInput) || 5, Number(heightInInput) || 0)
          )
        );
  const parsedWeightKg =
    unitSystem === "metric"
      ? Math.max(7, Math.min(200, Number(weightKgInput) || 70))
      : Math.max(7, Math.min(200, lbToKg(Number(weightLbInput) || 154)));

  const handleUnitSystemChange = (nextUnit: UnitSystem) => {
    if (nextUnit === unitSystem) return;
    hasInteractedRef.current = true;
    if (nextUnit === "imperial") {
      const { feet, inches } = cmToFeetInches(parsedHeightCm);
      setHeightFtInput(String(feet));
      setHeightInInput(String(inches));
      setWeightLbInput(String(kgToLb(parsedWeightKg)));
    } else {
      setHeightCmInput(String(Math.round(parsedHeightCm)));
      setWeightKgInput(String(Number(parsedWeightKg.toFixed(1))));
    }
    setFormError(null);
    setUnitSystem(nextUnit);
  };

  const handleOriginCountryChange = (nextCountry: OriginCountryId) => {
    hasInteractedRef.current = true;
    setOriginCountry(nextCountry);
    const std = getOriginCountryStandard(nextCountry);
    if (std.defaultUnitSystem !== unitSystem) {
      handleUnitSystemChange(std.defaultUnitSystem);
    }
  };

  const countryStandard = useMemo(
    () => getOriginCountryStandard(originCountry),
    [originCountry]
  );

  const result = useMemo(
    () =>
      calculateFullBodyNutrition({
        age: parsedAge,
        heightCm: parsedHeightCm,
        weightKg: parsedWeightKg,
        gender,
        activity,
        goal,
        unitSystem,
        originCountry,
      }),
    [
      parsedAge,
      parsedHeightCm,
      parsedWeightKg,
      gender,
      activity,
      goal,
      unitSystem,
      originCountry,
    ]
  );

  const visibleNutrients = useMemo(() => {
    if (activeTab === "all") return result.nutrients;
    return result.nutrients.filter((n) => n.category === activeTab);
  }, [result.nutrients, activeTab]);

  const bmiToneClass =
    result.bmiCategory === "normal"
      ? "text-emerald-700 dark:text-emerald-300"
      : result.bmiCategory === "underweight"
      ? "text-sky-700 dark:text-sky-300"
      : result.bmiCategory === "overweight"
      ? "text-[var(--accent-brand)] dark:text-[var(--accent-brand)]"
      : "text-amber-700 dark:text-amber-400";

  const bmiDeltaText = useMemo(() => {
    if (result.weightDeltaFromHealthyKg === 0) {
      return "Inside WHO healthy weight range";
    }
    const isAbove = result.weightDeltaFromHealthyKg > 0;
    const absKg = Math.abs(result.weightDeltaFromHealthyKg);
    const amountLabel =
      unitSystem === "imperial"
        ? `${kgToLb(absKg)} lb`
        : `${absKg.toFixed(1)} kg`;
    return isAbove
      ? `+${amountLabel} above WHO upper healthy band`
      : `-${amountLabel} below WHO lower healthy band`;
  }, [result.weightDeltaFromHealthyKg, unitSystem]);

  const idealRangeLabel =
    unitSystem === "imperial"
      ? `${result.idealWeightMinLb}–${result.idealWeightMaxLb} lb`
      : `${Math.round(result.idealWeightMinKg)}–${Math.round(result.idealWeightMaxKg)} kg`;

  const displayHeightSummary =
    unitSystem === "imperial"
      ? `${formatHeightFeetInches(parsedHeightCm)} (${Math.round(parsedHeightCm)} cm)`
      : `${Math.round(parsedHeightCm)} cm (${formatHeightFeetInches(parsedHeightCm)})`;

  const displayWeightSummary =
    unitSystem === "imperial"
      ? `${kgToLb(parsedWeightKg)} lb (${parsedWeightKg.toFixed(1)} kg)`
      : `${parsedWeightKg.toFixed(1)} kg (${kgToLb(parsedWeightKg)} lb)`;

  useEffect(() => {
    if (!snapshotGetterRef) return;
    const activeActivityLabel =
      ACTIVITY_OPTIONS.find((a) => a.id === activity)?.label ?? "Moderately Active";
    const activeGoalLabel =
      GOAL_OPTIONS.find((g) => g.id === goal)?.label ?? "Balanced Health";
    snapshotGetterRef.current = () => ({
      gender,
      age: parsedAge,
      heightSummary: displayHeightSummary,
      weightSummary: displayWeightSummary,
      originCountryName: countryStandard.name,
      originAuthority: countryStandard.authority,
      bmiStandardLabel: countryStandard.bmiStandardLabel,
      unitSystem,
      activityLabel: activeActivityLabel,
      goalLabel: activeGoalLabel,
      idealRangeLabel,
      bmiDeltaText,
      result,
    });
    return () => {
      snapshotGetterRef.current = null;
    };
  }, [
    snapshotGetterRef,
    gender,
    parsedAge,
    displayHeightSummary,
    displayWeightSummary,
    countryStandard,
    unitSystem,
    activity,
    goal,
    idealRangeLabel,
    bmiDeltaText,
    result,
  ]);

  const persistSyncSnapshot = useCallback(() => {
    saveBalancedDietSyncProfile({
      age: parsedAge,
      heightCm: Number(parsedHeightCm.toFixed(1)),
      weightKg: Number(parsedWeightKg.toFixed(1)),
      gender,
      originCountry,
      unitSystem,
      activity,
      goal,
      dietPreference,
      epochId: result.epochId,
      epochLabel: result.epochLabel,
      bmi: result.bmi,
      bmiStatus: result.bmiStatus,
      targetKcal: result.targetKcal,
      proteinG: result.proteinG,
      carbsG: result.carbsG,
      fatsG: result.fatsG,
      fiberG: result.fiberG,
      waterL: result.waterL,
      updatedAt: new Date().toISOString(),
    });
    setHasSavedSync(true);
  }, [
    parsedAge,
    parsedHeightCm,
    parsedWeightKg,
    gender,
    originCountry,
    unitSystem,
    activity,
    goal,
    dietPreference,
    result.epochId,
    result.epochLabel,
    result.bmi,
    result.bmiStatus,
    result.targetKcal,
    result.proteinG,
    result.carbsG,
    result.fatsG,
    result.fiberG,
    result.waterL,
  ]);

  // Hydrate previously saved Balanced Diet profile if present
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const saved = readBalancedDietSyncProfile();
      if (!saved) return;
      setOriginCountry(saved.originCountry);
      setUnitSystem(saved.unitSystem);
      setGender(saved.gender);
      setAgeInput(String(saved.age));
      setHeightCmInput(String(Math.round(saved.heightCm)));
      const { feet, inches } = cmToFeetInches(saved.heightCm);
      setHeightFtInput(String(feet));
      setHeightInInput(String(inches));
      setWeightKgInput(String(Number(saved.weightKg.toFixed(1))));
      setWeightLbInput(String(kgToLb(saved.weightKg)));
      setActivity(saved.activity);
      setGoal(saved.goal);
      setHasSavedSync(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Automatically keep synced profile up to date once the user sets or edits metrics
  useEffect(() => {
    if (!hasInteractedRef.current) return;
    queueMicrotask(() => {
      persistSyncSnapshot();
    });
  }, [persistSyncSnapshot]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const a = Number(ageInput);
    if (!Number.isFinite(a) || a < 1 || a > 120) {
      setFormError("Please enter an age between 1 and 120 years.");
      return;
    }

    if (unitSystem === "metric") {
      const h = Number(heightCmInput);
      const w = Number(weightKgInput);
      if (!Number.isFinite(h) || h < 50 || h > 230) {
        setFormError("Please enter a height between 50 cm and 230 cm.");
        return;
      }
      if (!Number.isFinite(w) || w < 7 || w > 200) {
        setFormError("Please enter a weight between 7 kg and 200 kg.");
        return;
      }
    } else {
      const ft = Number(heightFtInput);
      const inc = Number(heightInInput);
      const lb = Number(weightLbInput);
      if (!Number.isFinite(ft) || ft < 1 || ft > 7 || !Number.isFinite(inc) || inc < 0 || inc > 11) {
        setFormError("Please enter a valid height between 1'8\" and 7'6\".");
        return;
      }
      if (!Number.isFinite(lb) || lb < 15 || lb > 440) {
        setFormError("Please enter a weight between 15 lb and 440 lb.");
        return;
      }
    }

    setFormError(null);
    hasInteractedRef.current = true;
    persistSyncSnapshot();
    onSyncToMealPlan(result.epochId, gender);
    setJustSubmitted(true);
    setTimeout(() => setJustSubmitted(false), 2600);
  };

  const handleCopyReport = async () => {
    const lines = [
      `UCHITATVAM GLOBAL BODY NUTRITION REPORT (${countryStandard.authority})`,
      `Origin Country: ${countryStandard.name} (${countryStandard.region}) | Clinical Scale: ${countryStandard.bmiStandardLabel}`,
      `Unit System: ${unitSystem === "metric" ? "Metric (SI: cm, kg, L, kcal/kJ)" : "Imperial (US/UK: ft-in, lb, fl oz, kcal/kJ)"}`,
      `Profile: ${gender === "male" ? "Male" : "Female"} | Age ${parsedAge} yrs (${result.epochLabel}) | Height ${displayHeightSummary} | Weight ${displayWeightSummary}`,
      `BMI: ${result.bmi} kg/m² (${result.bmiStatus}) | Healthy Weight Band: ${idealRangeLabel} | ${bmiDeltaText}`,
      `Energy: Target ${result.targetKcal} kcal (${result.targetKj} kJ) | BMR ${result.bmrKcal} kcal | TDEE ${result.tdeeKcal} kcal`,
      ``,
      `COMPLETE DAILY NUTRIENT NEEDS (${result.nutrients.length} ESSENTIALS)`,
      ...result.nutrients.map(
        (n) =>
          `- ${n.name}: ${n.amount} ${n.unit} — ${n.bodyFunction} | Sources: ${getFoodSourcesForPreference(n, dietPreference)}`
      ),
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <section
      id="nutrition-calculator"
      aria-labelledby="nutrition-calculator-heading"
      className="scroll-mt-24 space-y-6"
    >
      {/* Section Heading + Global Unit System Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)] pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
            <Calculator className="w-3.5 h-3.5" />
            <span>Global WHO / DRI Full-Body Nutrition Calculator</span>
          </div>
          <h2
            id="nutrition-calculator-heading"
            className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] dark:text-white tracking-tight"
          >
            Calculate All Nutrients Your Body Needs Daily
          </h2>
          <p className="text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)] max-w-3xl leading-relaxed">
            Switch seamlessly between global SI Metric (cm, kg, L, kJ) and
            Imperial (ft/in, lb, fl oz) standards. Enter your age, height,
            weight, and gender to view your live BMI snippet and all 34 daily
            body nutrients.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 w-full lg:w-auto shrink-0">
          {/* Global Unit Standard Toggle */}
          <div
            role="group"
            aria-label="Measurement Unit Standard"
            className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-[2px] bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] w-full sm:w-auto"
          >
            <button
              type="button"
              onClick={() => handleUnitSystemChange("metric")}
              aria-pressed={unitSystem === "metric"}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                unitSystem === "metric"
                  ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
                  : "text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]"
              }`}
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Metric (SI)</span>
              <span className="hidden sm:inline">Metric (cm · kg · L)</span>
            </button>
            <button
              type="button"
              onClick={() => handleUnitSystemChange("imperial")}
              aria-pressed={unitSystem === "imperial"}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                unitSystem === "imperial"
                  ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
                  : "text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]"
              }`}
            >
              <span className="sm:hidden">Imperial</span>
              <span className="hidden sm:inline">Imperial (ft/in · lb · oz)</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onDownloadPdf && (
              <button
                type="button"
                onClick={onDownloadPdf}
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
            )}

            <button
              type="button"
              onClick={handleCopyReport}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-semibold bg-white hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-surface)] dark:hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] dark:text-white border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedReport ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-[var(--accent-brand)]" />
                  <span className="text-emerald-700 dark:text-[var(--accent-brand)]">Copied Report</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                  <span>Copy Report</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Asymmetric Split Console: Left Parameter Form (4 cols) + Right Full Nutrient Readout (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Interactive Input Form + Inline Compact BMI Snippet */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-4 min-w-0 rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)]">
            <h3 className="text-sm font-bold text-[var(--text-primary)] dark:text-white">Your Body Metrics</h3>
            <span className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
              {result.epochLabel}
            </span>
          </div>

          {/* 0. Origin Country / Regional Clinical Standard */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="bd-origin-country"
                className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]"
              >
                Origin Country
              </label>
              <span className="text-[11px] font-mono text-[var(--accent-brand)] dark:text-[var(--accent-brand)] truncate">
                {countryStandard.authority}
              </span>
            </div>
            <select
              id="bd-origin-country"
              value={originCountry}
              onChange={(e) =>
                handleOriginCountryChange(e.target.value as OriginCountryId)
              }
              className="w-full px-3.5 py-2.5 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-xs font-semibold text-[var(--text-primary)] dark:text-white focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)] cursor-pointer"
            >
              {ORIGIN_COUNTRIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.region}) — {c.authority}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-snug">
              {countryStandard.bmiStandardLabel}
            </p>
          </div>

          {/* 1. Gender Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
              Gender
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "male", label: "Male" },
                  { id: "female", label: "Female" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    hasInteractedRef.current = true;
                    setGender(item.id);
                  }}
                  aria-pressed={gender === item.id}
                  className={`py-2.5 px-4 rounded-[2px] text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    gender === item.id
                      ? item.id === "male"
                        ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] border-[var(--accent-brand-border)] dark:border-[var(--accent-brand-border)]"
                        : "bg-emerald-500 dark:bg-emerald-400 text-white dark:text-[var(--text-primary)] border-emerald-600 dark:border-emerald-400"
                      : "bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] border-[var(--border-hairline)] dark:border-[var(--border-hairline)] hover:border-[var(--accent-brand)] dark:hover:border-[var(--accent-brand)]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Age (1 - 120 yrs) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="bd-age"
                className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]"
              >
                Age (1–120 years)
              </label>
              <span className="text-xs font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                {parsedAge} yrs
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                id="bd-age"
                type="number"
                min={1}
                max={120}
                value={ageInput}
                onChange={(e) => {
                  hasInteractedRef.current = true;
                  setAgeInput(e.target.value);
                }}
                className="w-24 px-3 py-2 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-sm font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)]"
              />
              <input
                type="range"
                aria-label="Age slider"
                min={1}
                max={120}
                value={parsedAge}
                onChange={(e) => {
                  hasInteractedRef.current = true;
                  setAgeInput(e.target.value);
                }}
                className="min-w-0 flex-1 accent-[#854D0E] dark:accent-[#B44C3B] cursor-pointer"
              />
            </div>
          </div>

          {/* 3. Height (Metric cm OR Imperial ft + in) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={unitSystem === "metric" ? "bd-height-cm" : "bd-height-ft"}
                className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]"
              >
                Height ({unitSystem === "metric" ? "cm" : "ft / in"})
              </label>
              <span className="text-xs font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                {displayHeightSummary}
              </span>
            </div>

            {unitSystem === "metric" ? (
              <div className="flex items-center gap-3">
                <input
                  id="bd-height-cm"
                  type="number"
                  min={50}
                  max={230}
                  value={heightCmInput}
                  onChange={(e) => {
                    hasInteractedRef.current = true;
                    setHeightCmInput(e.target.value);
                  }}
                  className="w-24 px-3 py-2 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-sm font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)]"
                />
                <input
                  type="range"
                  aria-label="Height slider in centimeters"
                  min={50}
                  max={230}
                  value={parsedHeightCm}
                  onChange={(e) => {
                    hasInteractedRef.current = true;
                    setHeightCmInput(e.target.value);
                  }}
                  className="min-w-0 flex-1 accent-[#854D0E] dark:accent-[#B44C3B] cursor-pointer"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="relative">
                  <input
                    id="bd-height-ft"
                    type="number"
                    min={1}
                    max={7}
                    value={heightFtInput}
                    onChange={(e) => {
                      hasInteractedRef.current = true;
                      setHeightFtInput(e.target.value);
                    }}
                    aria-label="Height feet"
                    className="w-full pl-3 pr-9 py-2 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-sm font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] pointer-events-none">
                    ft
                  </span>
                </div>
                <div className="relative">
                  <input
                    id="bd-height-in"
                    type="number"
                    min={0}
                    max={11}
                    value={heightInInput}
                    onChange={(e) => {
                      hasInteractedRef.current = true;
                      setHeightInInput(e.target.value);
                    }}
                    aria-label="Height inches"
                    className="w-full pl-3 pr-9 py-2 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-sm font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] pointer-events-none">
                    in
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 4. Weight (Metric kg OR Imperial lb) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={unitSystem === "metric" ? "bd-weight-kg" : "bd-weight-lb"}
                className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]"
              >
                Weight ({unitSystem === "metric" ? "kg" : "lb"})
              </label>
              <span className="text-xs font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                {displayWeightSummary}
              </span>
            </div>

            {unitSystem === "metric" ? (
              <div className="flex items-center gap-3">
                <input
                  id="bd-weight-kg"
                  type="number"
                  step="0.5"
                  min={7}
                  max={200}
                  value={weightKgInput}
                  onChange={(e) => {
                    hasInteractedRef.current = true;
                    setWeightKgInput(e.target.value);
                  }}
                  className="w-24 px-3 py-2 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-sm font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)]"
                />
                <input
                  type="range"
                  aria-label="Weight slider in kilograms"
                  min={7}
                  max={200}
                  value={Math.round(parsedWeightKg)}
                  onChange={(e) => {
                    hasInteractedRef.current = true;
                    setWeightKgInput(e.target.value);
                  }}
                  className="min-w-0 flex-1 accent-[#854D0E] dark:accent-[#B44C3B] cursor-pointer"
                />
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <input
                  id="bd-weight-lb"
                  type="number"
                  step="0.5"
                  min={15}
                  max={440}
                  value={weightLbInput}
                  onChange={(e) => {
                    hasInteractedRef.current = true;
                    setWeightLbInput(e.target.value);
                  }}
                  className="w-24 px-3 py-2 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-sm font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)]"
                />
                <input
                  type="range"
                  aria-label="Weight slider in pounds"
                  min={15}
                  max={440}
                  value={Math.round(kgToLb(parsedWeightKg))}
                  onChange={(e) => {
                    hasInteractedRef.current = true;
                    setWeightLbInput(e.target.value);
                  }}
                  className="min-w-0 flex-1 accent-[#854D0E] dark:accent-[#B44C3B] cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* COMPACT LIVE BMI METER DIAL INSIDE THE FORM */}
          <div
            aria-label="Live Body Mass Index Meter"
            className="rounded-none bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                  Live BMI Meter
                </span>
              </div>
              <Link
                href={`/bmi-meter?age=${parsedAge}&h=${Math.round(parsedHeightCm)}&w=${parsedWeightKg.toFixed(1)}&g=${gender}&u=${unitSystem}&c=${originCountry}`}
                className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[var(--accent-brand)] dark:text-[var(--accent-brand)] hover:underline whitespace-nowrap"
              >
                <span>Full Meter</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <BmiMeterGauge
              bmi={result.bmi}
              originCountry={originCountry}
              size="compact"
              statusLabelOverride={result.bmiStatus}
            />

            <div className="pt-2 border-t border-[var(--border-hairline)] dark:border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono">
              <span className="text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
                Healthy: <strong className="text-[var(--text-primary)] dark:text-white">{idealRangeLabel}</strong>
              </span>
              <span className="text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                {unitSystem === "imperial" ? "703 × lb / in²" : "kg / m²"}
              </span>
            </div>
            <p className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-snug">
              {bmiDeltaText}
            </p>
          </div>

          {/* 5. Daily Activity Level */}
          <div className="space-y-2">
            <label
              htmlFor="bd-activity"
              className="block text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]"
            >
              Daily Activity Level
            </label>
            <select
              id="bd-activity"
              value={activity}
              onChange={(e) => {
                hasInteractedRef.current = true;
                setActivity(e.target.value as ActivityLevelId);
              }}
              className="w-full px-3.5 py-2.5 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-xs font-semibold text-[var(--text-primary)] dark:text-white focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)] cursor-pointer"
            >
              {ACTIVITY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label} — {opt.desc}
                </option>
              ))}
            </select>
          </div>

          {/* 6. Health Objective */}
          <div className="space-y-2">
            <span className="block text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
              Nutrition Goal
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {GOAL_OPTIONS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    hasInteractedRef.current = true;
                    setGoal(g.id);
                  }}
                  className={`px-2.5 py-2 rounded-[2px] text-[11px] font-bold border transition-colors cursor-pointer text-center ${
                    goal === g.id
                      ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] border-[var(--accent-brand-border)] dark:bg-[#19231D] dark:text-[var(--accent-brand)] dark:border-[var(--accent-brand-border)]"
                      : "bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] border-[var(--border-hairline)] dark:border-[var(--border-hairline)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {formError && (
            <p
              role="alert"
              className="text-xs font-mono text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 rounded-[2px] p-3"
            >
              {formError}
            </p>
          )}

          {/* Submit & Sync Button */}
          <div className="pt-1 space-y-2">
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-[2px] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              {justSubmitted ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Calculated &amp; Synced to Meal Plan + Budget</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Calculate &amp; Sync 6-Meal Plan Below</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                hasInteractedRef.current = true;
                persistSyncSnapshot();
                router.push("/budget-planner/personal");
              }}
              className="w-full py-2.5 px-4 rounded-[2px] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] dark:hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] dark:text-[var(--accent-brand)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <span>
                {hasSavedSync
                  ? "Open Synced Personal Budget"
                  : "Sync & Open Personal Budget"}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <p className="text-[11px] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed text-center">
              {hasSavedSync
                ? "Synced live to your Personal Budget Planner (if enabled)."
                : `All 34 global WHO / DRI nutrient targets update live in ${
                    unitSystem === "metric" ? "Metric SI" : "US/UK Imperial"
                  } units.`}
            </p>
          </div>
        </form>

        {/* RIGHT COLUMN: Complete Body Nutrition Breakdown */}
        <div className="lg:col-span-8 min-w-0 space-y-5">
          {/* 4-KPI Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                <Flame className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                <span>Daily Energy</span>
              </div>
              <p className="text-2xl font-mono font-bold text-[var(--accent-brand)] dark:text-[var(--accent-brand)] tabular-nums">
                {result.targetKcal.toLocaleString()}
                <span className="text-xs font-normal text-[var(--text-secondary)] dark:text-[var(--text-secondary)] ml-1">
                  kcal
                </span>
              </p>
              <p className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
                {result.targetKj.toLocaleString()} kJ · BMR{" "}
                {result.bmrKcal.toLocaleString()}
              </p>
            </div>

            <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 space-y-1">
              <span className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
                Daily Protein
              </span>
              <p className="text-2xl font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                {result.proteinG}
                <span className="text-xs font-normal text-[var(--text-secondary)] dark:text-[var(--text-secondary)] ml-1">
                  g
                </span>
              </p>
              <p className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
                C {result.carbsG}g · F {result.fatsG}g · Fiber {result.fiberG}g
              </p>
            </div>

            <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                <Droplets className="w-3.5 h-3.5 text-sky-700 dark:text-sky-300" />
                <span>Daily Hydration</span>
              </div>
              <p className="text-2xl font-mono font-bold text-sky-700 dark:text-sky-300 tabular-nums">
                {unitSystem === "imperial" ? result.waterFlOz : result.waterL}
                <span className="text-xs font-normal text-[var(--text-secondary)] dark:text-[var(--text-secondary)] ml-1">
                  {unitSystem === "imperial" ? "fl oz" : "L"}
                </span>
              </p>
              <p className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
                {unitSystem === "imperial"
                  ? `${result.waterCups} cups · ${result.waterL} L`
                  : `${result.waterMl.toLocaleString()} mL · ${result.waterGlasses} glasses`}
              </p>
            </div>

            <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                <Scale className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                <span>WHO BMI Index</span>
              </div>
              <p className="text-2xl font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                {result.bmi.toFixed(1)}
                <span className="text-xs font-normal text-[var(--text-secondary)] dark:text-[var(--text-secondary)] ml-1">
                  kg/m²
                </span>
              </p>
              <p className={`text-[11px] font-mono tabular-nums truncate ${bmiToneClass}`}>
                {result.bmiStatus} · {idealRangeLabel}
              </p>
            </div>
          </div>

          {/* Macro Distribution Visual Bar */}
          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-[var(--text-primary)] dark:text-[var(--text-secondary)] font-semibold">
                Global Macro Energy Split (WHO / DRI)
              </span>
              <span className="text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
                Protein {result.macroSplitPct.protein}% · Carbs{" "}
                {result.macroSplitPct.carbs}% · Healthy Fats{" "}
                {result.macroSplitPct.fats}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] overflow-hidden flex">
              <div
                className="bg-emerald-500 dark:bg-emerald-400 h-full"
                style={{ width: `${result.macroSplitPct.protein}%` }}
                title={`Protein ${result.macroSplitPct.protein}%`}
              />
              <div
                className="bg-[#EAB308] dark:bg-[var(--accent-action)] h-full"
                style={{ width: `${result.macroSplitPct.carbs}%` }}
                title={`Carbs ${result.macroSplitPct.carbs}%`}
              />
              <div
                className="bg-sky-500 dark:bg-sky-400 h-full"
                style={{ width: `${result.macroSplitPct.fats}%` }}
                title={`Healthy Fats ${result.macroSplitPct.fats}%`}
              />
            </div>
          </div>

          {/* Nutrient Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-[2px] text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] border-[var(--accent-brand-border)] dark:border-[var(--accent-brand-border)]"
                      : "bg-white dark:bg-[var(--bg-surface)] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] border-[var(--border-hairline)] dark:border-[var(--border-hairline)] hover:border-[var(--accent-brand)] dark:hover:border-[var(--accent-brand)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
              Standard: {unitSystem === "metric" ? "SI Metric" : "Imperial"} ·{" "}
              {dietPreference === "veg" ? "Vegetarian" : "Egg / Non-Veg"}
            </span>
          </div>

          {/* Complete Nutrient Requirements Table */}
          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] overflow-hidden">
            <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-[var(--bg-subtle)] dark:bg-[#0F1411] border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                  <tr>
                    <th className="py-3.5 px-4 whitespace-nowrap">Nutrient</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Daily Body Need
                    </th>
                    <th className="py-3.5 px-4">Role in Body</th>
                    <th className="py-3.5 px-4">
                      Global Whole-Food Sources
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4EAE4] dark:divide-[var(--border-hairline)] text-xs">
                  {visibleNutrients.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[var(--bg-canvas)] dark:hover:bg-[#161F1A]/70 transition-colors align-top"
                    >
                      <td className="py-3 px-4 font-bold text-[var(--text-primary)] dark:text-white whitespace-nowrap">
                        <div>{item.name}</div>
                        {item.note && (
                          <div className="text-[11px] font-mono font-normal text-[var(--text-secondary)] dark:text-[var(--text-secondary)] mt-0.5">
                            {item.note}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono whitespace-nowrap tabular-nums">
                        <span
                          className={`text-sm font-bold ${
                            item.category === "macros"
                              ? "text-[var(--accent-brand)] dark:text-[var(--accent-brand)]"
                              : item.category === "vitamins"
                              ? "text-emerald-700 dark:text-emerald-300"
                              : item.category === "minerals"
                              ? "text-amber-700 dark:text-amber-300"
                              : "text-sky-700 dark:text-sky-300"
                          }`}
                        >
                          {item.amount}
                        </span>
                        <span className="text-[11px] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] ml-1.5">
                          {item.unit}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed min-w-[210px]">
                        {item.bodyFunction}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed min-w-[200px]">
                        {getFoodSourcesForPreference(item, dietPreference)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-3.5 bg-[var(--bg-subtle)] dark:bg-[#0F1411] border-t border-[var(--border-hairline)] dark:border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="text-[var(--text-secondary)] dark:text-[var(--text-secondary)] font-mono">
                Showing {visibleNutrients.length} of {result.nutrients.length}{" "}
                WHO/DRI daily nutrients · {gender === "male" ? "Male" : "Female"},{" "}
                {parsedAge} yrs, {displayHeightSummary}, {displayWeightSummary}.
              </span>
              <a
                href="#meal-blueprint"
                onClick={() => onSyncToMealPlan(result.epochId, gender)}
                className="inline-flex items-center gap-1 font-mono font-bold text-[var(--accent-brand)] dark:text-[var(--accent-brand)] hover:underline whitespace-nowrap shrink-0"
              >
                <span>Jump to Matching 6-Meal Plan</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

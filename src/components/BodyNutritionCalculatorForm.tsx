"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  Calculator,
  Check,
  Copy,
  Droplets,
  Flame,
  Globe,
  Scale,
  Sparkles,
} from "lucide-react";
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

interface BodyNutritionCalculatorFormProps {
  dietPreference: DietPreference;
  onSyncToMealPlan: (epochId: LifeEpochId, gender: BiologicalGender) => void;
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
}: BodyNutritionCalculatorFormProps) {
  // Global unit system (SI Metric vs US/UK Imperial)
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

  const [activeTab, setActiveTab] = useState<FilterTabId>("all");
  const [formError, setFormError] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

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
      }),
    [parsedAge, parsedHeightCm, parsedWeightKg, gender, activity, goal, unitSystem]
  );

  const visibleNutrients = useMemo(() => {
    if (activeTab === "all") return result.nutrients;
    return result.nutrients.filter((n) => n.category === activeTab);
  }, [result.nutrients, activeTab]);

  const bmiToneClass =
    result.bmiCategory === "normal"
      ? "text-emerald-300"
      : result.bmiCategory === "underweight"
      ? "text-sky-300"
      : result.bmiCategory === "overweight"
      ? "text-[#f7fe72]"
      : "text-amber-400";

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
    onSyncToMealPlan(result.epochId, gender);
    setJustSubmitted(true);
    setTimeout(() => setJustSubmitted(false), 2600);
  };

  const handleCopyReport = async () => {
    const lines = [
      `UCHITATVAM GLOBAL BODY NUTRITION REPORT (WHO / FAO / DRI STANDARDS)`,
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
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#757761]/25 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#f7fe72]">
            <Calculator className="w-3.5 h-3.5" />
            <span>Global WHO / DRI Full-Body Nutrition Calculator</span>
          </div>
          <h2
            id="nutrition-calculator-heading"
            className="text-2xl sm:text-3xl font-bold text-white tracking-tight"
          >
            Calculate All Nutrients Your Body Needs Daily
          </h2>
          <p className="text-sm text-[#CBD2C7] max-w-3xl leading-relaxed">
            Switch seamlessly between global SI Metric (cm, kg, L, kJ) and
            Imperial (ft/in, lb, fl oz) standards. Enter your age, height,
            weight, and gender to view your live BMI snippet and all 34 daily
            body nutrients.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Global Unit Standard Toggle */}
          <div
            role="group"
            aria-label="Measurement Unit Standard"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#121815] border border-[#757761]/30"
          >
            <button
              type="button"
              onClick={() => handleUnitSystemChange("metric")}
              aria-pressed={unitSystem === "metric"}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                unitSystem === "metric"
                  ? "bg-[#f7fe72] text-[#0B0E0C]"
                  : "text-[#CBD2C7] hover:text-white"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Metric (cm · kg · L)</span>
            </button>
            <button
              type="button"
              onClick={() => handleUnitSystemChange("imperial")}
              aria-pressed={unitSystem === "imperial"}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                unitSystem === "imperial"
                  ? "bg-[#f7fe72] text-[#0B0E0C]"
                  : "text-[#CBD2C7] hover:text-white"
              }`}
            >
              <span>Imperial (ft/in · lb · oz)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#121815] hover:bg-[#19221D] text-white border border-[#757761]/35 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedReport ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#f7fe72]" />
                <span className="text-[#f7fe72]">Copied Report</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#f7fe72]" />
                <span>Copy Report</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Asymmetric Split Console: Left Parameter Form (4 cols) + Right Full Nutrient Readout (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Interactive Input Form + Inline Compact BMI Snippet */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-4 rounded-3xl bg-[#121815] border border-[#757761]/30 p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#757761]/20">
            <h3 className="text-sm font-bold text-white">Your Body Metrics</h3>
            <span className="text-xs font-mono text-[#A0A493]">
              {result.epochLabel}
            </span>
          </div>

          {/* 1. Gender Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-mono text-[#A0A493]">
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
                  onClick={() => setGender(item.id)}
                  aria-pressed={gender === item.id}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    gender === item.id
                      ? item.id === "male"
                        ? "bg-[#f7fe72] text-[#0B0E0C] border-[#f7fe72]"
                        : "bg-emerald-400 text-[#0B0E0C] border-emerald-400"
                      : "bg-[#0B0E0C] text-[#CBD2C7] border-[#757761]/30 hover:border-[#f7fe72]/50"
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
                className="text-xs font-mono text-[#A0A493]"
              >
                Age (1–120 years)
              </label>
              <span className="text-xs font-mono font-bold text-white tabular-nums">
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
                onChange={(e) => setAgeInput(e.target.value)}
                className="w-24 px-3 py-2 rounded-xl bg-[#0B0E0C] border border-[#757761]/35 text-sm font-mono font-bold text-white tabular-nums focus:outline-none focus:border-[#f7fe72]"
              />
              <input
                type="range"
                aria-label="Age slider"
                min={1}
                max={120}
                value={parsedAge}
                onChange={(e) => setAgeInput(e.target.value)}
                className="flex-1 accent-[#f7fe72] cursor-pointer"
              />
            </div>
          </div>

          {/* 3. Height (Metric cm OR Imperial ft + in) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={unitSystem === "metric" ? "bd-height-cm" : "bd-height-ft"}
                className="text-xs font-mono text-[#A0A493]"
              >
                Height ({unitSystem === "metric" ? "cm" : "ft / in"})
              </label>
              <span className="text-xs font-mono font-bold text-white tabular-nums">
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
                  onChange={(e) => setHeightCmInput(e.target.value)}
                  className="w-24 px-3 py-2 rounded-xl bg-[#0B0E0C] border border-[#757761]/35 text-sm font-mono font-bold text-white tabular-nums focus:outline-none focus:border-[#f7fe72]"
                />
                <input
                  type="range"
                  aria-label="Height slider in centimeters"
                  min={50}
                  max={230}
                  value={parsedHeightCm}
                  onChange={(e) => setHeightCmInput(e.target.value)}
                  className="flex-1 accent-[#f7fe72] cursor-pointer"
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
                    onChange={(e) => setHeightFtInput(e.target.value)}
                    aria-label="Height feet"
                    className="w-full pl-3 pr-9 py-2 rounded-xl bg-[#0B0E0C] border border-[#757761]/35 text-sm font-mono font-bold text-white tabular-nums focus:outline-none focus:border-[#f7fe72]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#A0A493] pointer-events-none">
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
                    onChange={(e) => setHeightInInput(e.target.value)}
                    aria-label="Height inches"
                    className="w-full pl-3 pr-9 py-2 rounded-xl bg-[#0B0E0C] border border-[#757761]/35 text-sm font-mono font-bold text-white tabular-nums focus:outline-none focus:border-[#f7fe72]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#A0A493] pointer-events-none">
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
                className="text-xs font-mono text-[#A0A493]"
              >
                Weight ({unitSystem === "metric" ? "kg" : "lb"})
              </label>
              <span className="text-xs font-mono font-bold text-white tabular-nums">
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
                  onChange={(e) => setWeightKgInput(e.target.value)}
                  className="w-24 px-3 py-2 rounded-xl bg-[#0B0E0C] border border-[#757761]/35 text-sm font-mono font-bold text-white tabular-nums focus:outline-none focus:border-[#f7fe72]"
                />
                <input
                  type="range"
                  aria-label="Weight slider in kilograms"
                  min={7}
                  max={200}
                  value={Math.round(parsedWeightKg)}
                  onChange={(e) => setWeightKgInput(e.target.value)}
                  className="flex-1 accent-[#f7fe72] cursor-pointer"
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
                  onChange={(e) => setWeightLbInput(e.target.value)}
                  className="w-24 px-3 py-2 rounded-xl bg-[#0B0E0C] border border-[#757761]/35 text-sm font-mono font-bold text-white tabular-nums focus:outline-none focus:border-[#f7fe72]"
                />
                <input
                  type="range"
                  aria-label="Weight slider in pounds"
                  min={15}
                  max={440}
                  value={Math.round(kgToLb(parsedWeightKg))}
                  onChange={(e) => setWeightLbInput(e.target.value)}
                  className="flex-1 accent-[#f7fe72] cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* COMPACT LIVE BMI SNIPPET INSIDE THE FORM */}
          <div
            aria-label="Live Body Mass Index Summary"
            className="rounded-2xl bg-[#0B0E0C] border border-[#757761]/30 p-3.5 space-y-2.5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-[#f7fe72]" />
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#A0A493]">
                  Live BMI Snippet
                </span>
              </div>
              <span className={`text-xs font-mono font-bold ${bmiToneClass}`}>
                {result.bmiStatus}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <div className="font-mono tabular-nums">
                <span className="text-2xl font-bold text-white">
                  {result.bmi.toFixed(1)}
                </span>
                <span className="text-[11px] text-[#A0A493] ml-1.5">
                  kg/m²
                </span>
              </div>
              <span className="text-[11px] font-mono text-[#CBD2C7] tabular-nums">
                Healthy: {idealRangeLabel}
              </span>
            </div>

            {/* Segmented WHO BMI Gauge Bar (14 -> 18.5 -> 25 -> 30 -> 38) */}
            <div className="space-y-1">
              <div className="relative h-2 w-full rounded-full overflow-hidden flex bg-[#161F1A]">
                <div className="h-full bg-sky-400/75" style={{ width: "19%" }} />
                <div className="h-full bg-emerald-400/85" style={{ width: "27%" }} />
                <div className="h-full bg-[#f7fe72]/85" style={{ width: "21%" }} />
                <div className="h-full bg-amber-500/85" style={{ width: "33%" }} />
                <div
                  className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]"
                  style={{ left: `calc(${result.bmiMarkerPct}% - 2px)` }}
                  aria-hidden="true"
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-[#A0A493] tabular-nums">
                <span>14</span>
                <span>18.5</span>
                <span>25.0</span>
                <span>30.0</span>
                <span>38+</span>
              </div>
            </div>

            <p className="text-[11px] font-mono text-[#A0A493] leading-snug">
              {bmiDeltaText} ·{" "}
              {unitSystem === "imperial"
                ? "703 × lb / in²"
                : "kg / m²"}
            </p>
          </div>

          {/* 5. Daily Activity Level */}
          <div className="space-y-2">
            <label
              htmlFor="bd-activity"
              className="block text-xs font-mono text-[#A0A493]"
            >
              Daily Activity Level
            </label>
            <select
              id="bd-activity"
              value={activity}
              onChange={(e) => setActivity(e.target.value as ActivityLevelId)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E0C] border border-[#757761]/35 text-xs font-semibold text-white focus:outline-none focus:border-[#f7fe72] cursor-pointer"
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
            <span className="block text-xs font-mono text-[#A0A493]">
              Nutrition Goal
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {GOAL_OPTIONS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id)}
                  className={`px-2.5 py-2 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer text-center ${
                    goal === g.id
                      ? "bg-[#19231D] text-[#f7fe72] border-[#f7fe72]/60"
                      : "bg-[#0B0E0C] text-[#A0A493] border-[#757761]/30 hover:text-white"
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
              className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3"
            >
              {formError}
            </p>
          )}

          {/* Submit & Sync Button */}
          <div className="pt-1 space-y-2">
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-[#f7fe72] hover:bg-[#e7ee62] text-[#0B0E0C] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              {justSubmitted ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Calculated &amp; Synced to Meal Plan Below</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Calculate &amp; Sync 6-Meal Plan Below</span>
                </>
              )}
            </button>
            <p className="text-[11px] text-[#A0A493] leading-relaxed text-center">
              All 34 global WHO / DRI nutrient targets update live in{" "}
              {unitSystem === "metric" ? "Metric SI" : "US/UK Imperial"} units.
            </p>
          </div>
        </form>

        {/* RIGHT COLUMN: Complete Body Nutrition Breakdown */}
        <div className="lg:col-span-8 space-y-5">
          {/* 4-KPI Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="rounded-2xl bg-[#121815] border border-[#757761]/30 p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#A0A493]">
                <Flame className="w-3.5 h-3.5 text-[#f7fe72]" />
                <span>Daily Energy</span>
              </div>
              <p className="text-2xl font-mono font-bold text-[#f7fe72] tabular-nums">
                {result.targetKcal.toLocaleString()}
                <span className="text-xs font-normal text-[#A0A493] ml-1">
                  kcal
                </span>
              </p>
              <p className="text-[11px] font-mono text-[#A0A493] tabular-nums">
                {result.targetKj.toLocaleString()} kJ · BMR{" "}
                {result.bmrKcal.toLocaleString()}
              </p>
            </div>

            <div className="rounded-2xl bg-[#121815] border border-[#757761]/30 p-4 space-y-1">
              <span className="text-[11px] font-mono text-[#A0A493] block">
                Daily Protein
              </span>
              <p className="text-2xl font-mono font-bold text-emerald-300 tabular-nums">
                {result.proteinG}
                <span className="text-xs font-normal text-[#A0A493] ml-1">
                  g
                </span>
              </p>
              <p className="text-[11px] font-mono text-[#A0A493] tabular-nums">
                C {result.carbsG}g · F {result.fatsG}g · Fiber {result.fiberG}g
              </p>
            </div>

            <div className="rounded-2xl bg-[#121815] border border-[#757761]/30 p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#A0A493]">
                <Droplets className="w-3.5 h-3.5 text-sky-300" />
                <span>Daily Hydration</span>
              </div>
              <p className="text-2xl font-mono font-bold text-sky-300 tabular-nums">
                {unitSystem === "imperial" ? result.waterFlOz : result.waterL}
                <span className="text-xs font-normal text-[#A0A493] ml-1">
                  {unitSystem === "imperial" ? "fl oz" : "L"}
                </span>
              </p>
              <p className="text-[11px] font-mono text-[#A0A493] tabular-nums">
                {unitSystem === "imperial"
                  ? `${result.waterCups} cups · ${result.waterL} L`
                  : `${result.waterMl.toLocaleString()} mL · ${result.waterGlasses} glasses`}
              </p>
            </div>

            <div className="rounded-2xl bg-[#121815] border border-[#757761]/30 p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#A0A493]">
                <Scale className="w-3.5 h-3.5 text-[#f4e76e]" />
                <span>WHO BMI Index</span>
              </div>
              <p className="text-2xl font-mono font-bold text-white tabular-nums">
                {result.bmi.toFixed(1)}
                <span className="text-xs font-normal text-[#A0A493] ml-1">
                  kg/m²
                </span>
              </p>
              <p className={`text-[11px] font-mono tabular-nums truncate ${bmiToneClass}`}>
                {result.bmiStatus} · {idealRangeLabel}
              </p>
            </div>
          </div>

          {/* Macro Distribution Visual Bar */}
          <div className="rounded-2xl bg-[#121815] border border-[#757761]/30 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-[#CBD2C7] font-semibold">
                Global Macro Energy Split (WHO / DRI)
              </span>
              <span className="text-[#A0A493] tabular-nums">
                Protein {result.macroSplitPct.protein}% · Carbs{" "}
                {result.macroSplitPct.carbs}% · Healthy Fats{" "}
                {result.macroSplitPct.fats}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#0B0E0C] overflow-hidden flex">
              <div
                className="bg-emerald-400 h-full"
                style={{ width: `${result.macroSplitPct.protein}%` }}
                title={`Protein ${result.macroSplitPct.protein}%`}
              />
              <div
                className="bg-[#f7fe72] h-full"
                style={{ width: `${result.macroSplitPct.carbs}%` }}
                title={`Carbs ${result.macroSplitPct.carbs}%`}
              />
              <div
                className="bg-sky-400 h-full"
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
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? "bg-[#f7fe72] text-[#0B0E0C] border-[#f7fe72]"
                      : "bg-[#121815] text-[#CBD2C7] border-[#757761]/30 hover:border-[#f7fe72]/50"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="text-xs font-mono text-[#A0A493]">
              Standard: {unitSystem === "metric" ? "SI Metric" : "Imperial"} ·{" "}
              {dietPreference === "veg" ? "Vegetarian" : "Egg / Non-Veg"}
            </span>
          </div>

          {/* Complete Nutrient Requirements Table */}
          <div className="rounded-3xl bg-[#121815] border border-[#757761]/30 overflow-hidden">
            <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-[#0F1411] border-b border-[#757761]/30 text-[11px] font-mono uppercase tracking-wider text-[#A0A493]">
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
                <tbody className="divide-y divide-[#757761]/15 text-xs">
                  {visibleNutrients.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#161F1A]/70 transition-colors align-top"
                    >
                      <td className="py-3 px-4 font-bold text-white whitespace-nowrap">
                        <div>{item.name}</div>
                        {item.note && (
                          <div className="text-[11px] font-mono font-normal text-[#A0A493] mt-0.5">
                            {item.note}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono whitespace-nowrap tabular-nums">
                        <span
                          className={`text-sm font-bold ${
                            item.category === "macros"
                              ? "text-[#f7fe72]"
                              : item.category === "vitamins"
                              ? "text-emerald-300"
                              : item.category === "minerals"
                              ? "text-amber-300"
                              : "text-sky-300"
                          }`}
                        >
                          {item.amount}
                        </span>
                        <span className="text-[11px] text-[#A0A493] ml-1.5">
                          {item.unit}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#CBD2C7] leading-relaxed min-w-[210px]">
                        {item.bodyFunction}
                      </td>
                      <td className="py-3 px-4 text-[#A0A493] leading-relaxed min-w-[200px]">
                        {getFoodSourcesForPreference(item, dietPreference)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-3.5 bg-[#0F1411] border-t border-[#757761]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="text-[#A0A493] font-mono">
                Showing {visibleNutrients.length} of {result.nutrients.length}{" "}
                WHO/DRI daily nutrients · {gender === "male" ? "Male" : "Female"},{" "}
                {parsedAge} yrs, {displayHeightSummary}, {displayWeightSummary}.
              </span>
              <a
                href="#meal-blueprint"
                onClick={() => onSyncToMealPlan(result.epochId, gender)}
                className="inline-flex items-center gap-1 font-mono font-bold text-[#f7fe72] hover:underline whitespace-nowrap shrink-0"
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

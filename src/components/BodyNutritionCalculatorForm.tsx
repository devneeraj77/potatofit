"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  Calculator,
  Check,
  Copy,
  Droplets,
  Flame,
  Scale,
  Sparkles,
} from "lucide-react";
import {
  ACTIVITY_OPTIONS,
  GOAL_OPTIONS,
  calculateFullBodyNutrition,
  formatHeightFeetInches,
  getFoodSourcesForPreference,
  type ActivityLevelId,
  type BiologicalGender,
  type NutrientCategoryId,
  type NutritionGoalId,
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
  // Form draft inputs
  const [gender, setGender] = useState<BiologicalGender>("male");
  const [ageInput, setAgeInput] = useState<string>("28");
  const [heightInput, setHeightInput] = useState<string>("174");
  const [weightInput, setWeightInput] = useState<string>("70");
  const [activity, setActivity] = useState<ActivityLevelId>("moderate");
  const [goal, setGoal] = useState<NutritionGoalId>("maintain");

  // Active submitted profile (updates live as user adjusts OR on submit)
  const [activeTab, setActiveTab] = useState<FilterTabId>("all");
  const [formError, setFormError] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  const parsedAge = Math.max(1, Math.min(120, Number(ageInput) || 28));
  const parsedHeight = Math.max(50, Math.min(230, Number(heightInput) || 174));
  const parsedWeight = Math.max(7, Math.min(200, Number(weightInput) || 70));

  const result = useMemo(
    () =>
      calculateFullBodyNutrition({
        age: parsedAge,
        heightCm: parsedHeight,
        weightKg: parsedWeight,
        gender,
        activity,
        goal,
      }),
    [parsedAge, parsedHeight, parsedWeight, gender, activity, goal]
  );

  const visibleNutrients = useMemo(() => {
    if (activeTab === "all") return result.nutrients;
    return result.nutrients.filter((n) => n.category === activeTab);
  }, [result.nutrients, activeTab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const a = Number(ageInput);
    const h = Number(heightInput);
    const w = Number(weightInput);

    if (!Number.isFinite(a) || a < 1 || a > 120) {
      setFormError("Please enter an age between 1 and 120 years.");
      return;
    }
    if (!Number.isFinite(h) || h < 50 || h > 230) {
      setFormError("Please enter a height between 50 cm and 230 cm.");
      return;
    }
    if (!Number.isFinite(w) || w < 7 || w > 200) {
      setFormError("Please enter a weight between 7 kg and 200 kg.");
      return;
    }

    setFormError(null);
    onSyncToMealPlan(result.epochId, gender);
    setJustSubmitted(true);
    setTimeout(() => setJustSubmitted(false), 2600);
  };

  const handleCopyReport = async () => {
    const lines = [
      `UCHITATVAM PERSONAL BODY NUTRITION REPORT`,
      `Profile: ${gender === "male" ? "Male" : "Female"} | Age ${parsedAge} yrs (${result.epochLabel}) | Height ${parsedHeight} cm (${formatHeightFeetInches(parsedHeight)}) | Weight ${parsedWeight} kg`,
      `BMI: ${result.bmi} (${result.bmiStatus}) | Healthy Weight Band: ${result.idealWeightMinKg}–${result.idealWeightMaxKg} kg`,
      `BMR: ${result.bmrKcal} kcal | TDEE: ${result.tdeeKcal} kcal | Daily Target: ${result.targetKcal} kcal`,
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
      {/* Section Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#757761]/25 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#f7fe72]">
            <Calculator className="w-3.5 h-3.5" />
            <span>Personalized Full-Body Nutrition Calculator</span>
          </div>
          <h2
            id="nutrition-calculator-heading"
            className="text-2xl sm:text-3xl font-bold text-white tracking-tight"
          >
            Calculate All Nutrients Your Body Needs Daily
          </h2>
          <p className="text-sm text-[#CBD2C7] max-w-3xl leading-relaxed">
            Enter your exact age, height, weight, and gender to compute all 34
            essential body nutrients — macronutrients, all 13 vitamins, 10
            minerals, and hydration — with matching Indian whole-food sources.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyReport}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#121815] hover:bg-[#19221D] text-white border border-[#757761]/35 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          {copiedReport ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#f7fe72]" />
              <span className="text-[#f7fe72]">Copied 34-Nutrient Report</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-[#f7fe72]" />
              <span>Copy Full Nutrition Report</span>
            </>
          )}
        </button>
      </div>

      {/* Asymmetric Split Console: Left Parameter Form (4 cols) + Right Full Nutrient Readout (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Interactive Input Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-4 rounded-3xl bg-[#121815] border border-[#757761]/30 p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#757761]/20">
            <h3 className="text-sm font-bold text-white">Your Body Details</h3>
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

          {/* 3. Height (cm) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="bd-height"
                className="text-xs font-mono text-[#A0A493]"
              >
                Height (cm)
              </label>
              <span className="text-xs font-mono font-bold text-white tabular-nums">
                {parsedHeight} cm · {formatHeightFeetInches(parsedHeight)}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                id="bd-height"
                type="number"
                min={50}
                max={230}
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
                className="w-24 px-3 py-2 rounded-xl bg-[#0B0E0C] border border-[#757761]/35 text-sm font-mono font-bold text-white tabular-nums focus:outline-none focus:border-[#f7fe72]"
              />
              <input
                type="range"
                aria-label="Height slider"
                min={50}
                max={230}
                value={parsedHeight}
                onChange={(e) => setHeightInput(e.target.value)}
                className="flex-1 accent-[#f7fe72] cursor-pointer"
              />
            </div>
          </div>

          {/* 4. Weight (kg) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="bd-weight"
                className="text-xs font-mono text-[#A0A493]"
              >
                Weight (kg)
              </label>
              <span className="text-xs font-mono font-bold text-white tabular-nums">
                {parsedWeight} kg
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                id="bd-weight"
                type="number"
                min={7}
                max={200}
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-24 px-3 py-2 rounded-xl bg-[#0B0E0C] border border-[#757761]/35 text-sm font-mono font-bold text-white tabular-nums focus:outline-none focus:border-[#f7fe72]"
              />
              <input
                type="range"
                aria-label="Weight slider"
                min={7}
                max={200}
                value={parsedWeight}
                onChange={(e) => setWeightInput(e.target.value)}
                className="flex-1 accent-[#f7fe72] cursor-pointer"
              />
            </div>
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
          <div className="pt-2 space-y-2">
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
              All 34 nutrients update live as you change age, height, weight, or
              gender.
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
                <span>Daily Calories</span>
              </div>
              <p className="text-2xl font-mono font-bold text-[#f7fe72] tabular-nums">
                {result.targetKcal.toLocaleString()}
                <span className="text-xs font-normal text-[#A0A493] ml-1">
                  kcal
                </span>
              </p>
              <p className="text-[11px] font-mono text-[#A0A493] tabular-nums">
                BMR {result.bmrKcal.toLocaleString()} · TDEE{" "}
                {result.tdeeKcal.toLocaleString()}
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
                {result.waterL}
                <span className="text-xs font-normal text-[#A0A493] ml-1">
                  L
                </span>
              </p>
              <p className="text-[11px] font-mono text-[#A0A493] tabular-nums">
                ≈ {result.waterGlasses} glasses (250 ml)
              </p>
            </div>

            <div className="rounded-2xl bg-[#121815] border border-[#757761]/30 p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#A0A493]">
                <Scale className="w-3.5 h-3.5 text-[#f4e76e]" />
                <span>BMI &amp; Ideal Band</span>
              </div>
              <p className="text-2xl font-mono font-bold text-white tabular-nums">
                {result.bmi}
                <span className="text-xs font-normal text-[#A0A493] ml-1">
                  kg/m²
                </span>
              </p>
              <p className="text-[11px] font-mono text-emerald-300 tabular-nums truncate">
                {result.bmiStatus} · {result.idealWeightMinKg}–
                {result.idealWeightMaxKg} kg
              </p>
            </div>
          </div>

          {/* Macro Distribution Visual Bar */}
          <div className="rounded-2xl bg-[#121815] border border-[#757761]/30 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-[#CBD2C7] font-semibold">
                Calorie Macro Distribution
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
              Food sources:{" "}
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
                      Best Indian Food Sources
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
                essential daily nutrients for {gender === "male" ? "Male" : "Female"},{" "}
                {parsedAge} yrs, {parsedHeight} cm, {parsedWeight} kg.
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

"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckSquare,
  Clock,
  Copy,
  Dumbbell,
  HeartPulse,
  Moon,
  RotateCcw,
  Square,
  Sun,
  Target,
  Utensils,
} from "lucide-react";
import {
  AGE_LIFE_STAGES,
  getStatusAdaptedExecutionTip,
  type AgeLifeStage,
  type AgeStageId,
  type WeightCalculationResult,
} from "@/lib/weight-guide-data";

type ExecutionTabId = "pillars" | "exercise" | "nutrition" | "timeline";

interface AgeStageExecutionGuideProps {
  activeStage: AgeLifeStage;
  userStage: AgeLifeStage;
  result: WeightCalculationResult;
  checkedHabits: string[];
  onSelectStage: (stageId: AgeStageId) => void;
  onLoadAgeIntoCanvas: (midAge: number) => void;
  onToggleHabit: (habitId: string) => void;
  onResetStageChecklist: (habitIds: string[]) => void;
}

export default function AgeStageExecutionGuide({
  activeStage,
  userStage,
  result,
  checkedHabits,
  onSelectStage,
  onLoadAgeIntoCanvas,
  onToggleHabit,
  onResetStageChecklist,
}: AgeStageExecutionGuideProps) {
  const [activeTab, setActiveTab] = useState<ExecutionTabId>("pillars");
  const [copiedPlan, setCopiedPlan] = useState(false);

  const stageChecklistDone = activeStage.checklistItems.filter((item) =>
    checkedHabits.includes(item.id)
  ).length;

  const statusCoaching = useMemo(
    () => getStatusAdaptedExecutionTip(result.status, activeStage, result),
    [result, activeStage]
  );

  const midAgeForStage = Math.round(
    (activeStage.minAge + Math.min(82, activeStage.maxAge)) / 2
  );

  const handleCopyDailyPlan = async () => {
    const lines = [
      `UCHITATVAM DAILY LIFE EXECUTION PLAN · ${activeStage.sanskritName} (${activeStage.rangeLabel})`,
      `${activeStage.title}`,
      ``,
      `KEY PRESCRIPTIONS`,
      `- Strength Frequency: ${activeStage.exerciseSchedule.strengthFrequency}`,
      `- Cardio & Steps: ${activeStage.exerciseSchedule.cardioFrequency} (${activeStage.dailyStepsTarget})`,
      `- Mobility: ${activeStage.exerciseSchedule.mobilityFrequency}`,
      `- Meals & Macros: ${activeStage.nutritionPlan.mealsPerDay} | ${activeStage.nutritionPlan.macroSplit}`,
      `- Eating Window: ${activeStage.nutritionPlan.eatingWindow}`,
      `- Sleep & Hydration: ${activeStage.sleepTarget} | ${activeStage.nutritionPlan.hydrationCadence}`,
      ``,
      `PERSONALIZED STATUS COACHING (${result.status})`,
      `- Nutrition: ${statusCoaching.nutritionAction}`,
      `- Movement: ${statusCoaching.exerciseAction}`,
      ``,
      `DAILY MEAL BLUEPRINT`,
      ...activeStage.nutritionPlan.mealBlueprint.map(
        (m) => `- ${m.slot} (${m.timing}): ${m.tip}`
      ),
      ``,
      `WEEKLY EXERCISE FREQUENCY`,
      ...activeStage.exerciseSchedule.weeklyPlan.map(
        (d) => `- ${d.day}: ${d.focus} [${d.intensity}] — ${d.detail}`
      ),
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedPlan(true);
      setTimeout(() => setCopiedPlan(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <section id="life-execution-guide" className="space-y-6 scroll-mt-20">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
            Dinacharya · Vyayama · Ahara · Svastha by Age Bracket
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#111814] dark:text-white tracking-tight">
            Daily Life Execution Tips by Age Stage
          </h2>
          <p className="text-sm text-[#37413B] dark:text-[#CBD2C7] max-w-2xl">
            Select any age stage to view concrete exercise frequency, a 7-day
            movement split, nutrition timing, daily schedule, and weight-status
            coaching calibrated to how metabolism evolves across decades.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyDailyPlan}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-[#EDF1ED] dark:bg-[#121815] dark:hover:bg-[#19221D] text-[#111814] dark:text-[#E2E7DE] border border-[#C9D3CB] dark:border-[#757761]/35 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedPlan ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-[#f7fe72]" />
                <span className="text-emerald-700 dark:text-[#f7fe72]">Plan Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#f7fe72]" />
                <span>Copy Daily Plan</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onLoadAgeIntoCanvas(midAgeForStage)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#F8FAF8] hover:bg-[#EDF1ED] dark:bg-[#0B0E0C] dark:hover:bg-[#19221D] text-[#854D0E] dark:text-[#f7fe72] border border-[#D4C300]/60 dark:border-[#f7fe72]/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Load Age {midAgeForStage} into Canvas
          </button>
        </div>
      </div>

      {/* Age Stage Interactive Selector Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {AGE_LIFE_STAGES.map((stageItem) => {
          const isSelected = activeStage.id === stageItem.id;
          const isUserCurrent = userStage.id === stageItem.id;
          return (
            <button
              key={stageItem.id}
              type="button"
              onClick={() => onSelectStage(stageItem.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer border whitespace-nowrap shrink-0 ${
                isSelected
                  ? "bg-[#f7fe72] text-[#0B0E0C] border-[#D4C300] dark:border-[#f7fe72]"
                  : "bg-white dark:bg-[#121815] text-[#37413B] dark:text-[#CBD2C7] border-[#D5DDD6] dark:border-[#757761]/30 hover:border-[#854D0E]/60 dark:hover:border-[#f7fe72]/60"
              }`}
            >
              {stageItem.rangeLabel} · {stageItem.sanskritName}
              {isUserCurrent ? " (Your Age)" : ""}
            </button>
          );
        })}
      </div>

      {/* Main Single-Elevation Stage Blueprint Card */}
      <div className="min-w-0 rounded-3xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-4 sm:p-6 lg:p-8 space-y-7">
        {/* Stage Title & Focus */}
        <div className="space-y-2 pb-6 border-b border-[#D5DDD6] dark:border-[#757761]/20">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-[#854D0E] dark:text-[#f4e76e]">
            <span>{activeStage.rangeLabel}</span>
            <span className="text-[#8B968E] dark:text-[#757761]">·</span>
            <span>
              Target BMI {activeStage.targetBmiRange[0]}–
              {activeStage.targetBmiRange[1]}
            </span>
            <span className="text-[#8B968E] dark:text-[#757761]">·</span>
            <span>{activeStage.proteinPerKg} g/kg Protein</span>
            <span className="text-[#8B968E] dark:text-[#757761]">·</span>
            <span>{activeStage.sleepTarget} Sleep</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-[#111814] dark:text-white">
            {activeStage.sanskritName}: {activeStage.title}
          </h3>
          <p className="text-sm text-[#37413B] dark:text-[#CBD2C7] max-w-3xl leading-relaxed">
            {activeStage.focusSummary}
          </p>
        </div>

        {/* 4-Column Quantitative Daily Prescriptions Strip (Unboxed Hairline Dividers) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pb-6 border-b border-[#D5DDD6] dark:border-[#757761]/20">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">Strength Frequency</p>
            <p className="text-sm font-bold text-[#111814] dark:text-white">
              {activeStage.exerciseSchedule.strengthFrequency}
            </p>
            <p className="text-xs text-[#58645C] dark:text-[#A0A493]">
              {activeStage.exerciseSchedule.sessionDuration}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">Cardio &amp; Mobility</p>
            <p className="text-sm font-bold text-[#111814] dark:text-white">
              {activeStage.exerciseSchedule.cardioFrequency}
            </p>
            <p className="text-xs text-[#58645C] dark:text-[#A0A493]">
              {activeStage.exerciseSchedule.mobilityFrequency}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">Nutrition Cadence</p>
            <p className="text-sm font-bold text-[#111814] dark:text-white">
              {activeStage.nutritionPlan.mealsPerDay}
            </p>
            <p className="text-xs text-[#58645C] dark:text-[#A0A493]">
              Window: {activeStage.nutritionPlan.eatingWindow}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">Macro Split &amp; Steps</p>
            <p className="text-sm font-bold text-[#854D0E] dark:text-[#f7fe72]">
              {activeStage.dailyStepsTarget}
            </p>
            <p className="text-xs text-[#58645C] dark:text-[#A0A493]">
              {activeStage.nutritionPlan.macroSplit}
            </p>
          </div>
        </div>

        {/* Weight-Status Adapted Daily Action Note */}
        <div className="rounded-2xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono text-[#854D0E] dark:text-[#f7fe72]">
              <Target className="w-4 h-4 shrink-0" />
              <span className="font-bold">{statusCoaching.headline}</span>
            </div>
            <span className="text-xs font-mono text-[#58645C] dark:text-[#A0A493] tabular-nums">
              Status: {result.status} · {result.dailyPranaKcal.toLocaleString()}{" "}
              kcal · {result.dailyProteinG} g protein
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-[#37413B] dark:text-[#CBD2C7] leading-relaxed">
            <div>
              <span className="font-mono text-[11px] text-[#854D0E] dark:text-[#f4e76e] block mb-0.5">
                Nutrition Execution
              </span>
              {statusCoaching.nutritionAction}
            </div>
            <div>
              <span className="font-mono text-[11px] text-[#854D0E] dark:text-[#f4e76e] block mb-0.5">
                Movement Execution
              </span>
              {statusCoaching.exerciseAction}
            </div>
          </div>
        </div>

        {/* Interactive Category Tabs for Detailed Execution */}
        <div className="space-y-5">
          <div
            className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#EDF1ED] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 w-full sm:w-fit"
            role="tablist"
            aria-label="Daily life execution sections"
          >
            {[
              { id: "pillars" as const, label: "Core Pillars", icon: Sun },
              {
                id: "exercise" as const,
                label: "Weekly Exercise Plan",
                icon: Dumbbell,
              },
              {
                id: "nutrition" as const,
                label: "Nutrition & Meals",
                icon: Utensils,
              },
              {
                id: "timeline" as const,
                label: "Daily Timetable",
                icon: Clock,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:px-3.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-[#f7fe72] text-[#0B0E0C]"
                      : "text-[#37413B] dark:text-[#CBD2C7] hover:text-[#111814] dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: 4 Execution Pillars */}
          {activeTab === "pillars" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
              {[
                {
                  key: "morning",
                  title: "01. Morning Execution (Dinacharya)",
                  icon: Sun,
                  items: activeStage.executionPillars.morning,
                },
                {
                  key: "movement",
                  title: "02. Movement & Strength (Vyayama)",
                  icon: Dumbbell,
                  items: activeStage.executionPillars.movement,
                },
                {
                  key: "nutrition",
                  title: "03. Food & Weight Mastery (Ahara)",
                  icon: Utensils,
                  items: activeStage.executionPillars.nutrition,
                },
                {
                  key: "recovery",
                  title: "04. Recovery & Longevity (Svastha)",
                  icon: Moon,
                  items: activeStage.executionPillars.recovery,
                },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.key}
                    className="space-y-3 pb-4 border-b border-[#E4EAE4] dark:border-[#757761]/15 md:border-b-0"
                  >
                    <h4 className="text-sm font-bold text-[#111814] dark:text-white flex items-center gap-2">
                      <Icon className="w-4 h-4 text-[#854D0E] dark:text-[#f7fe72] shrink-0" />
                      <span>{pillar.title}</span>
                    </h4>
                    <ul className="space-y-2.5 text-sm text-[#37413B] dark:text-[#CBD2C7] leading-relaxed">
                      {pillar.items.map((step, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="font-mono text-xs text-[#854D0E] dark:text-[#f7fe72] mt-1 shrink-0 tabular-nums">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}

          {/* Tab 2: 7-Day Weekly Exercise Frequency Plan */}
          {activeTab === "exercise" && (
            <div className="space-y-4 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
                <span className="inline-flex items-center gap-1.5 text-[#111814] dark:text-white font-semibold">
                  <CalendarDays className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#f7fe72]" />
                  <span>
                    7-Day Training Frequency for {activeStage.sanskritName} (
                    {activeStage.rangeLabel})
                  </span>
                </span>
                <span>
                  Strength: {activeStage.exerciseSchedule.strengthFrequency} ·
                  Cardio: {activeStage.exerciseSchedule.cardioFrequency}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
                {activeStage.exerciseSchedule.weeklyPlan.map((slot) => {
                  const intensityTextColor =
                    slot.intensity === "High"
                      ? "text-[#854D0E] dark:text-[#f7fe72]"
                      : slot.intensity === "Moderate"
                        ? "text-emerald-700 dark:text-emerald-300"
                        : slot.intensity === "Light"
                          ? "text-sky-700 dark:text-sky-300"
                          : "text-[#58645C] dark:text-[#A0A493]";

                  return (
                    <div
                      key={slot.day}
                      className="rounded-2xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/25 p-3.5 flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
                          <span className="font-bold text-[#111814] dark:text-white">
                            {slot.day}
                          </span>
                          <span className={intensityTextColor}>
                            {slot.intensity}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-[#111814] dark:text-white leading-snug">
                          {slot.focus}
                        </p>
                        <p className="text-[11px] text-[#37413B] dark:text-[#CBD2C7] leading-relaxed">
                          {slot.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 3: Nutrition & Meal Blueprint */}
          {activeTab === "nutrition" && (
            <div className="space-y-5 pt-1">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
                <span className="text-[#111814] dark:text-white font-semibold">
                  Target: {result.dailyPranaKcal.toLocaleString()} kcal ·{" "}
                  {result.dailyProteinG} g Protein · {result.dailyWaterL} L
                  Water
                </span>
                <span>·</span>
                <span>Hydration: {activeStage.nutritionPlan.hydrationCadence}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeStage.nutritionPlan.mealBlueprint.map((meal) => (
                  <div
                    key={meal.slot}
                    className="rounded-2xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/25 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-[#111814] dark:text-white">
                        {meal.slot}
                      </h4>
                      <span className="text-xs font-mono text-[#854D0E] dark:text-[#f7fe72] tabular-nums">
                        {meal.timing}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#37413B] dark:text-[#CBD2C7] leading-relaxed">
                      {meal.tip}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#D5DDD6] dark:border-[#757761]/20 space-y-2">
                <h4 className="text-xs font-mono uppercase tracking-wider text-[#854D0E] dark:text-[#f4e76e] flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>What to Limit for {activeStage.rangeLabel}</span>
                </h4>
                <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[#37413B] dark:text-[#CBD2C7] leading-relaxed">
                  {activeStage.nutritionPlan.avoidList.map((avoid, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/20 p-3"
                    >
                      <span className="font-mono text-[#854D0E] dark:text-[#f4e76e] shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{avoid}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Tab 4: Hourly Daily Timetable */}
          {activeTab === "timeline" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
              {activeStage.dailyTimeline.map((item, idx) => (
                <div
                  key={item.block}
                  className="rounded-2xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/25 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#854D0E] dark:text-[#f7fe72] font-bold">
                      {String(idx + 1).padStart(2, "0")} · {item.block}
                    </span>
                    <span className="text-[#58645C] dark:text-[#A0A493] tabular-nums">
                      {item.window}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#37413B] dark:text-[#CBD2C7] leading-relaxed">
                    {item.action}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Daily Execution Checklist */}
        <div className="pt-6 border-t border-[#D5DDD6] dark:border-[#757761]/20 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[#111814] dark:text-white flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-[#854D0E] dark:text-[#f7fe72]" />
              <span>
                Daily Execution Checklist ({activeStage.sanskritName})
              </span>
            </h4>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-[#854D0E] dark:text-[#f7fe72] tabular-nums">
                {stageChecklistDone} / {activeStage.checklistItems.length}{" "}
                completed today
              </span>
              {stageChecklistDone > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onResetStageChecklist(
                      activeStage.checklistItems.map((i) => i.id)
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-mono text-[#58645C] dark:text-[#A0A493] hover:text-[#111814] dark:hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activeStage.checklistItems.map((item) => {
              const done = checkedHabits.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleHabit(item.id)}
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    done
                      ? "bg-emerald-50 border-emerald-400 text-[#111814] dark:bg-emerald-500/10 dark:border-emerald-500/40 dark:text-white"
                      : "bg-[#F8FAF8] dark:bg-[#0B0E0C] border-[#D5DDD6] dark:border-[#757761]/25 text-[#37413B] dark:text-[#CBD2C7] hover:border-[#854D0E]/50 dark:hover:border-[#f7fe72]/50"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {done ? (
                      <CheckSquare className="w-4 h-4 text-emerald-700 dark:text-[#f7fe72] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#8B968E] dark:text-[#757761] shrink-0" />
                    )}
                    <span
                      className={`text-xs font-medium ${
                        done
                          ? "line-through text-[#58645C] dark:text-[#A0A493]"
                          : "text-[#111814] dark:text-white"
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-[#58645C] dark:text-[#A0A493] shrink-0">
                    {item.pillar}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

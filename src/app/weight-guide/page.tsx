"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Scale,
  Ruler,
  Calendar,
  Flame,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Info,
} from "lucide-react";
import PotatoFitLogo from "@/components/PotatoFitLogo";
import AgeStageExecutionGuide from "@/components/AgeStageExecutionGuide";
import { ThemeToggleQuick } from "@/components/ThemeToggleGlide";
import {
  AGE_LIFE_STAGES,
  buildHeightAgeWeightMatrix,
  calculateWeightProfile,
  getAgeStage,
  type AgeStageId,
  type BiologicalSex,
  type BodyFrame,
  type TextureStyleId,
} from "@/lib/weight-guide-data";

const WeightTextureCanvas = dynamic(
  () => import("@/components/WeightTextureCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[520px] w-full rounded-3xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 flex items-center justify-center">
        <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
          Synthesizing Konva Texture Canvas...
        </p>
      </div>
    ),
  }
);

const CHECKLIST_STORAGE_KEY = "uchitatvam_age_checklist_v1";

function loadCheckedIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export default function WeightGuidePage() {
  const [heightCm, setHeightCm] = useState(172);
  const [age, setAge] = useState(28);
  const [weightKg, setWeightKg] = useState(69);
  const [sex, setSex] = useState<BiologicalSex>("male");
  const [frame, setFrame] = useState<BodyFrame>("medium");
  const [textureStyle, setTextureStyle] = useState<TextureStyleId>("obsidian");
  const [inspectedStageId, setInspectedStageId] = useState<AgeStageId | null>(null);
  const [checkedHabits, setCheckedHabits] = useState<string[]>(loadCheckedIds);

  const input = useMemo(
    () => ({ heightCm, age, weightKg, sex, frame }),
    [heightCm, age, weightKg, sex, frame]
  );

  const result = useMemo(() => calculateWeightProfile(input), [input]);
  const userStage = useMemo(() => getAgeStage(age), [age]);

  const activeStage = useMemo(() => {
    if (!inspectedStageId) return userStage;
    return AGE_LIFE_STAGES.find((s) => s.id === inspectedStageId) ?? userStage;
  }, [inspectedStageId, userStage]);

  const activeStageResult = useMemo(() => {
    if (!inspectedStageId || activeStage.id === userStage.id) return result;
    const midAge = Math.round(
      (activeStage.minAge + Math.min(82, activeStage.maxAge)) / 2
    );
    return calculateWeightProfile({
      heightCm,
      age: midAge,
      weightKg,
      sex,
      frame,
    });
  }, [inspectedStageId, activeStage, userStage.id, result, heightCm, weightKg, sex, frame]);

  const referenceMatrix = useMemo(
    () => buildHeightAgeWeightMatrix(sex, frame),
    [sex, frame]
  );

  const toggleHabit = (habitId: string) => {
    setCheckedHabits((prev) => {
      const next = prev.includes(habitId)
        ? prev.filter((id) => id !== habitId)
        : [...prev, habitId];
      try {
        window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  const resetStageChecklist = (habitIds: string[]) => {
    setCheckedHabits((prev) => {
      const next = prev.filter((id) => !habitIds.includes(id));
      try {
        window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  const handleReset = () => {
    setHeightCm(172);
    setAge(28);
    setWeightKg(69);
    setSex("male");
    setFrame("medium");
    setInspectedStageId(null);
  };

  return (
    <div className="min-h-screen bg-[#F5F7F5] dark:bg-[#0B0E0C] text-[#111814] dark:text-[#F1F5EE] selection:bg-[#f7fe72] selection:text-[#0B0E0C] transition-colors">
      {/* Top Bar Contract: Brand — Concise Nav Links — Single Primary CTA */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0B0E0C]/90 backdrop-blur-xl border-b border-[#D5DDD6] dark:border-[#757761]/25 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link href="/" className="whitespace-nowrap shrink-0">
            <PotatoFitLogo size="sm" variant="dark" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#37413B] dark:text-[#CBD2C7]">
            <a
              href="#calculator-stage"
              className="hover:text-[#111814] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
            >
              Weight Calculator
            </a>
            <a
              href="#height-age-chart"
              className="hover:text-[#111814] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
            >
              Height-Age Chart
            </a>
            <a
              href="#life-execution-guide"
              className="hover:text-[#111814] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
            >
              Life Execution
            </a>
            <Link
              href="/ideal-ages"
              className="hover:text-[#111814] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
            >
              Ideal Ages (1–120)
            </Link>
            <Link
              href="/balanced-diet"
              className="hover:text-[#111814] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
            >
              Balanced Diet
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggleQuick />
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#f7fe72] hover:bg-[#e7ee62] text-[#0B0E0C] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {/* Page Intro Header */}
        <section className="max-w-3xl space-y-2">
          <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
            Svastha Body Composition · Height &amp; Age Calibration in Kilograms
          </p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#111814] dark:text-white [text-wrap:balance]">
            Ideal Weight According to Height &amp; Age (kg)
          </h1>
          <p className="text-sm sm:text-base text-[#37413B] dark:text-[#CBD2C7] leading-relaxed">
            Adjust your height, age, frame, and current weight to calculate your healthy Indian metabolic weight range in kilograms, generate a downloadable Konva textured blueprint, and follow step-by-step daily life execution instructions for your age stage.
          </p>
        </section>

        {/* Two-Zone Interactive Sandbox: Controls Deck + Live Konva Textured Canvas */}
        <section
          id="calculator-stage"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-20"
        >
          {/* Left Control & Telemetry Deck */}
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-5 sm:p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[#D5DDD6] dark:border-[#757761]/20 pb-3">
              <div>
                <h2 className="text-base font-bold text-[#111814] dark:text-white">Biometric Parameters</h2>
                <p className="text-xs text-[#58645C] dark:text-[#A0A493]">
                  Live calibration updates both metrics and canvas texture
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F8FAF8] hover:bg-[#EDF1ED] dark:bg-[#0B0E0C] dark:hover:bg-white/5 text-[#37413B] dark:text-[#CBD2C7] border border-[#D5DDD6] dark:border-[#757761]/30 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Sex & Body Frame Segmented Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block">
                  Biological Profile
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EDF1ED] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30">
                  {(["male", "female"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSex(s)}
                      className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        sex === s
                          ? "bg-[#f7fe72] text-[#0B0E0C]"
                          : "text-[#58645C] dark:text-[#A0A493] hover:text-[#111814] dark:hover:text-white"
                      }`}
                    >
                      {s === "male" ? "Male" : "Female"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block">
                  Body Frame
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EDF1ED] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30">
                  {(
                    [
                      { id: "lean", label: "Lean" },
                      { id: "medium", label: "Medium" },
                      { id: "broad", label: "Broad" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFrame(f.id)}
                      className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        frame === f.id
                          ? "bg-[#f7fe72] text-[#0B0E0C]"
                          : "text-[#58645C] dark:text-[#A0A493] hover:text-[#111814] dark:hover:text-white"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Height Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="height-cm-slider"
                  className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] flex items-center gap-1.5"
                >
                  <Ruler className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#f7fe72]" />
                  <span>Height</span>
                </label>
                <div className="flex items-center gap-2 font-mono text-sm font-bold text-[#111814] dark:text-white tabular-nums">
                  <span>{heightCm} cm</span>
                  <span className="text-xs text-[#58645C] dark:text-[#A0A493]">({result.heightFeetInches})</span>
                </div>
              </div>
              <input
                id="height-cm-slider"
                type="range"
                min={120}
                max={210}
                step={1}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full accent-[#854D0E] dark:accent-[#f7fe72] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#6B776F] dark:text-[#757761] tabular-nums">
                <span>120 cm</span>
                <span>165 cm</span>
                <span>210 cm</span>
              </div>
            </div>

            {/* Age Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="age-yrs-slider"
                  className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] flex items-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#f7fe72]" />
                  <span>Age</span>
                </label>
                <div className="flex items-center gap-2 font-mono text-sm font-bold text-[#111814] dark:text-white tabular-nums">
                  <span>{age} years</span>
                  <span className="text-xs text-[#854D0E] dark:text-[#f4e76e]">{userStage.sanskritName}</span>
                </div>
              </div>
              <input
                id="age-yrs-slider"
                type="range"
                min={6}
                max={85}
                step={1}
                value={age}
                onChange={(e) => {
                  setAge(Number(e.target.value));
                  setInspectedStageId(null);
                }}
                className="w-full accent-[#854D0E] dark:accent-[#f7fe72] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#6B776F] dark:text-[#757761] tabular-nums">
                <span>6 yrs</span>
                <span>35 yrs</span>
                <span>60 yrs</span>
                <span>85 yrs</span>
              </div>
            </div>

            {/* Current Weight Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="weight-kg-slider"
                  className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] flex items-center gap-1.5"
                >
                  <Scale className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#f7fe72]" />
                  <span>Current Weight</span>
                </label>
                <span className="font-mono text-sm font-bold text-[#854D0E] dark:text-[#f7fe72] tabular-nums">
                  {weightKg} kg
                </span>
              </div>
              <input
                id="weight-kg-slider"
                type="range"
                min={20}
                max={145}
                step={0.5}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full accent-[#854D0E] dark:accent-[#f7fe72] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#6B776F] dark:text-[#757761] tabular-nums">
                <span>20 kg</span>
                <span>Ideal: {result.minIdealKg}–{result.maxIdealKg} kg</span>
                <span>145 kg</span>
              </div>
            </div>

            {/* Semantic Status Callout (Icon + Text, never color-only) */}
            <div className="pt-4 border-t border-[#D5DDD6] dark:border-[#757761]/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">Ideal Weight Range</span>
                <span className="text-lg font-mono font-black text-[#854D0E] dark:text-[#f7fe72] tabular-nums">
                  {result.minIdealKg} – {result.maxIdealKg} kg
                </span>
              </div>

              <div className="flex items-start gap-2.5 text-xs text-[#37413B] dark:text-[#E2E7DE]">
                {result.status === "Optimal Svastha" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : result.status === "Underweight" ? (
                  <Info className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-bold text-[#111814] dark:text-white">{result.status}</span>
                  <span className="text-[#8B968E] dark:text-[#757761]"> · </span>
                  <span className="text-[#37413B] dark:text-[#CBD2C7]">{result.deltaText}</span>
                  <span className="text-[#8B968E] dark:text-[#757761]"> · </span>
                  <span className="font-mono text-[#58645C] dark:text-[#A0A493] tabular-nums">BMI {result.bmi}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Konva Procedural Image Texture Canvas */}
          <div className="lg:col-span-7">
            <WeightTextureCanvas
              input={input}
              result={result}
              stage={userStage}
              textureStyle={textureStyle}
              onChangeTexture={setTextureStyle}
              onApplySweetSpot={() => setWeightKg(Math.round(result.sweetSpotKg))}
            />
          </div>
        </section>

        {/* 4-Column Tabular Daily Targets Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/25 p-5 space-y-1">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">Target Sweet Spot</p>
            <p className="text-2xl font-mono font-black text-[#854D0E] dark:text-[#f7fe72] tabular-nums">
              {result.sweetSpotKg} kg
            </p>
            <p className="text-xs text-[#37413B] dark:text-[#CBD2C7]">
              Band: {result.minIdealKg}–{result.maxIdealKg} kg
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/25 p-5 space-y-1">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">Prana Maintenance</p>
            <p className="text-2xl font-mono font-black text-[#111814] dark:text-white tabular-nums">
              {result.dailyPranaKcal.toLocaleString()} kcal
            </p>
            <p className="text-xs text-[#37413B] dark:text-[#CBD2C7]">Daily energy for {userStage.rangeLabel}</p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/25 p-5 space-y-1">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">Ahara Protein Target</p>
            <p className="text-2xl font-mono font-black text-[#111814] dark:text-white tabular-nums">
              {result.dailyProteinG} g
            </p>
            <p className="text-xs text-[#37413B] dark:text-[#CBD2C7]">
              {userStage.proteinPerKg} g/kg lean preservation
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/25 p-5 space-y-1">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">Jala &amp; Nidra Targets</p>
            <p className="text-2xl font-mono font-black text-[#111814] dark:text-white tabular-nums">
              {result.dailyWaterL} L · {userStage.sleepTarget.split(" ")[0]}h
            </p>
            <p className="text-xs text-[#37413B] dark:text-[#CBD2C7]">{userStage.dailyStepsTarget}</p>
          </div>
        </section>

        {/* Daily Life Execution Tips by Selected Age Stage */}
        <AgeStageExecutionGuide
          activeStage={activeStage}
          userStage={userStage}
          result={activeStageResult}
          checkedHabits={checkedHabits}
          onSelectStage={setInspectedStageId}
          onLoadAgeIntoCanvas={(midAge) => {
            setAge(midAge);
            setInspectedStageId(null);
          }}
          onToggleHabit={toggleHabit}
          onResetStageChecklist={resetStageChecklist}
        />

        {/* Reference Height × Age Ideal Weight Table (in kg) */}
        <section id="height-age-chart" className="space-y-4 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
                Click any height row to populate the calculator &amp; canvas
              </p>
              <h2 className="text-2xl font-black text-[#111814] dark:text-white tracking-tight">
                Height &amp; Age Ideal Weight Matrix (kg)
              </h2>
            </div>
            <span className="text-xs font-mono text-[#37413B] dark:text-[#CBD2C7]">
              Showing {sex === "male" ? "Male" : "Female"} ·{" "}
              {frame.charAt(0).toUpperCase() + frame.slice(1)} Frame
            </span>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D5DDD6] dark:border-[#757761]/25 bg-[#EDF1ED] dark:bg-[#0B0E0C]/60 text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
                    <th className="py-3.5 px-4">Height (cm / ft)</th>
                    <th className="py-3.5 px-4">Youth (14 yrs)</th>
                    <th className="py-3.5 px-4">Prime (18–29 yrs)</th>
                    <th className="py-3.5 px-4">Midlife (45–59 yrs)</th>
                    <th className="py-3.5 px-4">Senior (60–74 yrs)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4EAE4] dark:divide-[#757761]/15 text-xs font-mono tabular-nums">
                  {referenceMatrix.map((row) => {
                    const isClosestHeight = Math.abs(row.heightCm - heightCm) <= 2;
                    return (
                      <tr
                        key={row.heightCm}
                        onClick={() => setHeightCm(row.heightCm)}
                        className={`cursor-pointer transition-colors ${
                          isClosestHeight
                            ? "bg-[#FEF9C3]/65 text-[#854D0E] dark:bg-[#f7fe72]/12 dark:text-[#f7fe72]"
                            : "text-[#111814] dark:text-[#E2E7DE] hover:bg-[#F8FAF8] dark:hover:bg-white/[0.04]"
                        }`}
                      >
                        <td className="py-3 px-4 font-bold">
                          {row.heightCm} cm{" "}
                          <span className="text-[#58645C] dark:text-[#A0A493] font-normal">
                            ({row.feetInches})
                          </span>
                        </td>
                        <td className="py-3 px-4">{row.youthKg}</td>
                        <td className="py-3 px-4 font-semibold">{row.primeKg}</td>
                        <td className="py-3 px-4">{row.midlifeKg}</td>
                        <td className="py-3 px-4">{row.seniorKg}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-xs text-[#58645C] dark:text-[#A0A493] flex items-center gap-2">
            <Flame className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#f7fe72] shrink-0" />
            <span>
              Guidance combines WHO/ICMR Asian metabolic BMI windows with age-adjusted sarcopenia protection. Athletes with high muscle mass may safely sit 2–5 kg above standard bands.
            </span>
          </p>
        </section>
      </main>
    </div>
  );
}

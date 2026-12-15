"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Filter,
  Scale,
  Table2,
} from "lucide-react";
import PotatoFitLogo from "@/components/PotatoFitLogo";
import IdealAgesCanvasAtlas from "@/components/IdealAgesCanvasAtlas";
import { ThemeToggleQuick } from "@/components/ThemeToggleGlide";
import {
  KEY_MILESTONE_AGES,
  LIFE_EPOCHS,
  UNIVERSAL_AGE_SERIES,
  type LifeEpochId,
} from "@/lib/ideal-ages-data";

type DirectoryMode = "milestones" | "full";

export default function IdealAgesPage() {
  const [directoryMode, setDirectoryMode] = useState<DirectoryMode>("milestones");
  const [selectedEpoch, setSelectedEpoch] = useState<LifeEpochId | "all">("all");

  const visibleRows = useMemo(() => {
    const base =
      directoryMode === "milestones"
        ? UNIVERSAL_AGE_SERIES.filter((pt) => KEY_MILESTONE_AGES.includes(pt.age))
        : UNIVERSAL_AGE_SERIES;

    if (selectedEpoch === "all") return base;
    return base.filter((pt) => pt.epochId === selectedEpoch);
  }, [directoryMode, selectedEpoch]);

  const handleSelectEpochCard = (epochId: LifeEpochId) => {
    setSelectedEpoch((prev) => (prev === epochId ? "all" : epochId));
    setDirectoryMode("full");
  };

  return (
    <div className="min-h-screen bg-[#F5F7F5] dark:bg-[#0B0E0C] text-[#111814] dark:text-[#F1F5EE] selection:bg-[#f7fe72] selection:text-[#0B0E0C] transition-colors">
      {/* Top Bar Contract: Brand — Concise Single-Line Nav — Single Primary CTA */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0B0E0C]/90 backdrop-blur-xl border-b border-[#D5DDD6] dark:border-[#757761]/25 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link href="/" className="whitespace-nowrap shrink-0">
            <PotatoFitLogo size="sm" variant="dark" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#37413B] dark:text-[#CBD2C7]">
            <a
              href="#canvas-atlas"
              className="hover:text-[#111814] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
            >
              Canvas Atlas
            </a>
            <a
              href="#life-epochs"
              className="hover:text-[#111814] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
            >
              Life Epochs
            </a>
            <a
              href="#age-directory"
              className="hover:text-[#111814] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
            >
              1–120 Directory
            </a>
            <Link
              href="/balanced-diet"
              className="hover:text-[#111814] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
            >
              Balanced Diet
            </Link>
            <Link
              href="/weight-guide"
              className="hover:text-[#111814] dark:hover:text-[#f7fe72] transition-colors whitespace-nowrap shrink-0"
            >
              Weight Calculator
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-16">
        {/* Universal Atlas Intro Header */}
        <section className="space-y-4 max-w-4xl">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#58645C] dark:text-[#A0A493]">
            Universal Human Reference · Ages 1 to 120 Years · Static HTML5 Canvas Exports
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#111814] dark:text-white leading-[1.1]">
            Ideal Lifespan Charts{" "}
            <span className="text-[#854D0E] dark:text-[#f7fe72]">Ages 1 to 120</span>
          </h1>
          <p className="text-sm sm:text-base text-[#37413B] dark:text-[#CBD2C7] leading-relaxed max-w-3xl">
            A non-personalized, population-wide reference atlas mapping universal
            ideal body weight envelopes (kg), daily Prana caloric demand, Nidra
            sleep targets, resting heart rate, and longevity vitality reserves
            across every year from infancy to centenarian horizons. Export any
            individual chart or the complete 1–120 archival wall poster as a
            high-resolution static PNG image.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
            <span>Span: 1–120 Years</span>
            <span>·</span>
            <span>8 Lifespan Epochs</span>
            <span>·</span>
            <span>3 Archival Canvas Textures</span>
            <span>·</span>
            <span>Zero Account Dependency</span>
          </div>
        </section>

        {/* Section 1: Static Downloadable HTML5 Canvas Charts */}
        <section id="canvas-atlas" className="scroll-mt-24">
          <IdealAgesCanvasAtlas />
        </section>

        {/* Section 2: Eight Universal Lifespan Epochs (Ages 1 to 120) */}
        <section id="life-epochs" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D5DDD6] dark:border-[#757761]/25 pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#854D0E] dark:text-[#f4e76e]">
                <Compass className="w-3.5 h-3.5" />
                <span>Lifespan Architecture</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111814] dark:text-white">
                Eight Universal Epochs from Age 1 to 120
              </h2>
            </div>
            <p className="text-xs text-[#58645C] dark:text-[#A0A493] max-w-md">
              Select any epoch card to filter the 1–120 reference table below for
              detailed year-by-year universal metrics.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LIFE_EPOCHS.map((epoch) => {
              const isSelected = selectedEpoch === epoch.id;
              return (
                <button
                  key={epoch.id}
                  type="button"
                  onClick={() => handleSelectEpochCard(epoch.id)}
                  className={`text-left rounded-2xl p-5 border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? "bg-[#FEF9C3]/65 border-[#D4C300] dark:bg-[#18221D] dark:border-[#f7fe72]/60"
                      : "bg-white dark:bg-[#121815] border-[#D5DDD6] dark:border-[#757761]/30 hover:border-[#854D0E]/50 dark:hover:border-[#757761]/60"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-[#854D0E] dark:text-[#f7fe72] font-semibold">
                        Ages {epoch.startAge}–{epoch.endAge}
                      </span>
                      <span className="text-[#58645C] dark:text-[#A0A493]">
                        {epoch.endAge - epoch.startAge + 1} yrs
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-[#111814] dark:text-white">
                        {epoch.sanskrit}
                      </h3>
                      <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
                        {epoch.english}
                      </p>
                    </div>
                    <p className="text-xs text-[#37413B] dark:text-[#CBD2C7] leading-relaxed">
                      {epoch.summary}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#D5DDD6] dark:border-[#757761]/20 text-[11px] font-mono text-[#58645C] dark:text-[#A0A493]">
                    {isSelected
                      ? "Filtering directory · Click to clear"
                      : "Inspect epoch years"}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Complete Ages 1 to 120 Universal Reference Table */}
        <section id="age-directory" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#D5DDD6] dark:border-[#757761]/25 pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#854D0E] dark:text-[#f4e76e]">
                <Table2 className="w-3.5 h-3.5" />
                <span>Universal Reference Ledger</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111814] dark:text-white">
                Year-by-Year Ideals Directory (Ages 1–120)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Milestone vs Full 1–120 Toggle */}
              <div className="inline-flex rounded-xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-1">
                <button
                  type="button"
                  onClick={() => setDirectoryMode("milestones")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    directoryMode === "milestones"
                      ? "bg-[#f7fe72] text-[#0B0E0C]"
                      : "text-[#37413B] dark:text-[#CBD2C7] hover:text-[#111814] dark:hover:text-white"
                  }`}
                >
                  Key Milestones (18)
                </button>
                <button
                  type="button"
                  onClick={() => setDirectoryMode("full")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    directoryMode === "full"
                      ? "bg-[#f7fe72] text-[#0B0E0C]"
                      : "text-[#37413B] dark:text-[#CBD2C7] hover:text-[#111814] dark:hover:text-white"
                  }`}
                >
                  Full 1–120 Years (120)
                </button>
              </div>

              {/* Epoch Dropdown Filter */}
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs">
                <Filter className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#f7fe72] shrink-0" />
                <label htmlFor="epoch-filter" className="sr-only">
                  Filter by Lifespan Epoch
                </label>
                <select
                  id="epoch-filter"
                  value={selectedEpoch}
                  onChange={(e) =>
                    setSelectedEpoch(e.target.value as LifeEpochId | "all")
                  }
                  className="bg-transparent text-[#111814] dark:text-white font-medium focus:outline-none cursor-pointer"
                >
                  <option value="all" className="bg-white dark:bg-[#121815] text-[#111814] dark:text-white">
                    All Epochs (1–120)
                  </option>
                  {LIFE_EPOCHS.map((ep) => (
                    <option
                      key={ep.id}
                      value={ep.id}
                      className="bg-white dark:bg-[#121815] text-[#111814] dark:text-white"
                    >
                      {ep.sanskrit} ({ep.startAge}–{ep.endAge} yrs)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 overflow-hidden">
            <div className="px-5 py-3 border-b border-[#D5DDD6] dark:border-[#757761]/25 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
              <span>
                Showing {visibleRows.length}{" "}
                {visibleRows.length === 1 ? "age entry" : "age entries"}
                {selectedEpoch !== "all" ? ` · Filtered by ${selectedEpoch}` : ""}
              </span>
              <span>
                Universal baseline norms · Independent of individual body frame
              </span>
            </div>

            <div className="overflow-x-auto max-h-[620px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-[#EDF1ED] dark:bg-[#0F1411] border-b border-[#D5DDD6] dark:border-[#757761]/30 text-[11px] font-mono uppercase tracking-wider text-[#58645C] dark:text-[#A0A493]">
                  <tr>
                    <th className="py-3.5 px-4 whitespace-nowrap">Age</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Epoch</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Ref Height (M / F)
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Ideal Male (kg)
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Ideal Female (kg)
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Prana (kcal)
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Sleep</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Protein</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Resting HR
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Vitality</th>
                    <th className="py-3.5 px-4 min-w-[260px]">
                      Universal Life Directive
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4EAE4] dark:divide-[#757761]/15 text-xs">
                  {visibleRows.map((row) => (
                    <tr
                      key={row.age}
                      className="hover:bg-[#F8FAF8] dark:hover:bg-[#19221D]/70 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#854D0E] dark:text-[#f7fe72] tabular-nums whitespace-nowrap">
                        {row.age} yr{row.age === 1 ? "" : "s"}
                      </td>
                      <td className="py-3 px-4 text-[#37413B] dark:text-[#CBD2C7] whitespace-nowrap">
                        {row.epochName}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#37413B] dark:text-[#CBD2C7] tabular-nums whitespace-nowrap">
                        {row.maleHeightCm.toFixed(0)} /{" "}
                        {row.femaleHeightCm.toFixed(0)} cm
                      </td>
                      <td className="py-3 px-4 font-mono text-[#111814] dark:text-white tabular-nums whitespace-nowrap">
                        {row.maleIdealMinKg.toFixed(1)}–
                        {row.maleIdealMaxKg.toFixed(1)}{" "}
                        <span className="text-[#58645C] dark:text-[#A0A493]">
                          ({row.maleIdealMidKg.toFixed(1)})
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap">
                        {row.femaleIdealMinKg.toFixed(1)}–
                        {row.femaleIdealMaxKg.toFixed(1)}{" "}
                        <span className="text-[#58645C] dark:text-[#A0A493]">
                          ({row.femaleIdealMidKg.toFixed(1)})
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[#854D0E] dark:text-[#f4e76e] tabular-nums whitespace-nowrap">
                        {row.dailyPranaKcal.toLocaleString()} kcal
                      </td>
                      <td className="py-3 px-4 font-mono text-sky-700 dark:text-sky-300 tabular-nums whitespace-nowrap">
                        {row.sleepHours.toFixed(1)} hrs
                      </td>
                      <td className="py-3 px-4 font-mono text-amber-700 dark:text-amber-300 tabular-nums whitespace-nowrap">
                        {row.proteinGPerKg.toFixed(2)} g/kg
                      </td>
                      <td className="py-3 px-4 font-mono text-rose-700 dark:text-rose-300 tabular-nums whitespace-nowrap">
                        {row.restingHrBpm} bpm
                      </td>
                      <td className="py-3 px-4 font-mono text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap">
                        {row.vitalityReservePct}%
                      </td>
                      <td className="py-3 px-4 text-[#37413B] dark:text-[#CBD2C7] leading-relaxed">
                        {row.lifeDirective}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Cross-link to Individual Calculator & Methodology Note */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-8">
          <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-6 sm:p-7 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#58645C] dark:text-[#A0A493]">
              <BookOpen className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#f7fe72]" />
              <span>Methodology &amp; Archival Usage</span>
            </div>
            <h3 className="text-lg font-semibold text-[#111814] dark:text-white">
              Built for Universal Education, Clinics, Schools &amp; Print Reference
            </h3>
            <p className="text-xs sm:text-sm text-[#37413B] dark:text-[#CBD2C7] leading-relaxed">
              Every curve on this page models continuous universal human growth
              and longevity standards from Age 1 through Age 120 using WHO child
              growth trajectories, healthy adult BMI envelopes, geriatric
              lean-mass preservation targets, and centenarian metabolic floors.
              Switch between Obsidian Atlas, Khadi Print, and Vedic Sage canvas
              textures above to download clean, standalone PNG files ready for
              printing or offline study.
            </p>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#854D0E] dark:text-[#f4e76e]">
                <Scale className="w-3.5 h-3.5" />
                <span>Need Personal Framing?</span>
              </div>
              <h3 className="text-lg font-semibold text-[#111814] dark:text-white">
                Height &amp; Frame Weight Calculator
              </h3>
              <p className="text-xs text-[#58645C] dark:text-[#A0A493] leading-relaxed">
                Calculate a custom target weight in kg for a specific height,
                age, and skeletal frame with an interactive Konva blueprint.
              </p>
            </div>
            <Link
              href="/weight-guide"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#f7fe72] hover:bg-[#e7ee62] text-[#0B0E0C] transition-colors"
            >
              <span>Open Weight Guide (kg)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

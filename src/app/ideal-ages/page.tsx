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
import IdealAgesCanvasAtlas from "@/components/IdealAgesCanvasAtlas";
import SubpageHeader, { type SubpageNavItem } from "@/components/SubpageHeader";
import {
  KEY_MILESTONE_AGES,
  LIFE_EPOCHS,
  UNIVERSAL_AGE_SERIES,
  type LifeEpochId,
} from "@/lib/ideal-ages-data";

const IDEAL_AGES_NAV: SubpageNavItem[] = [
  { label: "Canvas Atlas", href: "#canvas-atlas", isAnchor: true },
  { label: "Life Epochs", href: "#life-epochs", isAnchor: true },
  { label: "1–120 Directory", href: "#age-directory", isAnchor: true },
  { label: "Balanced Diet", href: "/balanced-diet" },
  { label: "Weight Calculator", href: "/weight-guide" },
];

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
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] text-[var(--text-primary)] dark:text-[var(--text-primary)] selection:bg-[var(--accent-brand-subtle)] selection:text-[var(--text-primary)] transition-colors">
      <SubpageHeader navItems={IDEAL_AGES_NAV} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-16">
        {/* Universal Atlas Intro Header */}
        <section className="space-y-4 max-w-4xl">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
            Universal Human Reference · Ages 1 to 120 Years · Static HTML5 Canvas Exports
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--text-primary)] dark:text-white leading-[1.1]">
            Ideal Lifespan Charts{" "}
            <span className="text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">Ages 1 to 120</span>
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed max-w-3xl">
            A non-personalized, population-wide reference atlas mapping universal
            ideal body weight envelopes (kg), daily Prana caloric demand, Nidra
            sleep targets, resting heart rate, and longevity vitality reserves
            across every year from infancy to centenarian horizons. Export any
            individual chart or the complete 1–120 archival wall poster as a
            high-resolution static PNG image.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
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
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)] pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
                <Compass className="w-3.5 h-3.5" />
                <span>Lifespan Architecture</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] dark:text-white">
                Eight Universal Epochs from Age 1 to 120
              </h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] dark:text-[var(--text-secondary)] max-w-md">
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
                  className={`text-left rounded-none p-5 border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? "bg-[var(--accent-brand-subtle)] border-[var(--accent-brand-border)] dark:bg-[var(--bg-subtle)] dark:border-[var(--accent-brand-border)]"
                      : "bg-white dark:bg-[var(--bg-surface)] border-[var(--border-hairline)] dark:border-[var(--border-hairline)] hover:border-[var(--accent-brand)] dark:hover:border-[var(--border-hairline)]"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-[var(--accent-brand)] dark:text-[var(--accent-brand)] font-semibold">
                        Ages {epoch.startAge}–{epoch.endAge}
                      </span>
                      <span className="text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                        {epoch.endAge - epoch.startAge + 1} yrs
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-[var(--text-primary)] dark:text-white">
                        {epoch.sanskrit}
                      </h3>
                      <p className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                        {epoch.english}
                      </p>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
                      {epoch.summary}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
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
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)] pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
                <Table2 className="w-3.5 h-3.5" />
                <span>Universal Reference Ledger</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] dark:text-white">
                Year-by-Year Ideals Directory (Ages 1–120)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              {/* Milestone vs Full 1–120 Toggle */}
              <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-[2px] bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-1">
                <button
                  type="button"
                  onClick={() => setDirectoryMode("milestones")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap text-center ${
                    directoryMode === "milestones"
                      ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
                      : "text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]"
                  }`}
                >
                  Key Milestones (18)
                </button>
                <button
                  type="button"
                  onClick={() => setDirectoryMode("full")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap text-center ${
                    directoryMode === "full"
                      ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
                      : "text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]"
                  }`}
                >
                  Full 1–120 Years (120)
                </button>
              </div>

              {/* Epoch Dropdown Filter */}
              <div className="inline-flex items-center gap-2 px-3 py-2 w-full sm:w-auto rounded-[2px] bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-xs">
                <Filter className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)] shrink-0" />
                <label htmlFor="epoch-filter" className="sr-only">
                  Filter by Lifespan Epoch
                </label>
                <select
                  id="epoch-filter"
                  value={selectedEpoch}
                  onChange={(e) =>
                    setSelectedEpoch(e.target.value as LifeEpochId | "all")
                  }
                  className="bg-transparent min-w-0 flex-1 text-[var(--text-primary)] dark:text-white font-medium focus:outline-none cursor-pointer"
                >
                  <option value="all" className="bg-white dark:bg-[var(--bg-surface)] text-[var(--text-primary)] dark:text-white">
                    All Epochs (1–120)
                  </option>
                  {LIFE_EPOCHS.map((ep) => (
                    <option
                      key={ep.id}
                      value={ep.id}
                      className="bg-white dark:bg-[var(--bg-surface)] text-[var(--text-primary)] dark:text-white"
                    >
                      {ep.sanskrit} ({ep.startAge}–{ep.endAge} yrs)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] overflow-hidden">
            <div className="px-5 py-3 border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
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
                <thead className="sticky top-0 z-10 bg-[var(--bg-subtle)] dark:bg-[#0F1411] border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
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
                <tbody className="divide-y divide-[#E4EAE4] dark:divide-[var(--border-hairline)] text-xs">
                  {visibleRows.map((row) => (
                    <tr
                      key={row.age}
                      className="hover:bg-[var(--bg-canvas)] dark:hover:bg-[var(--bg-subtle)] transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[var(--accent-brand)] dark:text-[var(--accent-brand)] tabular-nums whitespace-nowrap">
                        {row.age} yr{row.age === 1 ? "" : "s"}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)] dark:text-[var(--text-secondary)] whitespace-nowrap">
                        {row.epochName}
                      </td>
                      <td className="py-3 px-4 font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
                        {row.maleHeightCm.toFixed(0)} /{" "}
                        {row.femaleHeightCm.toFixed(0)} cm
                      </td>
                      <td className="py-3 px-4 font-mono text-[var(--text-primary)] dark:text-white tabular-nums whitespace-nowrap">
                        {row.maleIdealMinKg.toFixed(1)}–
                        {row.maleIdealMaxKg.toFixed(1)}{" "}
                        <span className="text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                          ({row.maleIdealMidKg.toFixed(1)})
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap">
                        {row.femaleIdealMinKg.toFixed(1)}–
                        {row.femaleIdealMaxKg.toFixed(1)}{" "}
                        <span className="text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                          ({row.femaleIdealMidKg.toFixed(1)})
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[var(--accent-brand)] dark:text-[var(--accent-brand)] tabular-nums whitespace-nowrap">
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
                      <td className="py-3 px-4 text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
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
          <div className="lg:col-span-2 rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-6 sm:p-7 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
              <BookOpen className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
              <span>Methodology &amp; Archival Usage</span>
            </div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)] dark:text-white">
              Built for Universal Education, Clinics, Schools &amp; Print Reference
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
              Every curve on this page models continuous universal human growth
              and longevity standards from Age 1 through Age 120 using WHO child
              growth trajectories, healthy adult BMI envelopes, geriatric
              lean-mass preservation targets, and centenarian metabolic floors.
              Switch between Obsidian Atlas, Khadi Print, and Vedic Sage canvas
              textures above to download clean, standalone PNG files ready for
              printing or offline study.
            </p>
          </div>

          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
                <Scale className="w-3.5 h-3.5" />
                <span>Need Personal Framing?</span>
              </div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)] dark:text-white">
                Height &amp; Frame Weight Calculator
              </h3>
              <p className="text-xs text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
                Calculate a custom target weight in kg for a specific height,
                age, and skeletal frame with an interactive Konva blueprint.
              </p>
            </div>
            <Link
              href="/weight-guide"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[2px] text-xs font-bold bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] transition-colors"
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

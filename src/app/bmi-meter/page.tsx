"use client";

import React, { Suspense, useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  Copy,
  Globe,
  RotateCcw,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import SubpageHeader, { type SubpageNavItem } from "@/components/SubpageHeader";
import BmiMeterGauge from "@/components/BmiMeterGauge";
import {
  ORIGIN_COUNTRIES,
  getCountryBmiZone,
  getOriginCountryStandard,
  isValidOriginCountryId,
  type OriginCountryId,
} from "@/lib/origin-country-standards";
import {
  cmToFeetInches,
  feetInchesToCm,
  formatHeightFeetInches,
  kgToLb,
  lbToKg,
  resolveEpochForAge,
  type BiologicalGender,
  type UnitSystem,
} from "@/lib/body-nutrition-calculator";

interface QuickPreset {
  id: string;
  label: string;
  gender: BiologicalGender;
  age: number;
  heightCm: number;
  weightKg: number;
}

const QUICK_PRESETS: QuickPreset[] = [
  { id: "athlete", label: "Runner (70 kg)", gender: "male", age: 28, heightCm: 176, weightKg: 70 },
  { id: "female_ref", label: "Female (58 kg)", gender: "female", age: 27, heightCm: 164, weightKg: 58 },
  { id: "tall", label: "Tall (88 kg)", gender: "male", age: 34, heightCm: 188, weightKg: 88 },
  { id: "youth", label: "Teen (15 yrs)", gender: "female", age: 15, heightCm: 160, weightKg: 50 },
];

const BMI_METER_NAV: SubpageNavItem[] = [
  { label: "Balanced Diet", href: "/balanced-diet" },
  { label: "Budget Planner", href: "/budget-planner" },
  { label: "Weight Guide", href: "/weight-guide" },
  { label: "Ideal Ages", href: "/ideal-ages" },
  { label: "Home", href: "/" },
];

function BmiMeterContent() {
  const searchParams = useSearchParams();

  const initialValues = useMemo(() => {
    const qAge = Number(searchParams.get("age"));
    const qH = Number(searchParams.get("h"));
    const qW = Number(searchParams.get("w"));
    const qG = searchParams.get("g");
    const qU = searchParams.get("u");
    const qC = searchParams.get("c");

    const originCountry: OriginCountryId = isValidOriginCountryId(qC) ? qC : "IN";
    const countryDefaultUnit = getOriginCountryStandard(originCountry).defaultUnitSystem;

    const age = Number.isFinite(qAge) && qAge >= 1 && qAge <= 120 ? Math.round(qAge) : 28;
    const heightCm = Number.isFinite(qH) && qH >= 50 && qH <= 230 ? Math.round(qH) : 174;
    const weightKg = Number.isFinite(qW) && qW >= 7 && qW <= 200 ? Number(qW.toFixed(1)) : 70;
    const { feet, inches } = cmToFeetInches(heightCm);

    return {
      originCountry,
      age: String(age),
      heightCm: String(heightCm),
      heightFt: String(feet),
      heightIn: String(inches),
      weightKg: String(weightKg),
      weightLb: String(kgToLb(weightKg)),
      gender: (qG === "male" || qG === "female" ? qG : "male") as BiologicalGender,
      unitSystem: (qU === "metric" || qU === "imperial"
        ? qU
        : countryDefaultUnit) as UnitSystem,
    };
  }, [searchParams]);

  const [originCountry, setOriginCountry] = useState<OriginCountryId>(
    initialValues.originCountry
  );
  const [unitSystem, setUnitSystem] = useState<UnitSystem>(initialValues.unitSystem);
  const [gender, setGender] = useState<BiologicalGender>(initialValues.gender);

  const [ageInput, setAgeInput] = useState<string>(initialValues.age);
  const [heightCmInput, setHeightCmInput] = useState<string>(initialValues.heightCm);
  const [heightFtInput, setHeightFtInput] = useState<string>(initialValues.heightFt);
  const [heightInInput, setHeightInInput] = useState<string>(initialValues.heightIn);
  const [weightKgInput, setWeightKgInput] = useState<string>(initialValues.weightKg);
  const [weightLbInput, setWeightLbInput] = useState<string>(initialValues.weightLb);

  const [copied, setCopied] = useState(false);

  const countrySpec = useMemo(
    () => getOriginCountryStandard(originCountry),
    [originCountry]
  );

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

  const handleUnitChange = (nextUnit: UnitSystem) => {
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
    setUnitSystem(nextUnit);
  };

  const applyPreset = (preset: QuickPreset) => {
    setGender(preset.gender);
    setAgeInput(String(preset.age));
    setHeightCmInput(String(preset.heightCm));
    const { feet, inches } = cmToFeetInches(preset.heightCm);
    setHeightFtInput(String(feet));
    setHeightInInput(String(inches));
    setWeightKgInput(String(preset.weightKg));
    setWeightLbInput(String(kgToLb(preset.weightKg)));
  };

  const handleOriginCountryChange = (nextCountry: OriginCountryId) => {
    setOriginCountry(nextCountry);
    const std = getOriginCountryStandard(nextCountry);
    if (std.defaultUnitSystem !== unitSystem) {
      handleUnitChange(std.defaultUnitSystem);
    }
  };

  const handleReset = () => {
    applyPreset({
      id: "default",
      label: "Default",
      gender: "male",
      age: 28,
      heightCm: 174,
      weightKg: 70,
    });
    setOriginCountry("IN");
    if (unitSystem !== "metric") {
      handleUnitChange("metric");
    }
  };

  const metrics = useMemo(() => {
    const heightM = parsedHeightCm / 100;
    const bmi = Number((parsedWeightKg / (heightM * heightM)).toFixed(1));
    const ponderalIndex = Number(
      (parsedWeightKg / (heightM * heightM * heightM)).toFixed(1)
    );

    const lowerHealthyBmi =
      parsedAge < 6
        ? 14.5
        : parsedAge < 13
        ? 15.0
        : parsedAge < 18
        ? 17.0
        : countrySpec.healthyBmiMin;
    const upperHealthyBmi =
      parsedAge < 6
        ? 18.0
        : parsedAge < 13
        ? 19.5
        : parsedAge < 18
        ? 22.5
        : countrySpec.healthyBmiMax;

    const healthyMinKg = Number((lowerHealthyBmi * heightM * heightM).toFixed(1));
    const healthyMaxKg = Number((upperHealthyBmi * heightM * heightM).toFixed(1));
    const healthyMidKg = Number(((healthyMinKg + healthyMaxKg) / 2).toFixed(1));

    // Devine clinical ideal body weight formula (for heights >= 152.4 cm / 5 ft)
    const heightInches = parsedHeightCm / 2.54;
    const inchesOverFiveFt = Math.max(0, heightInches - 60);
    const devineKg = Number(
      (
        (gender === "male" ? 50.0 : 45.5) +
        2.3 * inchesOverFiveFt
      ).toFixed(1)
    );

    const bmiPrime = Number((bmi / upperHealthyBmi).toFixed(2));
    const activeZone = getCountryBmiZone(bmi, originCountry);
    const epoch = resolveEpochForAge(parsedAge);

    let deltaKg = 0;
    if (parsedWeightKg < healthyMinKg) {
      deltaKg = Number((parsedWeightKg - healthyMinKg).toFixed(1));
    } else if (parsedWeightKg > healthyMaxKg) {
      deltaKg = Number((parsedWeightKg - healthyMaxKg).toFixed(1));
    }

    return {
      bmi,
      ponderalIndex,
      bmiPrime,
      lowerHealthyBmi,
      upperHealthyBmi,
      healthyMinKg,
      healthyMaxKg,
      healthyMidKg,
      devineKg,
      deltaKg,
      activeZone,
      epoch,
      heightM,
    };
  }, [parsedAge, parsedHeightCm, parsedWeightKg, gender, originCountry, countrySpec]);

  const zones = countrySpec.zones;

  const formatWeight = useCallback(
    (kg: number) =>
      unitSystem === "imperial" ? `${kgToLb(kg)} lb` : `${kg.toFixed(1)} kg`,
    [unitSystem]
  );

  const displayHeight =
    unitSystem === "imperial"
      ? `${formatHeightFeetInches(parsedHeightCm)} (${Math.round(parsedHeightCm)} cm)`
      : `${Math.round(parsedHeightCm)} cm (${formatHeightFeetInches(parsedHeightCm)})`;

  const displayWeight =
    unitSystem === "imperial"
      ? `${kgToLb(parsedWeightKg)} lb (${parsedWeightKg.toFixed(1)} kg)`
      : `${parsedWeightKg.toFixed(1)} kg (${kgToLb(parsedWeightKg)} lb)`;

  const deltaMessage = useMemo(() => {
    if (metrics.deltaKg === 0) {
      return `Your current weight sits inside the ${countrySpec.name} (${countrySpec.authority}) healthy band (${formatWeight(
        metrics.healthyMinKg
      )} – ${formatWeight(metrics.healthyMaxKg)}).`;
    }
    const absKg = Math.abs(metrics.deltaKg);
    if (metrics.deltaKg > 0) {
      return `Reducing by ${formatWeight(absKg)} brings your BMI down to the ${countrySpec.name} upper healthy threshold (${metrics.upperHealthyBmi} kg/m²).`;
    }
    return `Gaining ${formatWeight(absKg)} brings your BMI up into the ${countrySpec.name} healthy threshold (${metrics.lowerHealthyBmi} kg/m²).`;
  }, [metrics, countrySpec, formatWeight]);

  const handleCopyReport = async () => {
    const text = [
      `UCHITATVAM PRECISION BMI METER REPORT`,
      `Origin Country: ${countrySpec.name} (${countrySpec.region}) | Authority: ${countrySpec.authority}`,
      `Clinical Cutoff: ${countrySpec.bmiStandardLabel}`,
      `Profile: ${gender === "male" ? "Male" : "Female"} | Age ${parsedAge} yrs (${metrics.epoch.label}) | Height ${displayHeight} | Weight ${displayWeight}`,
      `BMI: ${metrics.bmi.toFixed(1)} kg/m² (${metrics.activeZone.label})`,
      `BMI Prime: ${metrics.bmiPrime.toFixed(2)} | Ponderal Index: ${metrics.ponderalIndex.toFixed(1)} kg/m³`,
      `Healthy Weight Band: ${formatWeight(metrics.healthyMinKg)} – ${formatWeight(metrics.healthyMaxKg)}`,
      `Guidance: ${deltaMessage}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard restricted
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] text-[var(--text-primary)] dark:text-[var(--text-primary)] selection:bg-[var(--accent-brand-subtle)] selection:text-[var(--text-primary)] transition-colors">
      <SubpageHeader navItems={BMI_METER_NAV} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* Page Heading & Toolbar */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)] pb-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
              <Scale className="w-3.5 h-3.5" />
              <span>WHO Global &amp; Asian-Indian Biometric Standard</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--text-primary)] dark:text-white leading-[1.08]">
              Precision <span className="text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">BMI Meter</span>
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
              Dial in your height, weight, age, and unit standard to inspect
              your live Body Mass Index gauge, BMI Prime ratio, Ponderal Index,
              and exact healthy weight band across every WHO classification.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 w-full lg:w-auto shrink-0">
            {/* Global Unit Switcher */}
            <div
              role="group"
              aria-label="Measurement Unit Standard"
              className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-[2px] bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] w-full sm:w-auto"
            >
              <button
                type="button"
                onClick={() => handleUnitChange("metric")}
                aria-pressed={unitSystem === "metric"}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  unitSystem === "metric"
                    ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
                    : "text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]"
                }`}
              >
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Metric (SI)</span>
                <span className="hidden sm:inline">Metric (cm · kg)</span>
              </button>
              <button
                type="button"
                onClick={() => handleUnitChange("imperial")}
                aria-pressed={unitSystem === "imperial"}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  unitSystem === "imperial"
                    ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
                    : "text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]"
                }`}
              >
                <span className="sm:hidden">Imperial</span>
                <span className="hidden sm:inline">Imperial (ft/in · lb)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-semibold bg-white hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-surface)] dark:hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] dark:text-white border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-[var(--accent-brand)]" />
                  <span className="text-emerald-700 dark:text-[var(--accent-brand)]">Copied Summary</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                  <span>Copy Report</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Asymmetric Split Instrument Console */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT 5 COLS: Biometric Controls */}
          <div className="lg:col-span-5 min-w-0 rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-5 sm:p-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)]">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                  <h2 className="text-sm font-bold text-[var(--text-primary)] dark:text-white">
                    Calibrate Body Inputs
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Origin Country / Regional Clinical Standard */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="bmi-origin-country"
                    className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]"
                  >
                    Origin Country
                  </label>
                  <span className="text-[11px] font-mono text-[var(--accent-brand)] dark:text-[var(--accent-brand)] truncate">
                    {countrySpec.authority}
                  </span>
                </div>
                <select
                  id="bmi-origin-country"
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
                <p className="text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-snug">
                  {countrySpec.bmiStandardLabel}
                </p>
              </div>

              {/* Gender */}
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
                      onClick={() => setGender(item.id)}
                      aria-pressed={gender === item.id}
                      className={`py-2.5 px-4 rounded-[2px] text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                        gender === item.id
                          ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] border-[var(--accent-brand-border)] dark:bg-[#19231D] dark:text-[var(--accent-brand)] dark:border-[var(--accent-brand-border)]"
                          : "bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] border-[var(--border-hairline)] dark:border-[var(--border-hairline)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Age */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="bmi-age"
                    className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]"
                  >
                    Age (1–120 years)
                  </label>
                  <span className="text-xs font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                    {parsedAge} yrs · {metrics.epoch.label}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    id="bmi-age"
                    type="number"
                    min={1}
                    max={120}
                    value={ageInput}
                    onChange={(e) => setAgeInput(e.target.value)}
                    className="w-24 px-3 py-2 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-sm font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)]"
                  />
                  <input
                    type="range"
                    aria-label="Age slider"
                    min={1}
                    max={120}
                    value={parsedAge}
                    onChange={(e) => setAgeInput(e.target.value)}
                    className="min-w-0 flex-1 accent-[#854D0E] dark:accent-[#B44C3B] cursor-pointer"
                  />
                </div>
              </div>

              {/* Height */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={unitSystem === "metric" ? "bmi-h-cm" : "bmi-h-ft"}
                    className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]"
                  >
                    Height ({unitSystem === "metric" ? "cm" : "ft / in"})
                  </label>
                  <span className="text-xs font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                    {displayHeight}
                  </span>
                </div>
                {unitSystem === "metric" ? (
                  <div className="flex items-center gap-3">
                    <input
                      id="bmi-h-cm"
                      type="number"
                      min={50}
                      max={230}
                      value={heightCmInput}
                      onChange={(e) => setHeightCmInput(e.target.value)}
                      className="w-24 px-3 py-2 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-sm font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)]"
                    />
                    <input
                      type="range"
                      aria-label="Height slider in centimeters"
                      min={50}
                      max={230}
                      value={Math.round(parsedHeightCm)}
                      onChange={(e) => setHeightCmInput(e.target.value)}
                      className="min-w-0 flex-1 accent-[#854D0E] dark:accent-[#B44C3B] cursor-pointer"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="relative">
                      <input
                        id="bmi-h-ft"
                        type="number"
                        min={1}
                        max={7}
                        value={heightFtInput}
                        onChange={(e) => setHeightFtInput(e.target.value)}
                        aria-label="Height feet"
                        className="w-full pl-3 pr-9 py-2 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-sm font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)]"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] pointer-events-none">
                        ft
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        id="bmi-h-in"
                        type="number"
                        min={0}
                        max={11}
                        value={heightInInput}
                        onChange={(e) => setHeightInInput(e.target.value)}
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

              {/* Weight */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={unitSystem === "metric" ? "bmi-w-kg" : "bmi-w-lb"}
                    className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]"
                  >
                    Weight ({unitSystem === "metric" ? "kg" : "lb"})
                  </label>
                  <span className="text-xs font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
                    {displayWeight}
                  </span>
                </div>
                {unitSystem === "metric" ? (
                  <div className="flex items-center gap-3">
                    <input
                      id="bmi-w-kg"
                      type="number"
                      step="0.5"
                      min={7}
                      max={200}
                      value={weightKgInput}
                      onChange={(e) => setWeightKgInput(e.target.value)}
                      className="w-24 px-3 py-2 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-sm font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)]"
                    />
                    <input
                      type="range"
                      aria-label="Weight slider in kilograms"
                      min={7}
                      max={200}
                      value={Math.round(parsedWeightKg)}
                      onChange={(e) => setWeightKgInput(e.target.value)}
                      className="min-w-0 flex-1 accent-[#854D0E] dark:accent-[#B44C3B] cursor-pointer"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <input
                      id="bmi-w-lb"
                      type="number"
                      step="0.5"
                      min={15}
                      max={440}
                      value={weightLbInput}
                      onChange={(e) => setWeightLbInput(e.target.value)}
                      className="w-24 px-3 py-2 rounded-[2px] bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-sm font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums focus:outline-none focus:border-[var(--accent-brand-border)] dark:focus:border-[var(--accent-brand-border)]"
                    />
                    <input
                      type="range"
                      aria-label="Weight slider in pounds"
                      min={15}
                      max={440}
                      value={Math.round(kgToLb(parsedWeightKg))}
                      onChange={(e) => setWeightLbInput(e.target.value)}
                      className="min-w-0 flex-1 accent-[#854D0E] dark:accent-[#B44C3B] cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Quick Presets */}
            <div className="pt-4 border-t border-[var(--border-hairline)] dark:border-[var(--border-hairline)] space-y-2">
              <span className="block text-[11px] font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                Quick Calibration Presets
              </span>
              <div className="grid grid-cols-2 gap-2">
                {QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="px-3 py-2 rounded-[2px] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] dark:hover:bg-[#19231D] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] hover:border-[var(--accent-brand)] dark:hover:border-[var(--accent-brand)] text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)] transition-colors cursor-pointer text-left truncate"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT 7 COLS: Main Semicircular BMI Meter Stage */}
          <div className="lg:col-span-7 min-w-0 rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-5 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)]">
              <div>
                <p className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                  {countrySpec.name} · {countrySpec.authority}
                </p>
                <h2 className="text-lg font-bold text-[var(--text-primary)] dark:text-white mt-0.5">
                  {countrySpec.bmiStandardLabel}
                </h2>
              </div>
              <span className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
                Formula:{" "}
                {unitSystem === "imperial"
                  ? "703 × weight(lb) / height(in)²"
                  : "weight(kg) / height(m)²"}
              </span>
            </div>

            {/* Main Semicircular Gauge */}
            <div className="py-2">
              <BmiMeterGauge
                bmi={metrics.bmi}
                originCountry={originCountry}
                size="full"
              />
            </div>

            {/* Clinical Guidance Banner */}
            <div className="rounded-none bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-brand)] dark:text-[var(--accent-brand)] shrink-0" />
                <span className={`font-bold ${metrics.activeZone.textClass}`}>
                  {metrics.activeZone.label}
                </span>
                <span className="text-[#8B968E] dark:text-[var(--text-secondary)]">·</span>
                <span className="text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
                  {metrics.bmi.toFixed(1)} kg/m²
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed">
                {deltaMessage} {metrics.activeZone.clinicalNote}
              </p>
            </div>

            {/* Footer Action Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)] dark:border-[var(--border-hairline)]">
              <span className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                {parsedAge < 18
                  ? "Pediatric note: Ages under 18 use growth-adjusted healthy weight bounds."
                  : "Adult clinical reference: Pair BMI with waist circumference & body fat %."}
              </span>
              <Link
                href="/balanced-diet#nutrition-calculator"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-xs font-bold transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open 34-Nutrient Diet Plan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Full-Width 4-Column Precision Biometric Telemetry Strip */}
        <section
          aria-label="Secondary Biometric Indices"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-5 space-y-1.5">
            <span className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
              Healthy Weight Band
            </span>
            <p className="text-2xl font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
              {formatWeight(metrics.healthyMinKg)} –{" "}
              {formatWeight(metrics.healthyMaxKg)}
            </p>
            <p className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
              BMI {metrics.lowerHealthyBmi}–{metrics.upperHealthyBmi} kg/m² at{" "}
              {unitSystem === "imperial"
                ? formatHeightFeetInches(parsedHeightCm)
                : `${Math.round(parsedHeightCm)} cm`}
            </p>
          </div>

          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-5 space-y-1.5">
            <span className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
              BMI Prime Ratio
            </span>
            <p className="text-2xl font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">
              {metrics.bmiPrime.toFixed(2)}
              <span className="text-xs font-normal text-[var(--text-secondary)] dark:text-[var(--text-secondary)] ml-1.5">
                ratio
              </span>
            </p>
            <p className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
              {metrics.bmiPrime < 0.74
                ? "Below 0.74 (underweight zone)"
                : metrics.bmiPrime <= 1.0
                ? "0.74–1.00 optimal upper limit"
                : `${Math.round((metrics.bmiPrime - 1) * 100)}% above upper healthy limit`}
            </p>
          </div>

          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-5 space-y-1.5">
            <span className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
              Ponderal Index (Corpulence)
            </span>
            <p className="text-2xl font-mono font-bold text-[var(--accent-brand)] dark:text-[var(--accent-brand)] tabular-nums">
              {metrics.ponderalIndex.toFixed(1)}
              <span className="text-xs font-normal text-[var(--text-secondary)] dark:text-[var(--text-secondary)] ml-1.5">
                kg/m³
              </span>
            </p>
            <p className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
              Height-cubed index · Normal 11.0–14.0 kg/m³
            </p>
          </div>

          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-5 space-y-1.5">
            <span className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] block">
              Ideal Weight Reference
            </span>
            <p className="text-2xl font-mono font-bold text-sky-700 dark:text-sky-300 tabular-nums">
              {formatWeight(metrics.healthyMidKg)}
            </p>
            <p className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
              WHO midpoint · Devine Ref: {formatWeight(metrics.devineKg)}
            </p>
          </div>
        </section>

        {/* Live Height-Calibrated WHO Classification Matrix */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] dark:text-white tracking-tight">
                {countrySpec.name} ({countrySpec.authority}) BMI Zones for Your
                Height
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                Exact weight thresholds calculated for{" "}
                <span className="font-mono text-[var(--text-primary)] dark:text-white tabular-nums">
                  {displayHeight}
                </span>
                . {countrySpec.dietaryFocusNote}
              </p>
            </div>
          </div>

          <div className="rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--bg-subtle)] dark:bg-[#0F1411] border-b border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
                  <tr>
                    <th className="py-3.5 px-5 whitespace-nowrap">
                      Classification
                    </th>
                    <th className="py-3.5 px-5 whitespace-nowrap">
                      BMI Range (kg/m²)
                    </th>
                    <th className="py-3.5 px-5 whitespace-nowrap">
                      Weight Range at Your Height
                    </th>
                    <th className="py-3.5 px-5">Clinical Interpretation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4EAE4] dark:divide-[var(--border-hairline)] text-xs">
                  {zones.map((zone, idx) => {
                    const isCurrent = zone.id === metrics.activeZone.id;
                    const minWKg = zone.minBmi * metrics.heightM * metrics.heightM;
                    const maxWKg = zone.maxBmi * metrics.heightM * metrics.heightM;
                    const bmiRangeText =
                      idx === 0
                        ? `< ${zone.maxBmi.toFixed(1)}`
                        : idx === zones.length - 1
                        ? `≥ ${zone.minBmi.toFixed(1)}`
                        : `${zone.minBmi.toFixed(1)} – ${(zone.maxBmi - 0.1).toFixed(1)}`;
                    const weightRangeText =
                      idx === 0
                        ? `< ${formatWeight(maxWKg)}`
                        : idx === zones.length - 1
                        ? `≥ ${formatWeight(minWKg)}`
                        : `${formatWeight(minWKg)} – ${formatWeight(maxWKg)}`;

                    return (
                      <tr
                        key={zone.id}
                        className={
                          isCurrent
                            ? "bg-[var(--accent-brand-subtle)] dark:bg-[var(--accent-brand-subtle)]"
                            : "hover:bg-[var(--bg-canvas)] dark:hover:bg-[#161F1A]/60 transition-colors"
                        }
                      >
                        <td className="py-3.5 px-5 font-bold whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-[2px] shrink-0"
                              style={{ backgroundColor: zone.color }}
                              aria-hidden="true"
                            />
                            <span
                              className={
                                isCurrent
                                  ? "text-[var(--accent-brand)] dark:text-[var(--accent-brand)]"
                                  : "text-[var(--text-primary)] dark:text-white"
                              }
                            >
                              {zone.label}
                            </span>
                            {isCurrent && (
                              <span className="font-mono text-[10px] text-[var(--accent-brand)] dark:text-[var(--accent-brand)]">
                                (Current)
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-5 font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
                          {bmiRangeText}
                        </td>
                        <td className="py-3.5 px-5 font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums whitespace-nowrap">
                          {weightRangeText}
                        </td>
                        <td className="py-3.5 px-5 text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-relaxed min-w-[260px]">
                          {zone.clinicalNote}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function BmiMeterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] flex items-center justify-center font-mono text-xs">
          Loading Precision BMI Meter...
        </div>
      }
    >
      <BmiMeterContent />
    </Suspense>
  );
}

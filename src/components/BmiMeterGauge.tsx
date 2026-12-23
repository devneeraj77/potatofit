"use client";

import React, { useMemo } from "react";
import {
  getCountryBmiZone,
  getOriginCountryStandard,
  type OriginCountryId,
} from "@/lib/origin-country-standards";

export type BmiStandardId = "who_global" | "who_asian";

export interface BmiZoneSpec {
  id: "underweight" | "normal" | "overweight" | "obese_1" | "obese_2";
  label: string;
  shortLabel: string;
  minBmi: number;
  maxBmi: number;
  color: string;
  textClass: string;
  clinicalNote: string;
}

export const BMI_METER_MIN = 12;
export const BMI_METER_MAX = 42;

export const BMI_ZONES_BY_STANDARD: Record<BmiStandardId, BmiZoneSpec[]> = {
  who_global: [
    {
      id: "underweight",
      label: "Underweight",
      shortLabel: "Under",
      minBmi: 12,
      maxBmi: 18.5,
      color: "#38BDF8",
      textClass: "text-sky-700 dark:text-sky-300",
      clinicalNote: "Below 18.5 kg/m² — prioritize nutrient-dense calories and resistance strength.",
    },
    {
      id: "normal",
      label: "Healthy Weight",
      shortLabel: "Healthy",
      minBmi: 18.5,
      maxBmi: 25.0,
      color: "#3D6B4F",
      textClass: "text-emerald-700 dark:text-emerald-300",
      clinicalNote: "18.5–24.9 kg/m² — optimal cardiometabolic & longevity range (WHO Global).",
    },
    {
      id: "overweight",
      label: "Overweight",
      shortLabel: "Over",
      minBmi: 25.0,
      maxBmi: 30.0,
      color: "#B44C3B",
      textClass: "text-[var(--accent-brand)] dark:text-[var(--accent-brand)]",
      clinicalNote: "25.0–29.9 kg/m² — elevated body mass; combine high-protein deficit with daily steps.",
    },
    {
      id: "obese_1",
      label: "Obese Class I",
      shortLabel: "Obese I",
      minBmi: 30.0,
      maxBmi: 35.0,
      color: "#F59E0B",
      textClass: "text-amber-700 dark:text-amber-400",
      clinicalNote: "30.0–34.9 kg/m² — higher insulin & cardiovascular load; structured fat-loss plan advised.",
    },
    {
      id: "obese_2",
      label: "Obese Class II+",
      shortLabel: "Obese II+",
      minBmi: 35.0,
      maxBmi: 42.0,
      color: "#F43F5E",
      textClass: "text-rose-700 dark:text-rose-400",
      clinicalNote: "35.0+ kg/m² — high metabolic risk; pair medical guidance with sustainable nutrition.",
    },
  ],
  who_asian: [
    {
      id: "underweight",
      label: "Underweight",
      shortLabel: "Under",
      minBmi: 12,
      maxBmi: 18.5,
      color: "#38BDF8",
      textClass: "text-sky-700 dark:text-sky-300",
      clinicalNote: "Below 18.5 kg/m² — build lean tissue with whole protein and strength training.",
    },
    {
      id: "normal",
      label: "Healthy Weight",
      shortLabel: "Healthy",
      minBmi: 18.5,
      maxBmi: 23.0,
      color: "#3D6B4F",
      textClass: "text-emerald-700 dark:text-emerald-300",
      clinicalNote: "18.5–22.9 kg/m² — optimal Asian / Indian WHO metabolic cutoff range.",
    },
    {
      id: "overweight",
      label: "Overweight (At Risk)",
      shortLabel: "At Risk",
      minBmi: 23.0,
      maxBmi: 25.0,
      color: "#B44C3B",
      textClass: "text-[var(--accent-brand)] dark:text-[var(--accent-brand)]",
      clinicalNote: "23.0–24.9 kg/m² — early visceral-fat risk threshold for South Asian physiology.",
    },
    {
      id: "obese_1",
      label: "Obese Class I",
      shortLabel: "Obese I",
      minBmi: 25.0,
      maxBmi: 30.0,
      color: "#F59E0B",
      textClass: "text-amber-700 dark:text-amber-400",
      clinicalNote: "25.0–29.9 kg/m² — WHO Asian-Indian obesity band; focus on waist reduction & fiber.",
    },
    {
      id: "obese_2",
      label: "Obese Class II+",
      shortLabel: "Obese II+",
      minBmi: 30.0,
      maxBmi: 42.0,
      color: "#F43F5E",
      textClass: "text-rose-700 dark:text-rose-400",
      clinicalNote: "30.0+ kg/m² — elevated cardiometabolic load; guided nutrition & medical monitoring.",
    },
  ],
};

export function getBmiZoneForValue(
  bmi: number,
  standard: BmiStandardId = "who_global"
): BmiZoneSpec {
  const zones = BMI_ZONES_BY_STANDARD[standard];
  for (let i = 0; i < zones.length; i++) {
    const z = zones[i];
    if (i === zones.length - 1 || bmi < z.maxBmi) {
      return z;
    }
  }
  return zones[1];
}

function bmiToNormalized(bmi: number): number {
  return Math.max(
    0,
    Math.min(1, (bmi - BMI_METER_MIN) / (BMI_METER_MAX - BMI_METER_MIN))
  );
}

function polarPoint(
  cx: number,
  cy: number,
  radius: number,
  t: number
): { x: number; y: number } {
  const theta = Math.PI * (1 - t);
  return {
    x: cx + radius * Math.cos(theta),
    y: cy - radius * Math.sin(theta),
  };
}

function describeSemicircleArc(
  cx: number,
  cy: number,
  radius: number,
  startBmi: number,
  endBmi: number,
  gapBmi = 0.22
): string {
  const clampedStart = Math.max(BMI_METER_MIN, startBmi + gapBmi / 2);
  const clampedEnd = Math.min(BMI_METER_MAX, endBmi - gapBmi / 2);
  if (clampedEnd <= clampedStart) return "";
  const startPt = polarPoint(cx, cy, radius, bmiToNormalized(clampedStart));
  const endPt = polarPoint(cx, cy, radius, bmiToNormalized(clampedEnd));
  return `M ${startPt.x.toFixed(2)} ${startPt.y.toFixed(2)} A ${radius} ${radius} 0 0 1 ${endPt.x.toFixed(2)} ${endPt.y.toFixed(2)}`;
}

interface BmiMeterGaugeProps {
  bmi: number;
  standard?: BmiStandardId;
  originCountry?: OriginCountryId;
  size?: "compact" | "full";
  statusLabelOverride?: string;
}

export default function BmiMeterGauge({
  bmi,
  standard = "who_global",
  originCountry,
  size = "full",
  statusLabelOverride,
}: BmiMeterGaugeProps) {
  const countrySpec = useMemo(
    () => (originCountry ? getOriginCountryStandard(originCountry) : null),
    [originCountry]
  );

  const zones = countrySpec ? countrySpec.zones : BMI_ZONES_BY_STANDARD[standard];
  const activeZone = useMemo(
    () =>
      originCountry
        ? getCountryBmiZone(bmi, originCountry)
        : getBmiZoneForValue(bmi, standard),
    [bmi, standard, originCountry]
  );

  const normalized = bmiToNormalized(bmi);
  const needleAngleDeg = -90 + normalized * 180;

  // Geometry constants
  const cx = 180;
  const cy = 176;
  const arcRadius = 132;
  const strokeWidth = size === "compact" ? 18 : 22;

  // Scale tick values tailored to active origin country or WHO standard
  const majorTicks = countrySpec
    ? countrySpec.majorTicks
    : standard === "who_asian"
    ? [12, 18.5, 23, 25, 30, 36, 42]
    : [12, 18.5, 25, 30, 35, 42];

  const minorTicks = useMemo(() => {
    const arr: number[] = [];
    for (let v = 14; v <= 40; v += 2) {
      arr.push(v);
    }
    return arr;
  }, []);

  const upperHealthy = countrySpec
    ? countrySpec.healthyBmiMax
    : standard === "who_asian"
    ? 22.9
    : 24.9;
  const bmiPrime = Number((bmi / upperHealthy).toFixed(2));
  const displayLabel = statusLabelOverride ?? activeZone.label;

  return (
    <div className="w-full flex flex-col items-center">
      <div
        className={`relative w-full ${
          size === "compact" ? "max-w-[270px]" : "max-w-[440px]"
        }`}
      >
        <svg
          viewBox="0 0 360 224"
          role="img"
          aria-label={`BMI Meter reading ${bmi.toFixed(1)} kilograms per square meter, classified as ${displayLabel}`}
          className="w-full h-auto block overflow-hidden select-none"
        >
          {/* Subtle base dial track */}
          <path
            d={describeSemicircleArc(cx, cy, arcRadius, BMI_METER_MIN, BMI_METER_MAX, 0)}
            fill="none"
            stroke="var(--gauge-track)"
            strokeWidth={strokeWidth + 4}
            strokeLinecap="butt"
          />

          {/* Calibrated Zone Arcs */}
          {zones.map((zone) => {
            const isCurrent = zone.id === activeZone.id;
            return (
              <path
                key={zone.id}
                d={describeSemicircleArc(
                  cx,
                  cy,
                  arcRadius,
                  zone.minBmi,
                  zone.maxBmi,
                  0.32
                )}
                fill="none"
                stroke={zone.color}
                strokeWidth={isCurrent ? strokeWidth + 2 : strokeWidth - 2}
                strokeOpacity={isCurrent ? 1 : 0.48}
                strokeLinecap="butt"
                className="transition-all duration-300"
              />
            );
          })}

          {/* Inner Precision Hairline Arc */}
          <path
            d={describeSemicircleArc(cx, cy, arcRadius - 22, BMI_METER_MIN, BMI_METER_MAX, 0)}
            fill="none"
            stroke="var(--gauge-muted)"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="2 4"
          />

          {/* Minor Tick Marks */}
          {minorTicks.map((val) => {
            const t = bmiToNormalized(val);
            const inner = polarPoint(cx, cy, arcRadius - 17, t);
            const outer = polarPoint(cx, cy, arcRadius - 12, t);
            return (
              <line
                key={`minor-${val}`}
                x1={inner.x.toFixed(1)}
                y1={inner.y.toFixed(1)}
                x2={outer.x.toFixed(1)}
                y2={outer.y.toFixed(1)}
                stroke="var(--gauge-muted)"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
            );
          })}

          {/* Major Threshold Ticks & Numeric Scale Labels */}
          {majorTicks.map((val) => {
            const t = bmiToNormalized(val);
            const inner = polarPoint(cx, cy, arcRadius - 21, t);
            const outer = polarPoint(cx, cy, arcRadius - 11, t);
            const labelPt = polarPoint(cx, cy, arcRadius + (size === "compact" ? 21 : 23), t);
            return (
              <g key={`major-${val}`}>
                <line
                  x1={inner.x.toFixed(1)}
                  y1={inner.y.toFixed(1)}
                  x2={outer.x.toFixed(1)}
                  y2={outer.y.toFixed(1)}
                  stroke="var(--gauge-tick)"
                  strokeWidth="1.5"
                />
                <text
                  x={labelPt.x.toFixed(1)}
                  y={(labelPt.y + 3).toFixed(1)}
                  textAnchor="middle"
                  fill="var(--gauge-muted)"
                  fontSize={size === "compact" ? "10.5" : "10"}
                  fontFamily="var(--font-mono), monospace"
                  fontWeight="600"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Rotating Precision Needle (Compositor-only transform) */}
          <g
            style={{
              transform: `rotate(${needleAngleDeg.toFixed(2)}deg)`,
              transformOrigin: `${cx}px ${cy}px`,
              transition: "transform 320ms cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            {/* Needle body */}
            <polygon
              points={`${cx - 3.5},${cy} ${cx + 3.5},${cy} ${cx + 0.9},${cy - (arcRadius - 8)} ${cx - 0.9},${cy - (arcRadius - 8)}`}
              fill="var(--gauge-needle)"
            />
            {/* Colored tip matching active BMI zone */}
            <circle
              cx={cx}
              cy={cy - (arcRadius - 10)}
              r="3.2"
              fill={activeZone.color}
            />
            {/* Counterweight tail */}
            <line
              x1={cx}
              y1={cy}
              x2={cx}
              y2={cy + 14}
              stroke="var(--gauge-muted)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>

          {/* Center Pivot Hub */}
          <circle
            cx={cx}
            cy={cy}
            r="10"
            fill="var(--gauge-hub)"
            stroke={activeZone.color}
            strokeWidth="2.5"
          />
          <circle cx={cx} cy={cy} r="3.5" fill="var(--gauge-needle)" />

          {/* Digital Value Readout Beneath Hub */}
          <text
            x={cx}
            y={cy - 44}
            textAnchor="middle"
            fill="var(--gauge-muted)"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="1.6"
          >
            BMI INDEX
          </text>
          <text
            x={cx}
            y={cy - 18}
            textAnchor="middle"
            fill="var(--gauge-text)"
            fontSize={size === "compact" ? "26" : "30"}
            fontFamily="var(--font-mono), monospace"
            fontWeight="700"
          >
            {bmi.toFixed(1)}
          </text>
          <text
            x={cx}
            y={cy + 30}
            textAnchor="middle"
            fill="currentColor"
            className={activeZone.textClass}
            fontSize={size === "compact" ? "11.5" : "12.5"}
            fontFamily="var(--font-mono), monospace"
            fontWeight="700"
          >
            {displayLabel}
          </text>
        </svg>
      </div>

      {/* Zone Legend Strip (Full Size Only) */}
      {size === "full" && (
        <div className="w-full pt-3 mt-1 border-t border-[var(--border-hairline)] dark:border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[11px] font-mono">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {zones.map((z) => {
              const isCurrent = z.id === activeZone.id;
              return (
                <div
                  key={z.id}
                  className={`flex items-center gap-1.5 ${
                    isCurrent
                      ? "text-[var(--text-primary)] dark:text-white font-bold"
                      : "text-[var(--text-secondary)] dark:text-[var(--text-secondary)]"
                  }`}
                >
                  <span
                    className="inline-block w-2.5 h-2 rounded-[2px] shrink-0"
                    style={{ backgroundColor: z.color }}
                    aria-hidden="true"
                  />
                  <span>{z.shortLabel}</span>
                </div>
              );
            })}
          </div>
          <span className="text-[var(--text-secondary)] dark:text-[var(--text-secondary)] tabular-nums">
            BMI Prime:{" "}
            <strong className="text-[var(--text-primary)] dark:text-white">
              {bmiPrime.toFixed(2)}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}

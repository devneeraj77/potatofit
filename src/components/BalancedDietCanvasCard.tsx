"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Download, FileDown, Palette } from "lucide-react";
import type {
  BalancedDietAgePlan,
  DietPreference,
} from "@/lib/balanced-diet-data";

type CardThemeId = "obsidian" | "khadi";

interface CardPalette {
  id: CardThemeId;
  label: string;
  bg: string;
  surface: string;
  border: string;
  textPrimary: string;
  textMuted: string;
  maleAccent: string;
  femaleAccent: string;
  vegColor: string;
  proteinColor: string;
  grainColor: string;
  fatColor: string;
  grainA: string;
}

const PALETTES: Record<CardThemeId, CardPalette> = {
  obsidian: {
    id: "obsidian",
    label: "Obsidian Card",
    bg: "#1F1E1C",
    surface: "#FFFFFF",
    border: "rgba(117,119,97,0.34)",
    textPrimary: "#F4F7F0",
    textMuted: "#A2A797",
    maleAccent: "#B44C3B",
    femaleAccent: "#3D6B4F",
    vegColor: "#3D6B4F",
    proteinColor: "#B44C3B",
    grainColor: "#fbbf24",
    fatColor: "#60a5fa",
    grainA: "rgba(255,255,255,0.028)",
  },
  khadi: {
    id: "khadi",
    label: "Khadi Print",
    bg: "#F4EFE4",
    surface: "#FBF8F1",
    border: "rgba(92,86,68,0.28)",
    textPrimary: "#181B15",
    textMuted: "#5E6153",
    maleAccent: "#1F5E3B",
    femaleAccent: "#B45309",
    vegColor: "#15803D",
    proteinColor: "#1F5E3B",
    grainColor: "#B45309",
    fatColor: "#1D4ED8",
    grainA: "rgba(92,82,62,0.045)",
  },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function renderBalancedDietCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  plan: BalancedDietAgePlan,
  dietPref: DietPreference,
  palette: CardPalette
) {
  // Background + subtle woven texture
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = palette.grainA;
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 28) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 28) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Outer card frame
  drawRoundedRect(ctx, 20, 20, w - 40, h - 40, 22);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Header
  ctx.fillStyle = palette.maleAccent;
  ctx.font = "bold 12px monospace";
  ctx.fillText(
    `UCHITATVAM BALANCED DIET PLATE · ${plan.sanskrit.toUpperCase()} (${plan.ageRange.toUpperCase()}) · ${
      dietPref === "veg" ? "VEGETARIAN SATTVIC" : "EGGETARIAN / NON-VEG"
    }`,
    48,
    58
  );

  ctx.fillStyle = palette.textPrimary;
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(
    `${plan.sanskrit} · ${plan.english} — Male & Female Daily Blueprint`,
    48,
    94
  );

  ctx.fillStyle = palette.textMuted;
  ctx.font = "13px sans-serif";
  ctx.fillText(plan.summary.slice(0, 118) + (plan.summary.length > 118 ? "…" : ""), 48, 120);

  // Divider line
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(48, 138);
  ctx.lineTo(w - 48, 138);
  ctx.stroke();

  // LEFT SECTION: Visual Balanced Plate Donut (Thali Ratio)
  const cx = 200;
  const cy = 290;
  const outerR = 112;
  const innerR = 54;

  const slices = [
    {
      label: "Vegetables & Fruit",
      pct: plan.plateRatio.vegetablesFruitsPct,
      color: palette.vegColor,
    },
    {
      label: "Clean Protein",
      pct: plan.plateRatio.proteinPct,
      color: palette.proteinColor,
    },
    {
      label: "Whole Grains",
      pct: plan.plateRatio.wholeGrainsPct,
      color: palette.grainColor,
    },
    {
      label: "Healthy Fats",
      pct: plan.plateRatio.healthyFatsPct,
      color: palette.fatColor,
    },
  ];

  let startAngle = -Math.PI / 2;
  slices.forEach((slice) => {
    const sweep = (slice.pct / 100) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outerR, startAngle, startAngle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    ctx.strokeStyle = palette.surface;
    ctx.lineWidth = 3;
    ctx.stroke();
    startAngle += sweep;
  });

  // Inner circle cutout
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fillStyle = palette.surface;
  ctx.fill();

  ctx.fillStyle = palette.textPrimary;
  ctx.font = "bold 15px monospace";
  ctx.textAlign = "center";
  ctx.fillText(plan.ageRange, cx, cy - 4);
  ctx.fillStyle = palette.textMuted;
  ctx.font = "11px monospace";
  ctx.fillText("THALI RATIO", cx, cy + 16);
  ctx.textAlign = "left";

  // Plate legend below donut
  const ly = 432;
  slices.forEach((slice, idx) => {
    const lx = idx % 2 === 0 ? 52 : 210;
    const rowY = ly + Math.floor(idx / 2) * 26;
    ctx.fillStyle = slice.color;
    ctx.fillRect(lx, rowY - 10, 10, 10);
    ctx.fillStyle = palette.textPrimary;
    ctx.font = "bold 12px monospace";
    ctx.fillText(`${slice.pct}%`, lx + 16, rowY - 1);
    ctx.fillStyle = palette.textMuted;
    ctx.font = "11px sans-serif";
    ctx.fillText(slice.label, lx + 48, rowY - 1);
  });

  // RIGHT SECTION: Male vs Female Side-by-Side Comparison Panels
  const boxTop = 160;
  const boxW = 330;
  const boxH = 186;
  const maleX = 390;
  const femaleX = 742;

  const drawSexBox = (
    x: number,
    title: string,
    accent: string,
    data: BalancedDietAgePlan["male"]
  ) => {
    drawRoundedRect(ctx, x, boxTop, boxW, boxH, 16);
    ctx.fillStyle = palette.bg;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = "bold 13px monospace";
    ctx.fillText(title, x + 18, boxTop + 28);

    ctx.fillStyle = palette.textPrimary;
    ctx.font = "bold 26px monospace";
    ctx.fillText(`${data.dailyKcal.toLocaleString()} kcal`, x + 18, boxTop + 62);

    ctx.fillStyle = palette.textMuted;
    ctx.font = "12px monospace";
    ctx.fillText(
      `Protein ${data.proteinG}g · Carbs ${data.carbsG}g · Fat ${data.fatsG}g`,
      x + 18,
      boxTop + 88
    );
    ctx.fillText(
      `Fiber ${data.fiberG}g · Water ${data.waterL}L`,
      x + 18,
      boxTop + 110
    );
    ctx.fillText(
      `Calcium ${data.calciumMg} mg · Iron ${data.ironMg} mg`,
      x + 18,
      boxTop + 132
    );

    ctx.fillStyle = accent;
    ctx.font = "11px monospace";
    ctx.fillText(data.keyMicronutrients, x + 18, boxTop + 162);
  };

  drawSexBox(maleX, "MALE IDEAL DAILY TARGET", palette.maleAccent, plan.male);
  drawSexBox(
    femaleX,
    "FEMALE IDEAL DAILY TARGET",
    palette.femaleAccent,
    plan.female
  );

  // BOTTOM RIGHT: 6-Meal Daily Schedule Summary Strip
  const mealBoxY = 364;
  const mealBoxW = 682;
  const mealBoxH = 126;

  drawRoundedRect(ctx, maleX, mealBoxY, mealBoxW, mealBoxH, 16);
  ctx.fillStyle = palette.bg;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = palette.textMuted;
  ctx.font = "bold 11px monospace";
  ctx.fillText(
    "DAILY 6-MEAL CADENCE (MALE / FEMALE KCAL PER MEAL)",
    maleX + 18,
    mealBoxY + 24
  );

  plan.meals.forEach((meal, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const mx = maleX + 18 + col * 334;
    const my = mealBoxY + 48 + row * 28;

    ctx.fillStyle = palette.maleAccent;
    ctx.font = "bold 11px monospace";
    ctx.fillText(meal.timing, mx, my);

    ctx.fillStyle = palette.textPrimary;
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(meal.slotName, mx + 44, my);

    ctx.fillStyle = palette.textMuted;
    ctx.font = "11px monospace";
    ctx.fillText(
      `M ${meal.maleKcal} / F ${meal.femaleKcal} kcal`,
      mx + 168,
      my
    );
  });

  // Footer stamp
  ctx.fillStyle = palette.textMuted;
  ctx.font = "11px monospace";
  ctx.fillText(
    "Uchitatvam Universal Balanced Diet Atlas · Male & Female Reference (Ages 1 to 120 Years)",
    48,
    h - 36
  );
}

interface BalancedDietCanvasCardProps {
  plan: BalancedDietAgePlan;
  dietPreference: DietPreference;
  onDownloadPdf?: () => void;
  pdfExported?: boolean;
}

export default function BalancedDietCanvasCard({
  plan,
  dietPreference,
  onDownloadPdf,
  pdfExported = false,
}: BalancedDietCanvasCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [theme, setTheme] = useState<CardThemeId>("obsidian");
  const [downloaded, setDownloaded] = useState(false);

  const palette = PALETTES[theme];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 2, 2);
    const w = 1120;
    const h = 540;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    renderBalancedDietCanvas(ctx, w, h, plan, dietPreference, palette);
    ctx.restore();
  }, [plan, dietPreference, palette]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `uchitatvam-balanced-diet-${plan.epochId}-${dietPreference}-${theme}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <div className="min-w-0 rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 sm:p-6 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <p className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
            Static Printable Reference Card · {plan.sanskrit} ({plan.ageRange})
          </p>
          <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] dark:text-white">
            Balanced Thali Plate &amp; Male/Female Macro Canvas
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-[2px] bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)]">
            <Palette className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)] ml-1.5 mr-0.5 shrink-0" />
            {(["obsidian", "khadi"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  theme === t
                    ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
                    : "text-[var(--text-secondary)] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]"
                }`}
              >
                {PALETTES[t].label}
              </button>
            ))}
          </div>

          {onDownloadPdf && (
            <button
              type="button"
              onClick={onDownloadPdf}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-[2px] text-xs font-bold bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {pdfExported ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Downloaded PDF</span>
                </>
              ) : (
                <>
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Download Full PDF</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-[2px] text-xs font-semibold bg-white hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] dark:hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] dark:text-white border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {downloaded ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-[var(--accent-brand)]" />
                <span className="text-emerald-700 dark:text-[var(--accent-brand)]">Saved PNG</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                <span>Download Plate (PNG)</span>
              </>
            )}
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full h-auto rounded-none block border border-[var(--border-hairline)] dark:border-[var(--border-hairline)]"
        aria-label={`Balanced diet plate and male versus female macro card for ${plan.sanskrit} ages ${plan.ageRange}`}
      />
    </div>
  );
}

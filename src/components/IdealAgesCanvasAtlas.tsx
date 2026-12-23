"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download, Palette, Check, Image as ImageIcon } from "lucide-react";
import {
  LIFE_EPOCHS,
  UNIVERSAL_AGE_SERIES,
  type UniversalAgePoint,
} from "@/lib/ideal-ages-data";

export type AtlasThemeId = "obsidian" | "khadi" | "sage";

interface AtlasPalette {
  id: AtlasThemeId;
  label: string;
  bg: string;
  surface: string;
  border: string;
  grid: string;
  textPrimary: string;
  textMuted: string;
  maleLine: string;
  maleFill: string;
  femaleLine: string;
  femaleFill: string;
  pranaLine: string;
  sleepLine: string;
  proteinLine: string;
  rhrLine: string;
  vitalityLine: string;
  grainA: string;
  grainB: string;
}

const ATLAS_PALETTES: Record<AtlasThemeId, AtlasPalette> = {
  obsidian: {
    id: "obsidian",
    label: "Obsidian Atlas",
    bg: "#1F1E1C",
    surface: "#FFFFFF",
    border: "rgba(117,119,97,0.34)",
    grid: "rgba(117,119,97,0.18)",
    textPrimary: "#F4F7F0",
    textMuted: "#A2A797",
    maleLine: "#B44C3B",
    maleFill: "rgba(247,254,114,0.15)",
    femaleLine: "#3D6B4F",
    femaleFill: "rgba(52,211,153,0.15)",
    pranaLine: "#B44C3B",
    sleepLine: "#60a5fa",
    proteinLine: "#fbbf24",
    rhrLine: "#fb7185",
    vitalityLine: "#3D6B4F",
    grainA: "rgba(255,255,255,0.03)",
    grainB: "rgba(247,254,114,0.025)",
  },
  khadi: {
    id: "khadi",
    label: "Khadi Print",
    bg: "#F4EFE4",
    surface: "#FBF8F1",
    border: "rgba(92,86,68,0.28)",
    grid: "rgba(92,86,68,0.14)",
    textPrimary: "#181B15",
    textMuted: "#5E6153",
    maleLine: "#1F5E3B",
    maleFill: "rgba(31,94,59,0.14)",
    femaleLine: "#B45309",
    femaleFill: "rgba(180,83,9,0.13)",
    pranaLine: "#1F5E3B",
    sleepLine: "#1D4ED8",
    proteinLine: "#B45309",
    rhrLine: "#BE123C",
    vitalityLine: "#0F766E",
    grainA: "rgba(92,82,62,0.05)",
    grainB: "rgba(145,130,98,0.05)",
  },
  sage: {
    id: "sage",
    label: "Vedic Sage",
    bg: "#0F1914",
    surface: "#15231C",
    border: "rgba(134,185,150,0.3)",
    grid: "rgba(134,185,150,0.16)",
    textPrimary: "#EFF7F1",
    textMuted: "#9AB3A2",
    maleLine: "#B44C3B",
    maleFill: "rgba(244,231,110,0.15)",
    femaleLine: "#86efac",
    femaleFill: "rgba(134,239,172,0.15)",
    pranaLine: "#B44C3B",
    sleepLine: "#7dd3fc",
    proteinLine: "#fdba74",
    rhrLine: "#fda4af",
    vitalityLine: "#86efac",
    grainA: "rgba(200,240,210,0.03)",
    grainB: "rgba(120,175,140,0.035)",
  },
};

function paintProceduralTexture(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  palette: AtlasPalette
) {
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, w, h);

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  if (palette.id === "khadi") {
    ctx.strokeStyle = palette.grainA;
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }

  for (let i = 0; i < Math.min(6000, Math.round((w * h) / 220)); i++) {
    ctx.fillStyle = i % 2 === 0 ? palette.grainA : palette.grainB;
    ctx.fillRect(rand() * w, rand() * h, 1.5, 1.5);
  }
}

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

function drawWeightLifespanChart(
  ctx: CanvasRenderingContext2D,
  offsetX: number,
  offsetY: number,
  w: number,
  h: number,
  palette: AtlasPalette,
  series: UniversalAgePoint[]
) {
  ctx.save();
  ctx.translate(offsetX, offsetY);

  // Panel Frame
  drawRoundedRect(ctx, 0, 0, w, h, 20);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Title & Legend
  ctx.fillStyle = palette.textMuted;
  ctx.font = "bold 11px monospace";
  ctx.fillText("CHART 01 · UNIVERSAL HUMAN WEIGHT ENVELOPE (AGES 1 TO 120)", 28, 32);

  ctx.fillStyle = palette.textPrimary;
  ctx.font = "bold 22px Georgia, serif";
  ctx.fillText("Ideal Weight by Age (kg) — Full 120-Year Human Lifespan", 28, 60);

  // Legend right
  const legY = 48;
  ctx.fillStyle = palette.maleLine;
  ctx.fillRect(w - 335, legY - 8, 16, 4);
  ctx.fillStyle = palette.textPrimary;
  ctx.font = "12px monospace";
  ctx.fillText("Male Ideal Band (kg)", w - 312, legY - 2);

  ctx.fillStyle = palette.femaleLine;
  ctx.fillRect(w - 165, legY - 8, 16, 4);
  ctx.fillStyle = palette.textPrimary;
  ctx.fillText("Female Ideal Band", w - 142, legY - 2);

  // Plot area
  const padL = 62;
  const padR = 32;
  const padT = 92;
  const padB = 64;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxKg = 90;
  const ageToX = (age: number) => padL + ((age - 1) / 119) * plotW;
  const kgToY = (kg: number) => padT + plotH - (kg / maxKg) * plotH;

  // Life epoch vertical backdrop bands
  LIFE_EPOCHS.forEach((ep, idx) => {
    const x0 = ageToX(ep.startAge);
    const x1 = ageToX(ep.endAge);
    if (idx % 2 === 0) {
      ctx.fillStyle = palette.id === "khadi" ? "rgba(92,86,68,0.04)" : "rgba(255,255,255,0.022)";
      ctx.fillRect(x0, padT, x1 - x0, plotH);
    }
    ctx.fillStyle = palette.textMuted;
    ctx.font = "bold 10px monospace";
    const midX = (x0 + x1) / 2;
    ctx.textAlign = "center";
    if (x1 - x0 > 46) {
      ctx.fillText(ep.sanskrit, midX, padT + 15);
    }
  });
  ctx.textAlign = "left";

  // Horizontal Gridlines (0 to 90 kg)
  for (let kg = 0; kg <= maxKg; kg += 15) {
    const y = kgToY(kg);
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();

    ctx.fillStyle = palette.textMuted;
    ctx.font = "11px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${kg} kg`, padL - 10, y + 4);
  }

  // Vertical Age Ticks (1, 10, 20, ..., 120)
  const ageTicks = [1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120];
  ctx.textAlign = "center";
  ageTicks.forEach((a) => {
    const x = ageToX(a);
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, padT);
    ctx.lineTo(x, padT + plotH);
    ctx.stroke();

    ctx.fillStyle = palette.textMuted;
    ctx.font = "11px monospace";
    ctx.fillText(`${a}`, x, padT + plotH + 20);
  });

  ctx.fillStyle = palette.textMuted;
  ctx.font = "bold 11px monospace";
  ctx.fillText("AGE IN YEARS (1 TO 120)", padL + plotW / 2, padT + plotH + 44);
  ctx.textAlign = "left";

  // Shaded Male Envelope
  ctx.beginPath();
  series.forEach((pt, idx) => {
    const x = ageToX(pt.age);
    const y = kgToY(pt.maleIdealMaxKg);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  for (let i = series.length - 1; i >= 0; i--) {
    const pt = series[i];
    ctx.lineTo(ageToX(pt.age), kgToY(pt.maleIdealMinKg));
  }
  ctx.closePath();
  ctx.fillStyle = palette.maleFill;
  ctx.fill();

  // Shaded Female Envelope
  ctx.beginPath();
  series.forEach((pt, idx) => {
    const x = ageToX(pt.age);
    const y = kgToY(pt.femaleIdealMaxKg);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  for (let i = series.length - 1; i >= 0; i--) {
    const pt = series[i];
    ctx.lineTo(ageToX(pt.age), kgToY(pt.femaleIdealMinKg));
  }
  ctx.closePath();
  ctx.fillStyle = palette.femaleFill;
  ctx.fill();

  // Male Median Line
  ctx.beginPath();
  series.forEach((pt, idx) => {
    const x = ageToX(pt.age);
    const y = kgToY(pt.maleIdealMidKg);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = palette.maleLine;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Female Median Line
  ctx.beginPath();
  series.forEach((pt, idx) => {
    const x = ageToX(pt.age);
    const y = kgToY(pt.femaleIdealMidKg);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = palette.femaleLine;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Milestone Anchor Annotations on Male & Female Curves
  const calloutAges = [1, 12, 25, 50, 80, 100, 120];
  calloutAges.forEach((a) => {
    const pt = series[a - 1];
    const x = ageToX(a);
    const yM = kgToY(pt.maleIdealMidKg);
    const yF = kgToY(pt.femaleIdealMidKg);

    ctx.fillStyle = palette.maleLine;
    ctx.beginPath();
    ctx.arc(x, yM, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "bold 10px monospace";
    ctx.textAlign = a === 1 ? "left" : a === 120 ? "right" : "center";
    ctx.fillText(`${pt.maleIdealMidKg}kg`, x, yM - 10);

    ctx.fillStyle = palette.femaleLine;
    ctx.beginPath();
    ctx.arc(x, yF, 4, 0, Math.PI * 2);
    ctx.fill();
    if (a >= 25) {
      ctx.fillText(`${pt.femaleIdealMidKg}kg`, x, yF + 16);
    }
  });

  ctx.restore();
}

function drawPranaSleepChart(
  ctx: CanvasRenderingContext2D,
  offsetX: number,
  offsetY: number,
  w: number,
  h: number,
  palette: AtlasPalette,
  series: UniversalAgePoint[]
) {
  ctx.save();
  ctx.translate(offsetX, offsetY);

  drawRoundedRect(ctx, 0, 0, w, h, 20);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = palette.textMuted;
  ctx.font = "bold 11px monospace";
  ctx.fillText("CHART 02 · UNIVERSAL PRANA ENERGY & NIDRA SLEEP (AGES 1–120)", 28, 32);

  ctx.fillStyle = palette.textPrimary;
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText("Daily Calorie Requirement (kcal) vs. Ideal Sleep (hrs)", 28, 58);

  // Legend
  ctx.fillStyle = palette.pranaLine;
  ctx.fillRect(w - 305, 42, 14, 4);
  ctx.fillStyle = palette.textPrimary;
  ctx.font = "11px monospace";
  ctx.fillText("Prana (kcal)", w - 285, 48);

  ctx.fillStyle = palette.sleepLine;
  ctx.fillRect(w - 175, 42, 14, 4);
  ctx.fillStyle = palette.textPrimary;
  ctx.fillText("Sleep (hrs)", w - 155, 48);

  const padL = 62;
  const padR = 58;
  const padT = 84;
  const padB = 54;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const ageToX = (age: number) => padL + ((age - 1) / 119) * plotW;
  const kcalToY = (kcal: number) => padT + plotH - ((kcal - 600) / 2200) * plotH;
  const sleepToY = (hrs: number) => padT + plotH - ((hrs - 5) / 10) * plotH;

  // Gridlines
  for (let k = 800; k <= 2800; k += 500) {
    const y = kcalToY(k);
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();

    ctx.fillStyle = palette.textMuted;
    ctx.font = "10px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${k}`, padL - 8, y + 4);
  }

  // Right axis labels (Sleep hrs)
  ctx.textAlign = "left";
  [6, 8, 10, 12, 14].forEach((hrs) => {
    const y = sleepToY(hrs);
    ctx.fillStyle = palette.sleepLine;
    ctx.font = "10px monospace";
    ctx.fillText(`${hrs}h`, padL + plotW + 8, y + 4);
  });

  // Age ticks
  ctx.textAlign = "center";
  [1, 20, 40, 60, 80, 100, 120].forEach((a) => {
    const x = ageToX(a);
    ctx.fillStyle = palette.textMuted;
    ctx.font = "10px monospace";
    ctx.fillText(`${a}y`, x, padT + plotH + 20);
  });
  ctx.textAlign = "left";

  // Prana curve
  ctx.beginPath();
  series.forEach((pt, idx) => {
    const x = ageToX(pt.age);
    const y = kcalToY(pt.dailyPranaKcal);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = palette.pranaLine;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Sleep curve (dashed)
  ctx.save();
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  series.forEach((pt, idx) => {
    const x = ageToX(pt.age);
    const y = sleepToY(pt.sleepHours);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = palette.sleepLine;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();

  // Highlight Peak Prana (Age 22) & Infant Sleep (Age 1)
  const p22 = series[21];
  ctx.fillStyle = palette.pranaLine;
  ctx.beginPath();
  ctx.arc(ageToX(22), kcalToY(p22.dailyPranaKcal), 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "bold 10px monospace";
  ctx.fillText(`Peak ${p22.dailyPranaKcal} kcal`, ageToX(22) + 8, kcalToY(p22.dailyPranaKcal) - 4);

  const p100 = series[99];
  ctx.beginPath();
  ctx.arc(ageToX(100), kcalToY(p100.dailyPranaKcal), 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText(`${p100.dailyPranaKcal} kcal`, ageToX(100) - 24, kcalToY(p100.dailyPranaKcal) - 10);

  ctx.restore();
}

function drawLongevityReserveChart(
  ctx: CanvasRenderingContext2D,
  offsetX: number,
  offsetY: number,
  w: number,
  h: number,
  palette: AtlasPalette,
  series: UniversalAgePoint[]
) {
  ctx.save();
  ctx.translate(offsetX, offsetY);

  drawRoundedRect(ctx, 0, 0, w, h, 20);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = palette.textMuted;
  ctx.font = "bold 11px monospace";
  ctx.fillText("CHART 03 · AUTONOMIC HEART RATE & SVASTHA VITALITY (AGES 1–120)", 28, 32);

  ctx.fillStyle = palette.textPrimary;
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText("Resting Heart Rate (bpm) & Functional Vitality Reserve (%)", 28, 58);

  // Legend
  ctx.fillStyle = palette.rhrLine;
  ctx.fillRect(w - 310, 42, 14, 4);
  ctx.fillStyle = palette.textPrimary;
  ctx.font = "11px monospace";
  ctx.fillText("Resting HR (bpm)", w - 290, 48);

  ctx.fillStyle = palette.vitalityLine;
  ctx.fillRect(w - 160, 42, 14, 4);
  ctx.fillStyle = palette.textPrimary;
  ctx.fillText("Vitality %", w - 140, 48);

  const padL = 56;
  const padR = 52;
  const padT = 84;
  const padB = 54;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const ageToX = (age: number) => padL + ((age - 1) / 119) * plotW;
  const valToY = (v: number) => padT + plotH - ((v - 30) / 100) * plotH;

  for (let v = 40; v <= 120; v += 20) {
    const y = valToY(v);
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();

    ctx.fillStyle = palette.textMuted;
    ctx.font = "10px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${v}`, padL - 8, y + 4);
  }

  ctx.textAlign = "center";
  [1, 20, 40, 60, 80, 100, 120].forEach((a) => {
    const x = ageToX(a);
    ctx.fillStyle = palette.textMuted;
    ctx.font = "10px monospace";
    ctx.fillText(`${a}y`, x, padT + plotH + 20);
  });
  ctx.textAlign = "left";

  // Vitality Reserve Area Fill
  ctx.beginPath();
  series.forEach((pt, idx) => {
    const x = ageToX(pt.age);
    const y = valToY(pt.vitalityReservePct);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineTo(ageToX(120), padT + plotH);
  ctx.lineTo(ageToX(1), padT + plotH);
  ctx.closePath();
  ctx.fillStyle = palette.femaleFill;
  ctx.fill();

  // Vitality Reserve Line
  ctx.beginPath();
  series.forEach((pt, idx) => {
    const x = ageToX(pt.age);
    const y = valToY(pt.vitalityReservePct);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = palette.vitalityLine;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Resting HR Line
  ctx.beginPath();
  series.forEach((pt, idx) => {
    const x = ageToX(pt.age);
    const y = valToY(pt.restingHrBpm);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = palette.rhrLine;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Callout labels
  ctx.fillStyle = palette.rhrLine;
  ctx.font = "bold 10px monospace";
  ctx.fillText("116 bpm (Age 1)", ageToX(1) + 6, valToY(116) - 6);
  ctx.fillText("62 bpm (Prime)", ageToX(24) - 18, valToY(62) + 16);

  ctx.fillStyle = palette.vitalityLine;
  ctx.fillText("100% Peak Reserve", ageToX(24) + 8, valToY(100) + 14);
  ctx.fillText("Shatayu Floor (120y)", ageToX(120) - 118, valToY(38) - 8);

  ctx.restore();
}

export default function IdealAgesCanvasAtlas() {
  const [theme, setTheme] = useState<AtlasThemeId>("obsidian");
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const weightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pranaCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const longevityCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const palette = ATLAS_PALETTES[theme];

  useEffect(() => {
    const dpr = Math.min(window.devicePixelRatio || 2, 2);

    const renderSingle = (
      canvas: HTMLCanvasElement | null,
      w: number,
      h: number,
      drawFn: (ctx: CanvasRenderingContext2D) => void
    ) => {
      if (!canvas) return;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);
      paintProceduralTexture(ctx, w, h, palette);
      drawFn(ctx);
      ctx.restore();
    };

    renderSingle(weightCanvasRef.current, 1140, 480, (ctx) =>
      drawWeightLifespanChart(ctx, 18, 18, 1104, 444, palette, UNIVERSAL_AGE_SERIES)
    );
    renderSingle(pranaCanvasRef.current, 740, 390, (ctx) =>
      drawPranaSleepChart(ctx, 14, 14, 712, 362, palette, UNIVERSAL_AGE_SERIES)
    );
    renderSingle(longevityCanvasRef.current, 740, 390, (ctx) =>
      drawLongevityReserveChart(ctx, 14, 14, 712, 362, palette, UNIVERSAL_AGE_SERIES)
    );
  }, [palette]);

  const markDownloaded = (id: string) => {
    setDownloadedId(id);
    setTimeout(() => setDownloadedId(null), 2200);
  };

  const downloadCanvasPng = (
    canvas: HTMLCanvasElement | null,
    filename: string,
    id: string
  ) => {
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    link.click();
    markDownloaded(id);
  };

  // Generates a single high-resolution combined static archival wall poster (Ages 1 to 120)
  const handleDownloadFullPoster = () => {
    const posterW = 1400;
    const posterH = 1520;
    const offscreen = document.createElement("canvas");
    offscreen.width = posterW * 2;
    offscreen.height = posterH * 2;
    const ctx = offscreen.getContext("2d");
    if (!ctx) return;

    ctx.scale(2, 2);
    paintProceduralTexture(ctx, posterW, posterH, palette);

    // Poster Header
    ctx.fillStyle = palette.maleLine;
    ctx.font = "bold 13px monospace";
    ctx.fillText(
      "UCHITATVAM UNIVERSAL HUMAN REFERENCE ATLAS · AGES 1 TO 120 YEARS",
      44,
      54
    );

    ctx.fillStyle = palette.textPrimary;
    ctx.font = "bold 36px Georgia, serif";
    ctx.fillText("Universal Ideals by Age (1 – 120 Lifespan Poster)", 44, 98);

    ctx.fillStyle = palette.textMuted;
    ctx.font = "14px sans-serif";
    ctx.fillText(
      "Static universal reference curves for Ideal Body Weight (kg), Daily Prana Calories, Nidra Sleep, Resting Heart Rate & Longevity Reserve.",
      44,
      126
    );

    // Draw all 3 charts onto the combined static poster
    drawWeightLifespanChart(ctx, 44, 152, posterW - 88, 500, palette, UNIVERSAL_AGE_SERIES);
    drawPranaSleepChart(ctx, 44, 676, posterW - 88, 385, palette, UNIVERSAL_AGE_SERIES);
    drawLongevityReserveChart(ctx, 44, 1085, posterW - 88, 385, palette, UNIVERSAL_AGE_SERIES);

    // Footer imprint
    ctx.fillStyle = palette.textMuted;
    ctx.font = "11px monospace";
    ctx.fillText(
      "Generated by Uchitatvam · Universal Population Reference (Ages 1–120) · Not Personal Medical Diagnosis",
      44,
      posterH - 18
    );

    const link = document.createElement("a");
    link.download = `uchitatvam-universal-ideals-age-1-to-120-${theme}.png`;
    link.href = offscreen.toDataURL("image/png");
    link.click();
    markDownloaded("full-poster");
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Atlas Theme & Full Poster Download Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)] mr-1 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
            <span>Canvas Print Texture:</span>
          </span>
          {(Object.keys(ATLAS_PALETTES) as AtlasThemeId[]).map((tid) => (
            <button
              key={tid}
              type="button"
              onClick={() => setTheme(tid)}
              className={`px-3 py-1.5 rounded-[2px] text-xs font-bold transition-colors cursor-pointer border whitespace-nowrap shrink-0 ${
                theme === tid
                  ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] border-[var(--accent-brand-border)] dark:border-[var(--accent-brand-border)]"
                  : "bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] border-[var(--border-hairline)] dark:border-[var(--border-hairline)] hover:border-[var(--accent-brand)] dark:hover:border-[var(--accent-brand)]"
              }`}
            >
              {ATLAS_PALETTES[tid].label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleDownloadFullPoster}
          className="inline-flex w-full md:w-auto items-center justify-center gap-2 px-4 py-2.5 rounded-[2px] text-xs font-bold bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] transition-colors cursor-pointer text-center shrink-0"
        >
          {downloadedId === "full-poster" ? (
            <>
              <Check className="w-4 h-4 shrink-0" />
              <span>Full 1–120 Poster Downloaded</span>
            </>
          ) : (
            <>
              <ImageIcon className="w-4 h-4 shrink-0" />
              <span>Download Full 1–120 Static Poster (PNG)</span>
            </>
          )}
        </button>
      </div>

      {/* Primary Master Chart: Ideal Weight (kg) Ages 1 to 120 */}
      <div className="min-w-0 rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
            Static Canvas Chart 01 · Universal Ideal Weight Range (1 to 120 Years)
          </div>
          <button
            type="button"
            onClick={() =>
              downloadCanvasPng(
                weightCanvasRef.current,
                `universal-ideal-weight-age-1-120-${theme}.png`,
                "weight"
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-semibold bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] dark:hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] dark:text-white border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {downloadedId === "weight" ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400">Saved PNG</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                <span>Download Weight Chart PNG</span>
              </>
            )}
          </button>
        </div>

        <canvas
          ref={weightCanvasRef}
          className="w-full h-auto rounded-none block border border-[var(--border-hairline)] dark:border-[var(--border-hairline)]"
          aria-label="Universal Ideal Weight in kg from Age 1 to 120 Canvas Chart"
        />
      </div>

      {/* Two Secondary Universal Canvas Charts Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 2: Daily Prana Energy & Sleep */}
        <div className="min-w-0 rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
              Static Canvas Chart 02 · Prana (kcal) &amp; Nidra Sleep
            </span>
            <button
              type="button"
              onClick={() =>
                downloadCanvasPng(
                  pranaCanvasRef.current,
                  `universal-prana-sleep-age-1-120-${theme}.png`,
                  "prana"
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-semibold bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] dark:hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] dark:text-white border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {downloadedId === "prana" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400">Saved PNG</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                  <span>Download PNG</span>
                </>
              )}
            </button>
          </div>
          <canvas
            ref={pranaCanvasRef}
            className="w-full h-auto rounded-none block border border-[var(--border-hairline)] dark:border-[var(--border-hairline)]"
            aria-label="Universal Daily Calories and Sleep Hours from Age 1 to 120 Canvas Chart"
          />
        </div>

        {/* Chart 3: Resting Heart Rate & Vitality Reserve */}
        <div className="min-w-0 rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
              Static Canvas Chart 03 · Resting HR &amp; Vitality Reserve
            </span>
            <button
              type="button"
              onClick={() =>
                downloadCanvasPng(
                  longevityCanvasRef.current,
                  `universal-longevity-age-1-120-${theme}.png`,
                  "longevity"
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-semibold bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] dark:hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] dark:text-white border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {downloadedId === "longevity" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400">Saved PNG</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                  <span>Download PNG</span>
                </>
              )}
            </button>
          </div>
          <canvas
            ref={longevityCanvasRef}
            className="w-full h-auto rounded-none block border border-[var(--border-hairline)] dark:border-[var(--border-hairline)]"
            aria-label="Universal Resting Heart Rate and Vitality Reserve from Age 1 to 120 Canvas Chart"
          />
        </div>
      </div>
    </div>
  );
}

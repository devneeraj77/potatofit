"use client";

import React, { useEffect, useRef, useState } from "react";
import Konva from "konva";
import {
  Download,
  Copy,
  Check,
  Palette,
  Layers,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import type {
  AgeLifeStage,
  TextureStyleId,
  WeightCalculationInput,
  WeightCalculationResult,
} from "@/lib/weight-guide-data";

interface TexturePalette {
  id: TextureStyleId;
  label: string;
  baseBg: string;
  grainColorA: string;
  grainColorB: string;
  gridColor: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentText: string;
  zoneOptimal: string;
  weaveStyle: "stone" | "linen" | "blueprint" | "botanical";
}

const TEXTURE_PALETTES: Record<TextureStyleId, TexturePalette> = {
  obsidian: {
    id: "obsidian",
    label: "Obsidian Stone",
    baseBg: "#0D110E",
    grainColorA: "rgba(255,255,255,0.038)",
    grainColorB: "rgba(117,119,97,0.06)",
    gridColor: "rgba(117,119,97,0.14)",
    cardBg: "rgba(20,26,22,0.84)",
    cardBorder: "rgba(247,254,114,0.28)",
    textPrimary: "#F5F8F2",
    textSecondary: "#A3A899",
    accent: "#B44C3B",
    accentText: "#1F1E1C",
    zoneOptimal: "#3D6B4F",
    weaveStyle: "stone",
  },
  khadi: {
    id: "khadi",
    label: "Khadi Linen",
    baseBg: "#F3EFE4",
    grainColorA: "rgba(92,82,62,0.06)",
    grainColorB: "rgba(165,150,120,0.08)",
    gridColor: "rgba(92,82,62,0.11)",
    cardBg: "rgba(255,252,245,0.82)",
    cardBorder: "rgba(101,96,74,0.28)",
    textPrimary: "#181B15",
    textSecondary: "#5A5D50",
    accent: "#2F5D43",
    accentText: "#FFFFFF",
    zoneOptimal: "#15803d",
    weaveStyle: "linen",
  },
  blueprint: {
    id: "blueprint",
    label: "Brass Blueprint",
    baseBg: "#161411",
    grainColorA: "rgba(244,231,110,0.045)",
    grainColorB: "rgba(180,140,80,0.055)",
    gridColor: "rgba(244,231,110,0.12)",
    cardBg: "rgba(28,24,19,0.84)",
    cardBorder: "rgba(244,231,110,0.34)",
    textPrimary: "#FAF6EB",
    textSecondary: "#BDB49E",
    accent: "#B44C3B",
    accentText: "#161411",
    zoneOptimal: "#4ade80",
    weaveStyle: "blueprint",
  },
  sage: {
    id: "sage",
    label: "Vedic Sage",
    baseBg: "#121C17",
    grainColorA: "rgba(180,220,190,0.045)",
    grainColorB: "rgba(80,130,100,0.06)",
    gridColor: "rgba(134,185,150,0.14)",
    cardBg: "rgba(16,28,22,0.82)",
    cardBorder: "rgba(134,239,172,0.28)",
    textPrimary: "#EFF7F1",
    textSecondary: "#9CB4A4",
    accent: "#86efac",
    accentText: "#0B1610",
    zoneOptimal: "#B44C3B",
    weaveStyle: "botanical",
  },
};

const TEXTURE_ORDER: TextureStyleId[] = ["obsidian", "khadi", "blueprint", "sage"];

/**
 * Generates an authentic procedural HTML5 canvas texture image (woven linen,
 * volcanic stone grain, brass architectural drafting grid, or botanical cotton paper)
 * used as the Konva.Image texture layer.
 */
function buildProceduralTextureCanvas(
  width: number,
  height: number,
  palette: TexturePalette,
  seedOffset: number
): HTMLCanvasElement {
  const tex = document.createElement("canvas");
  tex.width = width;
  tex.height = height;
  const ctx = tex.getContext("2d");
  if (!ctx) return tex;

  // Base fill
  ctx.fillStyle = palette.baseBg;
  ctx.fillRect(0, 0, width, height);

  // Soft radial light vignette for tactile paper/stone depth
  const vignette = ctx.createRadialGradient(
    width * 0.28,
    height * 0.22,
    40,
    width * 0.5,
    height * 0.5,
    width * 0.85
  );
  if (palette.id === "khadi") {
    vignette.addColorStop(0, "rgba(255,255,255,0.45)");
    vignette.addColorStop(1, "rgba(120,105,78,0.14)");
  } else {
    vignette.addColorStop(0, "rgba(247,254,114,0.08)");
    vignette.addColorStop(1, "rgba(0,0,0,0.42)");
  }
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  // Deterministic pseudo-random generator for crisp repeatable fiber grain
  let seed = 1337 + seedOffset * 97;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  if (palette.weaveStyle === "linen") {
    // Khadi cross-hatch warp & weft cotton fibers
    ctx.strokeStyle = palette.grainColorA;
    ctx.lineWidth = 1;
    for (let y = 0; y < height; y += 5) {
      ctx.beginPath();
      ctx.moveTo(0, y + rand() * 1.2);
      ctx.lineTo(width, y + rand() * 1.2);
      ctx.stroke();
    }
    ctx.strokeStyle = palette.grainColorB;
    for (let x = 0; x < width; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x + rand() * 1.2, 0);
      ctx.lineTo(x + rand() * 1.2, height);
      ctx.stroke();
    }
  } else if (palette.weaveStyle === "blueprint") {
    // Architectural drafting major & minor grid
    ctx.strokeStyle = palette.gridColor;
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  } else if (palette.weaveStyle === "botanical") {
    // Concentric subtle sacred geometry arcs
    ctx.strokeStyle = palette.gridColor;
    ctx.lineWidth = 1;
    for (let r = 80; r <= 420; r += 65) {
      ctx.beginPath();
      ctx.arc(width * 0.86, height * 0.18, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    // Obsidian fine technical dot matrix + mineral flecks
    ctx.fillStyle = palette.gridColor;
    for (let x = 24; x < width; x += 32) {
      for (let y = 24; y < height; y += 32) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }
  }

  // Organic fine particulate grain over the entire image texture
  for (let i = 0; i < 4800; i++) {
    const px = rand() * width;
    const py = rand() * height;
    const sz = rand() * 2 + 0.6;
    ctx.fillStyle = i % 2 === 0 ? palette.grainColorA : palette.grainColorB;
    ctx.fillRect(px, py, sz, sz);
  }

  return tex;
}

interface WeightTextureCanvasProps {
  input: WeightCalculationInput;
  result: WeightCalculationResult;
  stage: AgeLifeStage;
  textureStyle: TextureStyleId;
  onChangeTexture: (next: TextureStyleId) => void;
  onApplySweetSpot: () => void;
}

export default function WeightTextureCanvas({
  input,
  result,
  stage,
  textureStyle,
  onChangeTexture,
  onApplySweetSpot,
}: WeightTextureCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const [showLifeStepsOnCard, setShowLifeStepsOnCard] = useState(true);
  const [textureSeed, setTextureSeed] = useState(1);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState(false);

  const CANVAS_W = 860;
  const CANVAS_H = 540;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const palette = TEXTURE_PALETTES[textureStyle];
    const konvaStage = new Konva.Stage({
      container,
      width: CANVAS_W,
      height: CANVAS_H,
    });
    stageRef.current = konvaStage;

    // 1. Procedural Image Texture Layer
    const textureLayer = new Konva.Layer();
    const proceduralCanvas = buildProceduralTextureCanvas(
      CANVAS_W,
      CANVAS_H,
      palette,
      textureSeed
    );
    const textureImageNode = new Konva.Image({
      x: 0,
      y: 0,
      width: CANVAS_W,
      height: CANVAS_H,
      image: proceduralCanvas,
    });
    textureLayer.add(textureImageNode);

    // Outer architectural frame border
    textureLayer.add(
      new Konva.Rect({
        x: 16,
        y: 16,
        width: CANVAS_W - 32,
        height: CANVAS_H - 32,
        cornerRadius: 20,
        stroke: palette.cardBorder,
        strokeWidth: 1.5,
      })
    );

    // 2. Content & Telemetry Layer
    const contentLayer = new Konva.Layer();

    // Header brand & metadata
    contentLayer.add(
      new Konva.Text({
        x: 40,
        y: 36,
        text: "UCHITATVAM  ·  SVASTHA WEIGHT & AGE BLUEPRINT",
        fontSize: 12,
        fontStyle: "bold",
        fontFamily: "monospace",
        letterSpacing: 1.4,
        fill: palette.accent,
      })
    );

    contentLayer.add(
      new Konva.Text({
        x: 40,
        y: 58,
        text: `${stage.sanskritName} (${stage.rangeLabel})`,
        fontSize: 28,
        fontStyle: "bold",
        fontFamily: "Georgia, serif",
        fill: palette.textPrimary,
      })
    );

    contentLayer.add(
      new Konva.Text({
        x: 40,
        y: 94,
        text: `Height ${input.heightCm} cm (${result.heightFeetInches})  ·  Age ${input.age} yrs  ·  ${
          input.sex === "male" ? "Male" : "Female"
        }  ·  ${input.frame.charAt(0).toUpperCase() + input.frame.slice(1)} Frame`,
        fontSize: 13,
        fontFamily: "monospace",
        fill: palette.textSecondary,
      })
    );

    // Interactive In-Canvas Contextual Button 1: Cycle Texture
    const cycleBtnGroup = new Konva.Group({
      x: CANVAS_W - 196,
      y: 36,
      cursor: "pointer",
    });
    const cycleBtnBg = new Konva.Rect({
      width: 156,
      height: 32,
      cornerRadius: 10,
      fill: palette.accent,
    });
    const cycleBtnText = new Konva.Text({
      width: 156,
      height: 32,
      text: `Texture: ${palette.label}`,
      fontSize: 11,
      fontStyle: "bold",
      fontFamily: "sans-serif",
      fill: palette.accentText,
      align: "center",
      verticalAlign: "middle",
    });
    cycleBtnGroup.add(cycleBtnBg, cycleBtnText);
    cycleBtnGroup.on("mouseenter", () => {
      konvaStage.container().style.cursor = "pointer";
      cycleBtnBg.opacity(0.88);
      contentLayer.batchDraw();
    });
    cycleBtnGroup.on("mouseleave", () => {
      konvaStage.container().style.cursor = "default";
      cycleBtnBg.opacity(1);
      contentLayer.batchDraw();
    });
    cycleBtnGroup.on("click tap", () => {
      const idx = TEXTURE_ORDER.indexOf(textureStyle);
      const next = TEXTURE_ORDER[(idx + 1) % TEXTURE_ORDER.length];
      onChangeTexture(next);
    });
    contentLayer.add(cycleBtnGroup);

    // Hero Weight Range Card inside Canvas
    contentLayer.add(
      new Konva.Rect({
        x: 40,
        y: 128,
        width: 470,
        height: 156,
        cornerRadius: 16,
        fill: palette.cardBg,
        stroke: palette.cardBorder,
        strokeWidth: 1.2,
      })
    );

    contentLayer.add(
      new Konva.Text({
        x: 62,
        y: 146,
        text: "IDEAL HEALTHY WEIGHT BAND (KG)",
        fontSize: 11,
        fontStyle: "bold",
        fontFamily: "monospace",
        fill: palette.textSecondary,
      })
    );

    contentLayer.add(
      new Konva.Text({
        x: 62,
        y: 168,
        text: `${result.minIdealKg} – ${result.maxIdealKg} kg`,
        fontSize: 40,
        fontStyle: "bold",
        fontFamily: "monospace",
        fill: palette.accent,
      })
    );

    contentLayer.add(
      new Konva.Text({
        x: 62,
        y: 222,
        text: `Target Center: ${result.sweetSpotKg} kg   ·   Current: ${input.weightKg} kg (BMI ${result.bmi})`,
        fontSize: 13,
        fontFamily: "monospace",
        fill: palette.textPrimary,
      })
    );

    contentLayer.add(
      new Konva.Text({
        x: 62,
        y: 248,
        text: `Status: ${result.status}  —  ${result.deltaText}`,
        fontSize: 12,
        fontStyle: "bold",
        fontFamily: "sans-serif",
        fill: palette.zoneOptimal,
      })
    );

    // Right Daily Targets Card inside Canvas
    contentLayer.add(
      new Konva.Rect({
        x: 528,
        y: 128,
        width: 292,
        height: 156,
        cornerRadius: 16,
        fill: palette.cardBg,
        stroke: palette.cardBorder,
        strokeWidth: 1.2,
      })
    );

    contentLayer.add(
      new Konva.Text({
        x: 548,
        y: 146,
        text: "DAILY PRANA & AHARA TARGETS",
        fontSize: 11,
        fontStyle: "bold",
        fontFamily: "monospace",
        fill: palette.textSecondary,
      })
    );

    const targets = [
      { label: "Prana Energy", val: `${result.dailyPranaKcal.toLocaleString()} kcal` },
      { label: "Ahara Protein", val: `${result.dailyProteinG} g / day` },
      { label: "Jala Hydration", val: `${result.dailyWaterL} L / day` },
      { label: "Nidra Sleep", val: stage.sleepTarget },
    ];

    targets.forEach((t, i) => {
      const rowY = 172 + i * 26;
      contentLayer.add(
        new Konva.Text({
          x: 548,
          y: rowY,
          text: t.label,
          fontSize: 12,
          fontFamily: "sans-serif",
          fill: palette.textSecondary,
        })
      );
      contentLayer.add(
        new Konva.Text({
          x: 660,
          y: rowY,
          width: 140,
          align: "right",
          text: t.val,
          fontSize: 13,
          fontStyle: "bold",
          fontFamily: "monospace",
          fill: palette.textPrimary,
        })
      );
    });

    // Visual Weight Spectrum Gauge Bar (in kg)
    const barX = 40;
    const barY = 312;
    const barW = CANVAS_W - 80;
    const barH = 14;

    const minScaleKg = Math.max(15, Math.floor(result.minIdealKg - 20));
    const maxScaleKg = Math.ceil(result.maxIdealKg + 26);
    const kgToX = (kg: number) => {
      const ratio = Math.max(0, Math.min(1, (kg - minScaleKg) / (maxScaleKg - minScaleKg)));
      return barX + ratio * barW;
    };

    contentLayer.add(
      new Konva.Text({
        x: barX,
        y: barY - 18,
        text: `WEIGHT SPECTRUM (${minScaleKg} kg → ${maxScaleKg} kg)`,
        fontSize: 10,
        fontStyle: "bold",
        fontFamily: "monospace",
        fill: palette.textSecondary,
      })
    );

    // Base track
    contentLayer.add(
      new Konva.Rect({
        x: barX,
        y: barY,
        width: barW,
        height: barH,
        cornerRadius: 7,
        fill: palette.gridColor,
      })
    );

    // Optimal Svastha band highlight
    const optStart = kgToX(result.minIdealKg);
    const optEnd = kgToX(result.maxIdealKg);
    contentLayer.add(
      new Konva.Rect({
        x: optStart,
        y: barY,
        width: Math.max(16, optEnd - optStart),
        height: barH,
        cornerRadius: 7,
        fill: palette.zoneOptimal,
      })
    );

    // Current Weight Pin Marker
    const curX = kgToX(input.weightKg);
    contentLayer.add(
      new Konva.Circle({
        x: curX,
        y: barY + barH / 2,
        radius: 9,
        fill: palette.accent,
        stroke: palette.baseBg,
        strokeWidth: 2.5,
      })
    );

    contentLayer.add(
      new Konva.Text({
        x: Math.max(barX, Math.min(barX + barW - 110, curX - 55)),
        y: barY + 20,
        width: 110,
        align: "center",
        text: `You: ${input.weightKg} kg`,
        fontSize: 11,
        fontStyle: "bold",
        fontFamily: "monospace",
        fill: palette.accent,
      })
    );

    // Lower Panel: Life Execution Summary (toggleable via contextual button)
    if (showLifeStepsOnCard) {
      contentLayer.add(
        new Konva.Rect({
          x: 40,
          y: 360,
          width: CANVAS_W - 80,
          height: 142,
          cornerRadius: 16,
          fill: palette.cardBg,
          stroke: palette.cardBorder,
          strokeWidth: 1.1,
        })
      );

      contentLayer.add(
        new Konva.Text({
          x: 60,
          y: 376,
          text: `HOW TO EXECUTE IN DAILY LIFE · ${stage.sanskritName.toUpperCase()} (${stage.rangeLabel})`,
          fontSize: 11,
          fontStyle: "bold",
          fontFamily: "monospace",
          fill: palette.accent,
        })
      );

      const quickSteps = [
        `01. Morning: ${stage.executionPillars.morning[0]}`,
        `02. Movement: ${stage.executionPillars.movement[0]}`,
        `03. Nutrition: ${stage.executionPillars.nutrition[0]}`,
      ];

      quickSteps.forEach((line, idx) => {
        contentLayer.add(
          new Konva.Text({
            x: 60,
            y: 400 + idx * 30,
            width: CANVAS_W - 120,
            text: line,
            fontSize: 12,
            lineHeight: 1.35,
            fontFamily: "sans-serif",
            fill: palette.textPrimary,
            ellipsis: true,
            wrap: "none",
          })
        );
      });
    } else {
      // Interactive in-canvas CTA button to align weight to ideal sweet spot
      const alignBtn = new Konva.Group({
        x: 40,
        y: 382,
      });
      alignBtn.add(
        new Konva.Rect({
          width: CANVAS_W - 80,
          height: 98,
          cornerRadius: 16,
          fill: palette.cardBg,
          stroke: palette.cardBorder,
          strokeWidth: 1.2,
          dash: [6, 4],
        })
      );
      alignBtn.add(
        new Konva.Text({
          x: 24,
          y: 26,
          text: "Minimal Texture Card Mode Active",
          fontSize: 16,
          fontStyle: "bold",
          fontFamily: "Georgia, serif",
          fill: palette.textPrimary,
        })
      );
      alignBtn.add(
        new Konva.Text({
          x: 24,
          y: 54,
          text: `Click here to preview your target center weight (${result.sweetSpotKg} kg) or toggle Life Steps back on below.`,
          fontSize: 12,
          fontFamily: "sans-serif",
          fill: palette.textSecondary,
        })
      );
      alignBtn.on("mouseenter", () => {
        konvaStage.container().style.cursor = "pointer";
      });
      alignBtn.on("mouseleave", () => {
        konvaStage.container().style.cursor = "default";
      });
      alignBtn.on("click tap", () => {
        onApplySweetSpot();
      });
      contentLayer.add(alignBtn);
    }

    konvaStage.add(textureLayer);
    konvaStage.add(contentLayer);

    // Responsive CSS scaling so the high-DPI Konva stage fits every viewport cleanly
    const syncScale = () => {
      const parentWidth = container.parentElement?.clientWidth ?? CANVAS_W;
      const scale = Math.min(1, parentWidth / CANVAS_W);
      konvaStage.width(CANVAS_W * scale);
      konvaStage.height(CANVAS_H * scale);
      konvaStage.scale({ x: scale, y: scale });
      konvaStage.batchDraw();
    };

    syncScale();
    const resizeObserver = new ResizeObserver(syncScale);
    if (container.parentElement) {
      resizeObserver.observe(container.parentElement);
    }

    return () => {
      resizeObserver.disconnect();
      konvaStage.destroy();
      stageRef.current = null;
    };
  }, [
    input.heightCm,
    input.age,
    input.weightKg,
    input.sex,
    input.frame,
    result,
    stage,
    textureStyle,
    showLifeStepsOnCard,
    textureSeed,
    onChangeTexture,
    onApplySweetSpot,
  ]);

  const handleDownloadPng = () => {
    const konvaStage = stageRef.current;
    if (!konvaStage) return;
    const prevScale = konvaStage.scaleX();
    konvaStage.scale({ x: 1, y: 1 });
    konvaStage.width(CANVAS_W);
    konvaStage.height(CANVAS_H);
    const dataUrl = konvaStage.toDataURL({ pixelRatio: 2, mimeType: "image/png" });
    konvaStage.scale({ x: prevScale, y: prevScale });
    konvaStage.width(CANVAS_W * prevScale);
    konvaStage.height(CANVAS_H * prevScale);

    const link = document.createElement("a");
    link.download = `uchitatvam-weight-blueprint-${input.heightCm}cm-${input.age}yrs.png`;
    link.href = dataUrl;
    link.click();

    setDownloadNotice(true);
    setTimeout(() => setDownloadNotice(false), 2400);
  };

  const handleCopyImage = async () => {
    const konvaStage = stageRef.current;
    if (!konvaStage) return;
    try {
      const canvasEl = konvaStage.toCanvas({ pixelRatio: 2 });
      canvasEl.toBlob(async (blob) => {
        if (!blob) return;
        if (navigator.clipboard && typeof ClipboardItem !== "undefined") {
          await navigator.clipboard.write([
            new ClipboardItem({ "image/png": blob }),
          ]);
        }
        setCopiedNotice(true);
        setTimeout(() => setCopiedNotice(false), 2400);
      });
    } catch {
      handleDownloadPng();
    }
  };

  return (
    <div className="min-w-0 rounded-none bg-white dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] p-4 sm:p-6 space-y-4">
      {/* Contextual Canvas Texture Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-mono text-[var(--text-secondary)] dark:text-[var(--text-secondary)]">
            Konva Canvas Engine · Procedural Image Texture Blueprint
          </p>
          <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)] dark:text-white mt-0.5">
            Live Textured Weight Blueprint (Click Canvas or Controls)
          </h2>
        </div>

        {/* Texture Swatch Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {TEXTURE_ORDER.map((tid) => {
            const p = TEXTURE_PALETTES[tid];
            const active = textureStyle === tid;
            return (
              <button
                key={tid}
                type="button"
                onClick={() => onChangeTexture(tid)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                  active
                    ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] border-[var(--accent-brand-border)] dark:border-[var(--accent-brand-border)]"
                    : "bg-[var(--bg-canvas)] dark:bg-[var(--bg-canvas)] text-[var(--text-secondary)] dark:text-[var(--text-secondary)] border-[var(--border-hairline)] dark:border-[var(--border-hairline)] hover:border-[var(--accent-brand)] dark:hover:border-[var(--accent-brand)]"
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive Konva Stage Container */}
      <div className="w-full overflow-hidden rounded-none border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex justify-center">
        <div ref={containerRef} className="leading-none max-w-full" />
      </div>

      {/* Contextual Action Buttons Below Canvas */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLifeStepsOnCard((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] text-xs font-semibold bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] dark:hover:bg-[#18201B] text-[var(--text-primary)] dark:text-[var(--text-primary)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Layers className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
            <span>{showLifeStepsOnCard ? "Hide Life Steps on Texture" : "Show Life Steps on Texture"}</span>
          </button>

          <button
            type="button"
            onClick={() => setTextureSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] text-xs font-semibold bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] dark:hover:bg-[#18201B] text-[var(--text-primary)] dark:text-[var(--text-primary)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
            <span>Regenerate Grain</span>
          </button>

          <button
            type="button"
            onClick={onApplySweetSpot}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] text-xs font-semibold bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] dark:hover:bg-[#18201B] text-[var(--accent-brand)] dark:text-[var(--accent-brand)] border border-[var(--accent-brand-border)] dark:border-[var(--accent-brand-border)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Preview Sweet Spot ({result.sweetSpotKg} kg)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyImage}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] text-xs font-semibold bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] dark:hover:bg-[#18201B] text-[var(--text-primary)] dark:text-white border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedNotice ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400">Image Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[var(--text-secondary)] dark:text-[var(--text-secondary)]" />
                <span>Copy Image</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-bold bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {downloadNotice ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Blueprint Saved</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download Texture PNG</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

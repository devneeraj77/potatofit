import type { jsPDF } from "jspdf";
import type { Styles } from "jspdf-autotable";

/**
 * Refined Japanese Bento (Muji-Inspired) PDF Design Tokens
 * Matches the live web application palette strictly with zero rounded/neon clutter.
 */
export const PDF_THEME = {
  // Surfaces & Rules
  canvas: [245, 244, 241] as [number, number, number], // #F5F4F1 soft stone
  surface: [255, 255, 255] as [number, number, number], // #FFFFFF matte white
  subtle: [238, 237, 232] as [number, number, number], // #EEEDE8 stone tint
  hairline: [223, 221, 215] as [number, number, number], // #DFDDD7 1px grid rule
  ruleStrong: [189, 185, 176] as [number, number, number], // #BDB9B0 emphasis divider

  // Typography
  ink: [31, 30, 28] as [number, number, number], // #1F1E1C deep sumi ink
  inkSoft: [64, 62, 58] as [number, number, number], // #403E3A body copy
  muted: [115, 112, 105] as [number, number, number], // #737069 warm gray captions

  // Accents
  accent: [180, 76, 59] as [number, number, number], // #B44C3B muted terracotta-rust
  accentSoft: [248, 238, 236] as [number, number, number], // #F8EEEC light rust tint
  sage: [52, 84, 68] as [number, number, number], // #345444 calm deep sage
  sageSoft: [237, 242, 239] as [number, number, number], // #EDF2EF soft sage tint
  taupe: [148, 138, 124] as [number, number, number], // #948A7C warm taupe bar
  slate: [84, 88, 86] as [number, number, number], // #545856 neutral bar
} as const;

export const PDF_LAYOUT = {
  marginX: 36,
  topMargin: 44,
  bottomMargin: 44,
} as const;

/**
 * Converts Unicode punctuation and measurement glyphs into clean WinAnsi / ASCII
 * so standard Helvetica fonts inside jsPDF render cleanly without missing glyphs.
 */
export function sanitizePdfText(input: string): string {
  return String(input ?? "")
    .replace(/µg/g, "mcg")
    .replace(/µ/g, "u")
    .replace(/²/g, "2")
    .replace(/≤/g, "<=")
    .replace(/≥/g, ">=")
    .replace(/→/g, "->")
    .replace(/×/g, "x")
    .replace(/[—–]/g, "-")
    .replace(/·/g, "|")
    .replace(/…/g, "...")
    .replace(/½/g, "1/2")
    .replace(/⅓/g, "1/3")
    .replace(/⅔/g, "2/3")
    .replace(/¼/g, "1/4")
    .replace(/¾/g, "3/4")
    .replace(/₹/g, "INR ")
    .replace(/₩/g, "KRW ")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E\n]/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
}

export function getLastTableY(doc: jsPDF, fallbackY: number): number {
  const docWithTable = doc as jsPDF & { lastAutoTable?: { finalY?: number } };
  return docWithTable.lastAutoTable?.finalY ?? fallbackY;
}

/**
 * Draws the minimalist geometric Uchitatvam brand mark matching UchitatvamLogo.
 */
export function drawUchitatvamMark(doc: jsPDF, x: number, y: number, size = 18): void {
  // Crisp outer square frame
  doc.setFillColor(...PDF_THEME.ink);
  doc.rect(x, y, size, size, "F");

  // Clean inner white geometric inset
  const pad = size * 0.22;
  doc.setDrawColor(...PDF_THEME.surface);
  doc.setLineWidth(1.1);
  doc.line(x + pad, y + pad, x + pad, y + size - pad * 1.1);
  doc.line(x + size - pad, y + pad, x + size - pad, y + size - pad * 1.1);
  doc.line(x + pad, y + size - pad * 1.1, x + size - pad, y + size - pad * 1.1);

  // Subtle terracotta focal dot
  doc.setFillColor(...PDF_THEME.accent);
  doc.rect(x + size * 0.42, y + size * 0.32, size * 0.16, size * 0.16, "F");
}

export interface PdfMetaPair {
  label: string;
  value: string;
}

/**
 * Renders the Japanese Bento editorial cover header on page 1.
 * Returns the next vertical cursorY coordinate.
 */
export function drawEditorialHeader(
  doc: jsPDF,
  options: {
    eyebrow: string;
    title: string;
    subtitle: string;
    meta: PdfMetaPair[];
  }
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = PDF_LAYOUT.marginX;
  const contentWidth = pageWidth - marginX * 2;

  // Soft stone header band
  doc.setFillColor(...PDF_THEME.canvas);
  doc.rect(0, 0, pageWidth, 126, "F");

  // Crisp top terracotta hairline
  doc.setFillColor(...PDF_THEME.accent);
  doc.rect(0, 0, pageWidth, 3, "F");

  // Brand lockup row
  drawUchitatvamMark(doc, marginX, 20, 18);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...PDF_THEME.ink);
  doc.text("UCHITATVAM", marginX + 24, 30);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(...PDF_THEME.muted);
  doc.text("PRECISION INDIAN ATHLETIC FUEL & BIOMETRICS", marginX + 24, 38.5);

  // Eyebrow right-aligned
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...PDF_THEME.accent);
  doc.text(sanitizePdfText(options.eyebrow.toUpperCase()), pageWidth - marginX, 31, {
    align: "right",
  });

  // Hairline rule under lockup
  doc.setDrawColor(...PDF_THEME.hairline);
  doc.setLineWidth(0.6);
  doc.line(marginX, 48, pageWidth - marginX, 48);

  // Title & subtitle
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17.5);
  doc.setTextColor(...PDF_THEME.ink);
  doc.text(sanitizePdfText(options.title), marginX, 71, { maxWidth: contentWidth });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(...PDF_THEME.muted);
  doc.text(sanitizePdfText(options.subtitle), marginX, 86.5, { maxWidth: contentWidth });

  // Structured bottom metadata Bento strip (sharp 0px grid)
  const metaY = 98;
  const metaH = 28;
  doc.setFillColor(...PDF_THEME.surface);
  doc.setDrawColor(...PDF_THEME.hairline);
  doc.setLineWidth(0.6);
  doc.rect(marginX, metaY, contentWidth, metaH, "FD");

  const cols = Math.max(1, options.meta.length);
  const colW = contentWidth / cols;
  options.meta.forEach((m, i) => {
    const cx = marginX + i * colW;
    if (i > 0) {
      doc.line(cx, metaY, cx, metaY + metaH);
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.4);
    doc.setTextColor(...PDF_THEME.muted);
    doc.text(sanitizePdfText(m.label.toUpperCase()), cx + 8, metaY + 10);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(...PDF_THEME.ink);
    doc.text(sanitizePdfText(m.value), cx + 8, metaY + 21.5, { maxWidth: colW - 14 });
  });

  // Outer bottom rule under stone header
  doc.setDrawColor(...PDF_THEME.hairline);
  doc.setLineWidth(0.8);
  doc.line(0, 126, pageWidth, 126);

  return 144;
}

/**
 * Clean minimal continuation header for pages 2+.
 */
export function drawContinuationHeader(doc: jsPDF, rightLabel: string): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = PDF_LAYOUT.marginX;

  doc.setFillColor(...PDF_THEME.accent);
  doc.rect(0, 0, pageWidth, 2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...PDF_THEME.ink);
  doc.text("UCHITATVAM", marginX, 23);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(...PDF_THEME.muted);
  doc.text(sanitizePdfText(rightLabel.toUpperCase()), pageWidth - marginX, 23, {
    align: "right",
  });

  doc.setDrawColor(...PDF_THEME.hairline);
  doc.setLineWidth(0.5);
  doc.line(marginX, 30, pageWidth - marginX, 30);

  return 46;
}

export interface PdfBentoKpi {
  label: string;
  value: string;
  sub: string;
  tone?: "default" | "accent" | "sage";
}

/**
 * Gap-free hairline Bento KPI grid (sharp 0px corners, single 0.6pt dividers).
 */
export function drawBentoKpiRow(
  doc: jsPDF,
  cursorY: number,
  items: PdfBentoKpi[],
  height = 56
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = PDF_LAYOUT.marginX;
  const contentWidth = pageWidth - marginX * 2;
  const colW = contentWidth / items.length;

  doc.setFillColor(...PDF_THEME.surface);
  doc.setDrawColor(...PDF_THEME.hairline);
  doc.setLineWidth(0.6);
  doc.rect(marginX, cursorY, contentWidth, height, "FD");

  items.forEach((item, idx) => {
    const x = marginX + idx * colW;
    if (idx > 0) {
      doc.setDrawColor(...PDF_THEME.hairline);
      doc.setLineWidth(0.6);
      doc.line(x, cursorY, x, cursorY + height);
    }

    // Subtle 2pt top accent bar on highlight tiles
    if (item.tone === "accent") {
      doc.setFillColor(...PDF_THEME.accent);
      doc.rect(x, cursorY, colW, 2, "F");
    } else if (item.tone === "sage") {
      doc.setFillColor(...PDF_THEME.sage);
      doc.rect(x, cursorY, colW, 2, "F");
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(...PDF_THEME.muted);
    doc.text(sanitizePdfText(item.label.toUpperCase()), x + 10, cursorY + 15);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    if (item.tone === "accent") {
      doc.setTextColor(...PDF_THEME.accent);
    } else if (item.tone === "sage") {
      doc.setTextColor(...PDF_THEME.sage);
    } else {
      doc.setTextColor(...PDF_THEME.ink);
    }
    doc.text(sanitizePdfText(item.value), x + 10, cursorY + 33, { maxWidth: colW - 16 });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.1);
    doc.setTextColor(...PDF_THEME.muted);
    doc.text(sanitizePdfText(item.sub), x + 10, cursorY + 46, { maxWidth: colW - 16 });
  });

  return cursorY + height;
}

/**
 * Numbered Japanese editorial section heading with terracotta index numeral and hairline rule.
 */
export function drawSectionHeading(
  doc: jsPDF,
  cursorY: number,
  indexLabel: string,
  title: string,
  rightHint?: string
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = PDF_LAYOUT.marginX;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...PDF_THEME.accent);
  doc.text(sanitizePdfText(indexLabel), marginX, cursorY);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...PDF_THEME.ink);
  doc.text(sanitizePdfText(title), marginX + 20, cursorY);

  if (rightHint) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.4);
    doc.setTextColor(...PDF_THEME.muted);
    doc.text(sanitizePdfText(rightHint), pageWidth - marginX, cursorY, {
      align: "right",
    });
  }

  doc.setDrawColor(...PDF_THEME.hairline);
  doc.setLineWidth(0.6);
  doc.line(marginX, cursorY + 5, pageWidth - marginX, cursorY + 5);

  return cursorY + 14;
}

export interface ProportionalBarSegment {
  label: string;
  pct: number;
  color: [number, number, number];
}

/**
 * Crisp stacked proportional bar chart with sharp legend row underneath.
 */
export function drawStackedRatioBar(
  doc: jsPDF,
  cursorY: number,
  segments: ProportionalBarSegment[],
  label?: string
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = PDF_LAYOUT.marginX;
  const contentWidth = pageWidth - marginX * 2;
  const barY = label ? cursorY + 10 : cursorY;
  const barH = 10;

  if (label) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(...PDF_THEME.muted);
    doc.text(sanitizePdfText(label.toUpperCase()), marginX, cursorY + 5);
  }

  const totalPct = Math.max(
    1,
    segments.reduce((acc, s) => acc + Math.max(0, s.pct), 0)
  );

  // Stone base track
  doc.setFillColor(...PDF_THEME.subtle);
  doc.rect(marginX, barY, contentWidth, barH, "F");

  let xOffset = marginX;
  segments.forEach((seg) => {
    const w = (Math.max(0, seg.pct) / totalPct) * contentWidth;
    if (w <= 0.5) return;
    doc.setFillColor(...seg.color);
    doc.rect(xOffset, barY, w, barH, "F");
    xOffset += w;
  });

  // Crisp 1px outer rule
  doc.setDrawColor(...PDF_THEME.hairline);
  doc.setLineWidth(0.5);
  doc.rect(marginX, barY, contentWidth, barH, "S");

  // Legend row
  const legendY = barY + barH + 11;
  const colW = contentWidth / Math.max(1, segments.length);
  segments.forEach((seg, idx) => {
    const lx = marginX + idx * colW;
    doc.setFillColor(...seg.color);
    doc.rect(lx, legendY - 5.5, 6, 6, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.2);
    doc.setTextColor(...PDF_THEME.ink);
    doc.text(`${Math.round(seg.pct)}%`, lx + 9, legendY);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...PDF_THEME.muted);
    doc.text(sanitizePdfText(seg.label), lx + 28, legendY, {
      maxWidth: colW - 32,
    });
  });

  return legendY + 10;
}

/**
 * Clean sharp-cornered callout box with left 2.5pt terracotta or sage rule.
 */
export function drawCalloutBox(
  doc: jsPDF,
  cursorY: number,
  options: {
    label: string;
    body: string | string[];
    tone?: "accent" | "sage" | "neutral";
  }
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = PDF_LAYOUT.marginX;
  const contentWidth = pageWidth - marginX * 2;
  const tone = options.tone ?? "accent";

  const bg =
    tone === "accent"
      ? PDF_THEME.accentSoft
      : tone === "sage"
        ? PDF_THEME.sageSoft
        : PDF_THEME.canvas;
  const bar =
    tone === "accent"
      ? PDF_THEME.accent
      : tone === "sage"
        ? PDF_THEME.sage
        : PDF_THEME.ink;

  const paragraphs = Array.isArray(options.body) ? options.body : [options.body];
  const wrappedGroups = paragraphs.map((p) =>
    doc.splitTextToSize(sanitizePdfText(p), contentWidth - 26) as string[]
  );
  const totalLines = wrappedGroups.reduce((sum, lines) => sum + lines.length, 0);
  const lineHeight = 10.5;
  const paragraphGap = wrappedGroups.length > 1 ? (wrappedGroups.length - 1) * 4 : 0;
  const boxHeight = 28 + totalLines * lineHeight + paragraphGap;

  doc.setFillColor(...bg);
  doc.setDrawColor(...PDF_THEME.hairline);
  doc.setLineWidth(0.5);
  doc.rect(marginX, cursorY, contentWidth, boxHeight, "FD");

  // 2.5pt left accent rule
  doc.setFillColor(...bar);
  doc.rect(marginX, cursorY, 2.5, boxHeight, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.6);
  doc.setTextColor(...bar);
  doc.text(sanitizePdfText(options.label.toUpperCase()), marginX + 12, cursorY + 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(...PDF_THEME.inkSoft);

  let ly = cursorY + 27;
  wrappedGroups.forEach((lines) => {
    doc.text(lines, marginX + 12, ly);
    ly += lines.length * lineHeight + 4;
  });

  return cursorY + boxHeight;
}

/**
 * Shared Japanese Bento AutoTable styles.
 */
export const BENTO_TABLE_STYLES = {
  theme: "grid" as const,
  styles: {
    font: "helvetica",
    fontSize: 7.9,
    cellPadding: 5,
    textColor: PDF_THEME.inkSoft,
    lineColor: PDF_THEME.hairline,
    lineWidth: 0.45,
    valign: "top" as const,
  } as Partial<Styles>,
  headStyles: {
    fillColor: PDF_THEME.subtle,
    textColor: PDF_THEME.ink,
    fontStyle: "bold" as const,
    fontSize: 7.5,
    lineColor: PDF_THEME.hairline,
    lineWidth: 0.5,
    cellPadding: 5.5,
  } as Partial<Styles>,
  alternateRowStyles: {
    fillColor: [250, 249, 246] as [number, number, number],
  } as Partial<Styles>,
};

/**
 * Adds crisp hairline footers and Page X of Y numbering across every page.
 */
export function applyDocumentFooters(
  doc: jsPDF,
  options: { leftText: string; generatedDate: string }
): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = PDF_LAYOUT.marginX;
  const totalPages = doc.getNumberOfPages();

  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(...PDF_THEME.hairline);
    doc.setLineWidth(0.5);
    doc.line(marginX, pageHeight - 30, pageWidth - marginX, pageHeight - 30);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.1);
    doc.setTextColor(...PDF_THEME.muted);
    doc.text(
      sanitizePdfText(`${options.leftText}  |  Generated ${options.generatedDate}`),
      marginX,
      pageHeight - 17
    );
    doc.setFont("helvetica", "bold");
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 17, {
      align: "right",
    });
  }
}

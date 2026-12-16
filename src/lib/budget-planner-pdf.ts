import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { OriginCountryId } from "@/lib/origin-country-standards";
import {
  COUNTRY_CURRENCY_MAP,
  formatBudgetMoney,
  type BillingCadence,
  type BudgetPlanCalculation,
} from "@/lib/budget-planner-data";

export interface ExportBudgetPdfOptions {
  calc: BudgetPlanCalculation;
  countryId: OriginCountryId;
  cadence: BillingCadence;
  monthlyCapInr: number;
  planTitle: string;
  planSubtitle: string;
}

function sanitizePdfText(input: string): string {
  return input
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
    .replace(/₹/g, "INR ")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getLastTableY(doc: jsPDF, fallbackY: number): number {
  const docWithTable = doc as jsPDF & { lastAutoTable?: { finalY?: number } };
  return docWithTable.lastAutoTable?.finalY ?? fallbackY;
}

export function exportBudgetPlanPdf({
  calc,
  countryId,
  cadence,
  monthlyCapInr,
  planTitle,
  planSubtitle,
}: ExportBudgetPdfOptions): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 36;
  const contentWidth = pageWidth - marginX * 2;
  const generatedDate = new Date().toISOString().slice(0, 10);
  const currencyCfg = COUNTRY_CURRENCY_MAP[countryId] ?? COUNTRY_CURRENCY_MAP.IN;

  const baseLabel =
    calc.base === "personal"
      ? "PERSONAL PLAN"
      : calc.base === "family"
        ? "FAMILY + ADD-ONS PLAN"
        : "CLASS / BATCH PLAN";

  // 1. Header Banner
  doc.setFillColor(11, 14, 12);
  doc.rect(0, 0, pageWidth, 88, "F");

  doc.setFillColor(234, 179, 8);
  doc.rect(0, 86, pageWidth, 3, "F");

  doc.setTextColor(247, 254, 114);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(
    sanitizePdfText(
      `UCHITATVAM NUTRITION BUDGET PLANNER | ${baseLabel} | ${currencyCfg.countryName.toUpperCase()} (${currencyCfg.currencyCode})`
    ),
    marginX,
    28
  );

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text(sanitizePdfText(planTitle), marginX, 50);

  doc.setTextColor(203, 210, 199);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    sanitizePdfText(
      `${planSubtitle} | Billing View: ${cadence.toUpperCase()} | Generated: ${generatedDate}`
    ),
    marginX,
    69
  );

  let cursorY = 108;

  // 2. 4-Column KPI Summary Strip
  const kpiGap = 8;
  const cardWidth = (contentWidth - kpiGap * 3) / 4;
  const cardHeight = 52;

  const monthlyDiffInr = monthlyCapInr - calc.monthlyNetInr;
  const capStatus =
    monthlyDiffInr >= 0
      ? `Under Cap by ${formatBudgetMoney(monthlyDiffInr, countryId, { pdfSafe: true })}`
      : `Over Cap by ${formatBudgetMoney(Math.abs(monthlyDiffInr), countryId, { pdfSafe: true })}`;

  const kpis = [
    {
      label: "DAILY TOTAL",
      value: formatBudgetMoney(calc.dailyNetInr, countryId, { pdfSafe: true }),
      sub: `${calc.headcount} member${calc.headcount > 1 ? "s" : ""} | ${calc.bulkDiscountPct}% bulk off`,
    },
    {
      label: "MONTHLY TOTAL (30D)",
      value: formatBudgetMoney(calc.monthlyNetInr, countryId, { pdfSafe: true }),
      sub: capStatus,
    },
    {
      label: "PER-MEMBER / MONTH",
      value: formatBudgetMoney(calc.perMemberMonthlyInr, countryId, { pdfSafe: true }),
      sub: `${formatBudgetMoney(calc.perMemberDailyInr, countryId, { pdfSafe: true })} / day`,
    },
    {
      label: "DAILY NUTRITION OUTPUT",
      value: `${calc.totalDailyProteinG.toLocaleString()} g Protein`,
      sub: `${calc.totalDailyKcal.toLocaleString()} kcal/day total`,
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = marginX + idx * (cardWidth + kpiGap);
    doc.setFillColor(248, 250, 248);
    doc.setDrawColor(213, 221, 214);
    doc.roundedRect(x, cursorY, cardWidth, cardHeight, 4, 4, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(88, 100, 92);
    doc.text(sanitizePdfText(kpi.label), x + 8, cursorY + 14);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(17, 24, 20);
    doc.text(sanitizePdfText(kpi.value), x + 8, cursorY + 31);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(55, 65, 59);
    doc.text(sanitizePdfText(kpi.sub), x + 8, cursorY + 44, {
      maxWidth: cardWidth - 14,
    });
  });

  cursorY += cardHeight + 18;

  // 3. Cost Allocation by Category
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 20);
  doc.text("1. Food & Logistics Cost Allocation Breakdown", marginX, cursorY);
  cursorY += 8;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    theme: "grid",
    headStyles: {
      fillColor: [18, 24, 21],
      textColor: [247, 254, 114],
      fontStyle: "bold",
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 38, 33],
      cellPadding: 5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 248],
    },
    head: [["Budget Category", "Share %", "Daily Cost", "Weekly Cost", "Monthly Cost (30d)"]],
    body: calc.categories.map((cat) => [
      sanitizePdfText(cat.label),
      `${cat.sharePct}%`,
      formatBudgetMoney(cat.dailyInr, countryId, { pdfSafe: true }),
      formatBudgetMoney(cat.dailyInr * 7, countryId, { pdfSafe: true }),
      formatBudgetMoney(cat.monthlyInr, countryId, { pdfSafe: true }),
    ]),
  });

  cursorY = getLastTableY(doc, cursorY + 90) + 18;

  // 4. Member / Group / Add-on Ledger Table
  if (cursorY > pageHeight - 160) {
    doc.addPage();
    cursorY = 42;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 20);
  doc.text(
    sanitizePdfText(
      calc.base === "family"
        ? "2. Family Members & Add-On Breakdown"
        : calc.base === "batch"
          ? "2. Batch Cohorts, Member Splits & Add-On Breakdown"
          : "2. Personal Meal Plan & Selected Add-Ons"
    ),
    marginX,
    cursorY
  );
  cursorY += 8;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    theme: "grid",
    headStyles: {
      fillColor: [18, 24, 21],
      textColor: [247, 254, 114],
      fontStyle: "bold",
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8.2,
      textColor: [30, 38, 33],
      cellPadding: 5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 248],
    },
    head: [["Line Item / Member", "Details", "Members", "Daily Nutrition", "Daily Cost", "Monthly Cost"]],
    body: calc.lineItems.map((item) => [
      sanitizePdfText(item.title),
      sanitizePdfText(item.subtitle),
      String(item.membersRepresented),
      `${item.dailyKcal.toLocaleString()} kcal | ${item.dailyProteinG}g P`,
      formatBudgetMoney(item.dailyInr, countryId, { pdfSafe: true }),
      formatBudgetMoney(item.monthlyInr, countryId, { pdfSafe: true }),
    ]),
  });

  cursorY = getLastTableY(doc, cursorY + 90) + 18;

  // 5. Optimization & Procurement Note
  if (cursorY > pageHeight - 90) {
    doc.addPage();
    cursorY = 42;
  }

  doc.setFillColor(254, 249, 195);
  doc.setDrawColor(212, 195, 0);
  doc.roundedRect(marginX, cursorY, contentWidth, 56, 4, 4, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(133, 77, 14);
  doc.text("Budget Efficiency & Procurement Insight", marginX + 12, cursorY + 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(30, 38, 33);
  doc.text(sanitizePdfText(calc.optimizationTip), marginX + 12, cursorY + 34, {
    maxWidth: contentWidth - 24,
  });

  // Page Footers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(110, 120, 114);
    doc.text(
      `Uchitatvam Nutrition Budget Planner | Currency: ${currencyCfg.currencyCode} | Generated ${generatedDate}`,
      marginX,
      pageHeight - 20
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX - 52, pageHeight - 20);
  }

  const filename = `uchitatvam-budget-planner-${calc.base}-${countryId.toLowerCase()}.pdf`;
  doc.save(filename);
}

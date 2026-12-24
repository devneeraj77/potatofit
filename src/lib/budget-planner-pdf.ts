import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { OriginCountryId } from "@/lib/origin-country-standards";
import {
  COUNTRY_CURRENCY_MAP,
  formatBudgetMoney,
  type BillingCadence,
  type BudgetPlanCalculation,
  type FamilyMember,
} from "@/lib/budget-planner-data";
import { summarizeHouseholdNutrition } from "@/lib/member-nutrition";
import type { AiBudgetOptimizationPlan } from "@/lib/budget-ai-types";
import {
  BENTO_TABLE_STYLES,
  PDF_LAYOUT,
  PDF_THEME,
  applyDocumentFooters,
  drawBentoKpiRow,
  drawCalloutBox,
  drawContinuationHeader,
  drawEditorialHeader,
  drawSectionHeading,
  drawStackedRatioBar,
  getLastTableY,
  sanitizePdfText,
} from "@/lib/pdf-theme";

export interface ExportBudgetPdfOptions {
  calc: BudgetPlanCalculation;
  countryId: OriginCountryId;
  cadence: BillingCadence;
  monthlyCapInr: number;
  planTitle: string;
  planSubtitle: string;
  aiPlan?: AiBudgetOptimizationPlan | null;
  familyMembers?: FamilyMember[];
}

const SLICE_PALETTE: [number, number, number][] = [
  PDF_THEME.ink,
  PDF_THEME.accent,
  PDF_THEME.sage,
  PDF_THEME.taupe,
  PDF_THEME.slate,
  [184, 174, 160],
];

export function exportBudgetPlanPdf({
  calc,
  countryId,
  cadence,
  monthlyCapInr,
  planTitle,
  planSubtitle,
  aiPlan,
  familyMembers,
}: ExportBudgetPdfOptions): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4",
  });

  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = PDF_LAYOUT.marginX;
  const generatedDate = new Date().toISOString().slice(0, 10);
  const currencyCfg = COUNTRY_CURRENCY_MAP[countryId] ?? COUNTRY_CURRENCY_MAP.IN;

  const fmt = (inr: number) => formatBudgetMoney(inr, countryId, { pdfSafe: true });

  const baseLabel =
    calc.base === "personal"
      ? "Personal Plan"
      : calc.base === "family"
        ? "Family + Add-Ons"
        : "Class / Batch Plan";

  const annualNetInr = calc.monthlyNetInr * 12;
  const monthlyGrossInr = calc.dailyGrossInr * 30;
  const monthlyDiscountInr = calc.dailyDiscountInr * 30;
  const monthlyDiffInr = monthlyCapInr - calc.monthlyNetInr;
  const isUnderCap = monthlyDiffInr >= 0;
  const costPer10gProteinInr =
    calc.totalDailyProteinG > 0 ? (calc.dailyNetInr / calc.totalDailyProteinG) * 10 : 0;
  const costPer1000KcalInr =
    calc.totalDailyKcal > 0 ? (calc.dailyNetInr / calc.totalDailyKcal) * 1000 : 0;

  // 1. EDITORIAL HEADER
  let cursorY = drawEditorialHeader(doc, {
    eyebrow: `Nutrition Budget Report · ${baseLabel}`,
    title: planTitle,
    subtitle: `${planSubtitle}  |  Tier: ${calc.tierBadgeLabel}`,
    meta: [
      { label: "Plan Scope", value: `${calc.headcount} member${calc.headcount > 1 ? "s" : ""}` },
      { label: "Region / Currency", value: `${currencyCfg.countryName} (${currencyCfg.currencyCode})` },
      { label: "Billing View", value: cadence.charAt(0).toUpperCase() + cadence.slice(1) },
      { label: "Generated", value: generatedDate },
    ],
  });

  // 2. 4-COLUMN GAP-FREE BENTO KPI STRIP
  cursorY = drawBentoKpiRow(doc, cursorY, [
    {
      label: "Daily Net Spend",
      value: fmt(calc.dailyNetInr),
      sub: `${fmt(calc.perMemberDailyInr)} / member / day`,
    },
    {
      label: "Monthly Total (30d)",
      value: fmt(calc.monthlyNetInr),
      sub: isUnderCap
        ? `Under cap by ${fmt(monthlyDiffInr)}`
        : `Over cap by ${fmt(Math.abs(monthlyDiffInr))}`,
      tone: isUnderCap ? "sage" : "accent",
    },
    {
      label: "Per-Member / Month",
      value: fmt(calc.perMemberMonthlyInr),
      sub: `${calc.bulkDiscountPct}% bulk / shared savings`,
    },
    {
      label: "Daily Output",
      value: `${calc.totalDailyProteinG.toLocaleString()} g P`,
      sub: `${calc.totalDailyKcal.toLocaleString()} kcal | ${fmt(costPer10gProteinInr)}/10g P`,
    },
  ]);

  cursorY += 20;

  // 3. SECTION 01 — COST ALLOCATION BREAKDOWN + BAR CHART
  cursorY = drawSectionHeading(
    doc,
    cursorY,
    "01",
    "Food & Logistics Cost Allocation",
    `Currency: ${currencyCfg.currencyCode}`
  );

  if (calc.categories.length > 0) {
    cursorY = drawStackedRatioBar(
      doc,
      cursorY,
      calc.categories.slice(0, 6).map((c, idx) => ({
        label: c.label.split(",")[0].split("&")[0].trim(),
        pct: c.sharePct,
        color: SLICE_PALETTE[idx % SLICE_PALETTE.length],
      })),
      "Proportional Spend Distribution"
    );
    cursorY += 6;
  }

  autoTable(doc, {
    ...BENTO_TABLE_STYLES,
    startY: cursorY,
    margin: { left: marginX, right: marginX, bottom: PDF_LAYOUT.bottomMargin },
    head: [
      ["Budget Category", "Share", "Daily", "Weekly (7d)", "Monthly (30d)", "Annual (12m)"],
    ],
    body: calc.categories.map((cat) => [
      sanitizePdfText(cat.label),
      `${cat.sharePct}%`,
      fmt(cat.dailyInr),
      fmt(cat.dailyInr * 7),
      fmt(cat.monthlyInr),
      fmt(cat.monthlyInr * 12),
    ]),
    foot: [
      [
        "TOTAL NET ALLOCATION",
        "100%",
        fmt(calc.dailyNetInr),
        fmt(calc.weeklyNetInr),
        fmt(calc.monthlyNetInr),
        fmt(annualNetInr),
      ],
    ],
    footStyles: {
      fillColor: PDF_THEME.canvas,
      textColor: PDF_THEME.ink,
      fontStyle: "bold",
      fontSize: 7.8,
      lineColor: PDF_THEME.hairline,
      lineWidth: 0.5,
    },
    columnStyles: {
      0: { fontStyle: "bold", textColor: PDF_THEME.ink },
      1: { halign: "right" },
      2: { halign: "right" },
      3: { halign: "right" },
      4: { halign: "right", fontStyle: "bold" },
      5: { halign: "right" },
    },
  });

  cursorY = getLastTableY(doc, cursorY + 100) + 18;

  // 4. SECTION 02 — BUDGET CAP, SAVINGS & EFFICIENCY LEDGER
  if (cursorY > pageHeight - 170) {
    doc.addPage();
    cursorY = drawContinuationHeader(doc, `Budget Report · ${planTitle}`);
  }

  cursorY = drawSectionHeading(
    doc,
    cursorY,
    "02",
    "Cap Compliance, Savings & Protein Efficiency",
    isUnderCap ? "Within Target Cap" : "Above Target Cap"
  );

  autoTable(doc, {
    ...BENTO_TABLE_STYLES,
    startY: cursorY,
    margin: { left: marginX, right: marginX, bottom: PDF_LAYOUT.bottomMargin },
    head: [["Budget Metric", "Value", "Nutrition & Efficiency Metric", "Value"]],
    body: [
      [
        "Manual Monthly Target Cap",
        fmt(monthlyCapInr),
        "Total Daily Protein Output",
        `${calc.totalDailyProteinG.toLocaleString()} g / day`,
      ],
      [
        "Gross Monthly Baseline",
        fmt(monthlyGrossInr),
        "Total Daily Energy Output",
        `${calc.totalDailyKcal.toLocaleString()} kcal / day`,
      ],
      [
        `Bulk / Shared Discount (${calc.bulkDiscountPct}%)`,
        `- ${fmt(monthlyDiscountInr)}`,
        "Cost per 10g Protein",
        fmt(costPer10gProteinInr),
      ],
      [
        "Net Monthly Projected Spend",
        fmt(calc.monthlyNetInr),
        "Cost per 1,000 kcal",
        fmt(costPer1000KcalInr),
      ],
      [
        isUnderCap ? "Monthly Budget Headroom" : "Monthly Budget Overage",
        fmt(Math.abs(monthlyDiffInr)),
        "Annualized Projected Spend",
        fmt(annualNetInr),
      ],
    ],
    columnStyles: {
      0: { fontStyle: "bold", fillColor: PDF_THEME.canvas, cellWidth: 148 },
      1: { halign: "right", fontStyle: "bold", textColor: PDF_THEME.ink },
      2: { fontStyle: "bold", fillColor: PDF_THEME.canvas, cellWidth: 148 },
      3: { halign: "right", fontStyle: "bold", textColor: PDF_THEME.ink },
    },
  });

  cursorY = getLastTableY(doc, cursorY + 95) + 18;

  // 5. SECTION 03 — MEMBER / COHORT / ADD-ON LEDGER
  if (cursorY > pageHeight - 160) {
    doc.addPage();
    cursorY = drawContinuationHeader(doc, `Budget Report · ${planTitle}`);
  }

  const ledgerTitle =
    calc.base === "family"
      ? "Family Members & Add-On Ledger"
      : calc.base === "batch"
        ? "Batch Cohorts, Splits & Add-On Ledger"
        : "Personal Meal Plan & Add-On Ledger";

  cursorY = drawSectionHeading(
    doc,
    cursorY,
    "03",
    ledgerTitle,
    `${calc.lineItems.length} line item${calc.lineItems.length === 1 ? "" : "s"}`
  );

  autoTable(doc, {
    ...BENTO_TABLE_STYLES,
    startY: cursorY,
    margin: { left: marginX, right: marginX, bottom: PDF_LAYOUT.bottomMargin },
    head: [
      ["Line Item / Member", "Details", "Qty", "Daily Nutrition", "Daily Cost", "Monthly (30d)"],
    ],
    body: calc.lineItems.map((item) => [
      sanitizePdfText(item.title),
      sanitizePdfText(item.subtitle),
      String(item.membersRepresented),
      `${item.dailyKcal.toLocaleString()} kcal | ${item.dailyProteinG}g P`,
      fmt(item.dailyInr),
      fmt(item.monthlyInr),
    ]),
    columnStyles: {
      0: { fontStyle: "bold", textColor: PDF_THEME.ink, cellWidth: 105 },
      2: { halign: "center", cellWidth: 28 },
      4: { halign: "right" },
      5: { halign: "right", fontStyle: "bold" },
    },
  });

  cursorY = getLastTableY(doc, cursorY + 90) + 16;

  // 6. SECTION 04 — PROCUREMENT & EFFICIENCY INSIGHT
  if (cursorY > pageHeight - 105) {
    doc.addPage();
    cursorY = drawContinuationHeader(doc, `Budget Report · ${planTitle}`);
  }

  cursorY = drawSectionHeading(doc, cursorY, "04", "Procurement & Efficiency Guidance");
  cursorY = drawCalloutBox(doc, cursorY, {
    label: "Key Optimization Recommendation",
    body: calc.optimizationTip,
    tone: isUnderCap ? "sage" : "accent",
  });
  cursorY += 18;

  // 7. SECTION 05 — HOUSEHOLD BODY FIXTURES & NUTRIENT-RICH FOODS (FAMILY MODE)
  let nextSectionNum = 5;
  if (calc.base === "family" && familyMembers && familyMembers.length > 0) {
    const household = summarizeHouseholdNutrition(familyMembers, countryId);
    if (cursorY > pageHeight - 190) {
      doc.addPage();
      cursorY = drawContinuationHeader(doc, `Budget Report · Member Body Needs`);
    }

    cursorY = drawSectionHeading(
      doc,
      cursorY,
      String(nextSectionNum).padStart(2, "0"),
      "Member Body Fixtures & Nutrient-Rich Foods",
      `${household.totalDailyKcal.toLocaleString()} kcal · ${household.totalDailyProteinG}g P · ${household.totalDailyWaterL} L water/day`
    );
    nextSectionNum += 1;

    autoTable(doc, {
      ...BENTO_TABLE_STYLES,
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: PDF_LAYOUT.bottomMargin },
      styles: {
        ...BENTO_TABLE_STYLES.styles,
        fontSize: 7.5,
        cellPadding: 4.5,
      },
      head: [
        ["Member", "Age / Sex", "Height / Weight", "BMI & Band", "Energy", "P / C / F", "Water"],
      ],
      body: household.memberNotes.map((note) => [
        sanitizePdfText(note.memberName),
        `${note.fixture.age} yrs / ${note.fixture.gender === "male" ? "M" : "F"}`,
        `${note.fixture.heightCm} cm / ${note.fixture.weightKg} kg`,
        sanitizePdfText(`${note.body.bmi.toFixed(1)} (${note.body.bmiStatus})`),
        `${note.body.targetKcal.toLocaleString()} kcal`,
        `${note.body.proteinG}g / ${note.body.carbsG}g / ${note.body.fatsG}g`,
        `${note.body.waterL} L`,
      ]),
      columnStyles: {
        0: { fontStyle: "bold", textColor: PDF_THEME.ink, cellWidth: 96 },
        4: { halign: "right" },
        5: { halign: "right" },
        6: { halign: "right" },
      },
    });

    cursorY = getLastTableY(doc, cursorY + 70) + 12;

    if (cursorY > pageHeight - 150) {
      doc.addPage();
      cursorY = drawContinuationHeader(doc, `Budget Report · Nutrient-Rich Foods`);
    }

    autoTable(doc, {
      ...BENTO_TABLE_STYLES,
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: PDF_LAYOUT.bottomMargin },
      styles: {
        ...BENTO_TABLE_STYLES.styles,
        fontSize: 7.4,
        cellPadding: 4.5,
      },
      head: [["Member", "Priority Nutrients (Daily Target)", "Recommended Nutrient-Rich Foods"]],
      body: household.memberNotes.map((note) => [
        sanitizePdfText(note.memberName),
        sanitizePdfText(
          note.priorityNutrients
            .slice(0, 4)
            .map((p) => `${p.name}: ${p.dailyTarget}`)
            .join(" | ")
        ),
        sanitizePdfText(note.nutrientRichFoods.map((f) => `${f.food} (${f.focusTag})`).join(" | ")),
      ]),
      columnStyles: {
        0: { fontStyle: "bold", textColor: PDF_THEME.ink, cellWidth: 94 },
        1: { cellWidth: 196 },
      },
    });

    cursorY = getLastTableY(doc, cursorY + 60) + 18;
  }

  // 8. OPTIONAL ACTIVE AI OPTIMIZATION STRATEGY
  if (aiPlan) {
    if (cursorY > pageHeight - 220) {
      doc.addPage();
      cursorY = drawContinuationHeader(doc, `Budget Report · Optimization Strategy`);
    }

    cursorY = drawSectionHeading(
      doc,
      cursorY,
      String(nextSectionNum).padStart(2, "0"),
      "Optimized Budget Strategy & Action Plan",
      `${aiPlan.projectedMonthlySavingsPct}% projected reduction`
    );

    cursorY = drawCalloutBox(doc, cursorY, {
      label: aiPlan.strategyHeadline,
      body: [
        aiPlan.strategySummary,
        `Baseline: ${fmt(aiPlan.baselineMonthlyInr)}/mo -> Projected: ${fmt(
          aiPlan.projectedMonthlyInr
        )}/mo  |  Output: ${aiPlan.projectedDailyProteinG}g Protein & ${aiPlan.projectedDailyKcal.toLocaleString()} kcal/day  |  Status: ${
          aiPlan.fitsTargetCap ? "Fits Target Cap" : "Near Target Cap"
        }`,
      ],
      tone: aiPlan.fitsTargetCap ? "sage" : "accent",
    });
    cursorY += 12;

    if (aiPlan.smartSwaps.length > 0) {
      autoTable(doc, {
        ...BENTO_TABLE_STYLES,
        startY: cursorY,
        margin: { left: marginX, right: marginX, bottom: PDF_LAYOUT.bottomMargin },
        head: [["Replace Item", "Recommended Swap", "Nutrition Benefit", "Estimated Savings"]],
        body: aiPlan.smartSwaps.map((s) => [
          sanitizePdfText(s.replaceItem),
          sanitizePdfText(s.useInstead),
          sanitizePdfText(s.nutritionBenefit),
          sanitizePdfText(s.estimatedSavingsNote),
        ]),
        columnStyles: {
          1: { fontStyle: "bold", textColor: PDF_THEME.ink },
        },
      });
      cursorY = getLastTableY(doc, cursorY + 60) + 12;
    }

    if (aiPlan.memberAdjustments.length > 0) {
      if (cursorY > pageHeight - 130) {
        doc.addPage();
        cursorY = drawContinuationHeader(doc, `Budget Report · Optimization Strategy`);
      }
      autoTable(doc, {
        ...BENTO_TABLE_STYLES,
        startY: cursorY,
        margin: { left: marginX, right: marginX, bottom: PDF_LAYOUT.bottomMargin },
        head: [["Target Member / Cohort", "Adjustment", "Rationale"]],
        body: aiPlan.memberAdjustments.map((m) => [
          sanitizePdfText(m.targetLabel),
          sanitizePdfText(m.changeSummary),
          sanitizePdfText(m.reason),
        ]),
        columnStyles: {
          0: { fontStyle: "bold", textColor: PDF_THEME.ink, cellWidth: 112 },
        },
      });
      cursorY = getLastTableY(doc, cursorY + 50) + 12;
    }

    if (aiPlan.weeklyActionChecklist.length > 0) {
      if (cursorY > pageHeight - 110) {
        doc.addPage();
        cursorY = drawContinuationHeader(doc, `Budget Report · Weekly Checklist`);
      }
      drawCalloutBox(doc, cursorY, {
        label: "Weekly Procurement & Prep Checklist",
        body: aiPlan.weeklyActionChecklist.map(
          (step, i) => `${String(i + 1).padStart(2, "0")}. ${step}`
        ),
        tone: "neutral",
      });
    }
  }

  applyDocumentFooters(doc, {
    leftText: `Uchitatvam Precision Nutrition Budget Planner  |  ${currencyCfg.currencyCode}  |  Informational estimate based on regional staple pricing`,
    generatedDate,
  });

  const filename = `uchitatvam-budget-planner-${calc.base}-${countryId.toLowerCase()}.pdf`;
  doc.save(filename);
}

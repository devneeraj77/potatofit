import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type {
  BalancedDietAgePlan,
  DietPreference,
  SexViewMode,
} from "@/lib/balanced-diet-data";
import {
  getFoodSourcesForPreference,
  type BiologicalGender,
  type BodyNutritionResult,
  type UnitSystem,
} from "@/lib/body-nutrition-calculator";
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

export interface PersonalNutritionPdfSnapshot {
  gender: BiologicalGender;
  age: number;
  heightSummary: string;
  weightSummary: string;
  originCountryName: string;
  originAuthority: string;
  bmiStandardLabel: string;
  unitSystem: UnitSystem;
  activityLabel: string;
  goalLabel: string;
  idealRangeLabel: string;
  bmiDeltaText: string;
  result: BodyNutritionResult;
}

export interface ExportBalancedDietPdfOptions {
  plan: BalancedDietAgePlan;
  dietPref: DietPreference;
  sexView: SexViewMode;
  personal?: PersonalNutritionPdfSnapshot | null;
}

export function exportBalancedDietPdf({
  plan,
  dietPref,
  sexView,
  personal,
}: ExportBalancedDietPdfOptions): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4",
  });

  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = PDF_LAYOUT.marginX;
  const generatedDate = new Date().toISOString().slice(0, 10);
  const dietLabel =
    dietPref === "veg" ? "Vegetarian (Sattvic)" : "Eggetarian / Clean Non-Veg";
  const sexViewLabel =
    sexView === "both" ? "Male & Female" : sexView === "male" ? "Male Only" : "Female Only";

  const showMale = sexView === "both" || sexView === "male";
  const showFemale = sexView === "both" || sexView === "female";

  // 1. EDITORIAL HEADER
  let cursorY = drawEditorialHeader(doc, {
    eyebrow: `${plan.sanskrit} · ${plan.ageRange}`,
    title: "Balanced Diet & Full-Body Nutrition Report",
    subtitle: `${plan.english}  |  WHO / DRI Reference Blueprint & Indian Whole-Food Execution`,
    meta: [
      { label: "Life Stage", value: `${plan.sanskrit} (${plan.ageRange})` },
      { label: "Diet Style", value: dietLabel },
      { label: "Profile View", value: sexViewLabel },
      { label: "Generated", value: generatedDate },
    ],
  });

  // 2. 4-COLUMN GAP-FREE BENTO KPI STRIP
  if (personal) {
    const { result } = personal;
    cursorY = drawBentoKpiRow(doc, cursorY, [
      {
        label: "Daily Energy",
        value: `${result.targetKcal.toLocaleString()} kcal`,
        sub: `${result.targetKj.toLocaleString()} kJ | BMR ${result.bmrKcal} kcal`,
        tone: "accent",
      },
      {
        label: "Protein & Macros",
        value: `${result.proteinG} g Protein`,
        sub: `C ${result.carbsG}g | F ${result.fatsG}g | Fiber ${result.fiberG}g`,
      },
      {
        label: "Daily Hydration",
        value:
          personal.unitSystem === "imperial"
            ? `${result.waterFlOz} fl oz`
            : `${result.waterL} L / day`,
        sub:
          personal.unitSystem === "imperial"
            ? `${result.waterCups} cups (${result.waterL} L)`
            : `${result.waterMl.toLocaleString()} mL (${result.waterGlasses} glasses)`,
        tone: "sage",
      },
      {
        label: "BMI & Healthy Band",
        value: `${result.bmi.toFixed(1)} kg/m2`,
        sub: `${result.bmiStatus} | ${personal.idealRangeLabel}`,
      },
    ]);
  } else {
    const primary = showMale ? plan.male : plan.female;
    cursorY = drawBentoKpiRow(doc, cursorY, [
      {
        label: showMale ? "Male Energy Target" : "Female Energy Target",
        value: `${primary.dailyKcal.toLocaleString()} kcal`,
        sub: `${primary.proteinG}g Protein | ${primary.carbsG}g Carbs`,
        tone: "accent",
      },
      {
        label: "Healthy Fats & Fiber",
        value: `${primary.fatsG} g Fats`,
        sub: `${primary.fiberG} g Dietary Fiber / day`,
      },
      {
        label: "Daily Hydration",
        value: `${primary.waterL} L / day`,
        sub: "Spread evenly across waking hours",
        tone: "sage",
      },
      {
        label: "Bone & Blood Minerals",
        value: `${primary.calciumMg} mg Ca`,
        sub: `Iron ${primary.ironMg} mg / day target`,
      },
    ]);
  }

  cursorY += 20;

  // 3. SECTION 01 — PERSONAL BIOMETRIC PROFILE (WHEN AVAILABLE)
  if (personal) {
    const { result } = personal;
    cursorY = drawSectionHeading(
      doc,
      cursorY,
      "01",
      "Personal Body Profile & Regional Clinical Standard",
      `${personal.originCountryName}`
    );

    autoTable(doc, {
      ...BENTO_TABLE_STYLES,
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: PDF_LAYOUT.bottomMargin },
      head: [["Biometric Metric", "Personal Value", "Standard & Context", "Value"]],
      body: [
        [
          "Gender & Age",
          sanitizePdfText(
            `${personal.gender === "male" ? "Male" : "Female"}, ${personal.age} yrs (${result.epochLabel})`
          ),
          "Origin Country",
          sanitizePdfText(`${personal.originCountryName} (${personal.originAuthority})`),
        ],
        [
          "Height & Weight",
          sanitizePdfText(`${personal.heightSummary} | ${personal.weightSummary}`),
          "Clinical BMI Scale",
          sanitizePdfText(personal.bmiStandardLabel),
        ],
        [
          "Activity & Goal",
          sanitizePdfText(`${personal.activityLabel} | ${personal.goalLabel}`),
          "BMI Delta",
          sanitizePdfText(personal.bmiDeltaText),
        ],
        [
          "Ideal Weight Band",
          sanitizePdfText(personal.idealRangeLabel),
          "Unit Standard",
          personal.unitSystem === "imperial"
            ? "US/UK Imperial (ft/in, lb, fl oz)"
            : "SI Metric (cm, kg, L, kJ)",
        ],
        [
          "Macro Energy Split",
          sanitizePdfText(
            `P ${result.macroSplitPct.protein}% | C ${result.macroSplitPct.carbs}% | F ${result.macroSplitPct.fats}%`
          ),
          "BMR (Resting Burn)",
          `${result.bmrKcal.toLocaleString()} kcal / day`,
        ],
      ],
      columnStyles: {
        0: { fontStyle: "bold", fillColor: PDF_THEME.canvas, cellWidth: 102 },
        2: { fontStyle: "bold", fillColor: PDF_THEME.canvas, cellWidth: 102 },
      },
    });

    cursorY = getLastTableY(doc, cursorY + 95) + 12;

    cursorY = drawStackedRatioBar(
      doc,
      cursorY,
      [
        { label: "Protein", pct: result.macroSplitPct.protein, color: PDF_THEME.accent },
        { label: "Complex Carbs", pct: result.macroSplitPct.carbs, color: PDF_THEME.ink },
        { label: "Healthy Fats", pct: result.macroSplitPct.fats, color: PDF_THEME.sage },
      ],
      "Personalized Macro Energy Distribution"
    );

    cursorY += 12;
  }

  // 4. LIFE-STAGE DAILY NUTRITIONAL TARGETS & PLATE RATIO
  if (cursorY > pageHeight - 175) {
    doc.addPage();
    cursorY = drawContinuationHeader(doc, `Balanced Diet · ${plan.sanskrit} (${plan.ageRange})`);
  }

  const stageSectionNum = personal ? "02" : "01";
  cursorY = drawSectionHeading(
    doc,
    cursorY,
    stageSectionNum,
    `${plan.sanskrit} (${plan.english}, ${plan.ageRange}) — Daily Targets`,
    "Reference Ranges"
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(...PDF_THEME.inkSoft);
  const summaryLines = doc.splitTextToSize(
    sanitizePdfText(plan.summary),
    doc.internal.pageSize.getWidth() - marginX * 2
  ) as string[];
  doc.text(summaryLines, marginX, cursorY);
  cursorY += summaryLines.length * 10.5 + 8;

  cursorY = drawStackedRatioBar(
    doc,
    cursorY,
    [
      { label: "Vegetables & Fruit", pct: plan.plateRatio.vegetablesFruitsPct, color: PDF_THEME.sage },
      { label: "Whole Grains", pct: plan.plateRatio.wholeGrainsPct, color: PDF_THEME.taupe },
      { label: "Protein Sources", pct: plan.plateRatio.proteinPct, color: PDF_THEME.accent },
      { label: "Healthy Fats", pct: plan.plateRatio.healthyFatsPct, color: PDF_THEME.ink },
    ],
    "Recommended Balanced Plate Proportion"
  );
  cursorY += 6;

  const targetHead = [
    "Profile",
    "Calories",
    "Protein",
    "Carbs",
    "Fats",
    "Fiber",
    "Water",
    "Calcium",
    "Iron",
    "Priority Micronutrients",
  ];
  const targetRows: string[][] = [];
  if (showMale) {
    targetRows.push([
      "Male",
      `${plan.male.dailyKcal.toLocaleString()} kcal`,
      `${plan.male.proteinG} g`,
      `${plan.male.carbsG} g`,
      `${plan.male.fatsG} g`,
      `${plan.male.fiberG} g`,
      `${plan.male.waterL} L`,
      `${plan.male.calciumMg} mg`,
      `${plan.male.ironMg} mg`,
      sanitizePdfText(plan.male.keyMicronutrients),
    ]);
  }
  if (showFemale) {
    targetRows.push([
      "Female",
      `${plan.female.dailyKcal.toLocaleString()} kcal`,
      `${plan.female.proteinG} g`,
      `${plan.female.carbsG} g`,
      `${plan.female.fatsG} g`,
      `${plan.female.fiberG} g`,
      `${plan.female.waterL} L`,
      `${plan.female.calciumMg} mg`,
      `${plan.female.ironMg} mg`,
      sanitizePdfText(plan.female.keyMicronutrients),
    ]);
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
    head: [targetHead],
    body: targetRows,
    columnStyles: {
      0: { fontStyle: "bold", fillColor: PDF_THEME.canvas, textColor: PDF_THEME.ink },
    },
  });

  cursorY = getLastTableY(doc, cursorY + 60) + 18;

  // 5. FULL-DAY 6-MEAL BALANCED BLUEPRINT
  if (cursorY > pageHeight - 230) {
    doc.addPage();
    cursorY = drawContinuationHeader(doc, `Balanced Diet · Daily Meal Blueprint`);
  }

  const mealSectionNum = personal ? "03" : "02";
  cursorY = drawSectionHeading(
    doc,
    cursorY,
    mealSectionNum,
    `Full-Day 6-Meal Balanced Blueprint`,
    dietLabel
  );

  const mealHead = ["Time & Slot", "Balanced Meal Composition"];
  if (showMale) mealHead.push("Male Portion & Macros");
  if (showFemale) mealHead.push("Female Portion & Macros");

  let totalMaleKcal = 0;
  let totalMaleProtein = 0;
  let totalFemaleKcal = 0;
  let totalFemaleProtein = 0;

  const mealBody = plan.meals.map((meal, index) => {
    totalMaleKcal += meal.maleKcal;
    totalMaleProtein += meal.maleProteinG;
    totalFemaleKcal += meal.femaleKcal;
    totalFemaleProtein += meal.femaleProteinG;

    const dish = dietPref === "veg" ? meal.vegMeal : meal.nonVegMeal;
    const row = [
      sanitizePdfText(
        `${String(index + 1).padStart(2, "0")}. ${meal.timing}\n${meal.slotName}\n(${meal.plateRole})`
      ),
      sanitizePdfText(dish),
    ];
    if (showMale) {
      row.push(
        sanitizePdfText(
          `${meal.malePortion}\n[${meal.maleKcal} kcal | ${meal.maleProteinG}g P]`
        )
      );
    }
    if (showFemale) {
      row.push(
        sanitizePdfText(
          `${meal.femalePortion}\n[${meal.femaleKcal} kcal | ${meal.femaleProteinG}g P]`
        )
      );
    }
    return row;
  });

  const mealFootRow = ["DAILY TOTAL", `${plan.meals.length} balanced meal slots`];
  if (showMale) {
    mealFootRow.push(`${totalMaleKcal.toLocaleString()} kcal | ${totalMaleProtein}g P`);
  }
  if (showFemale) {
    mealFootRow.push(`${totalFemaleKcal.toLocaleString()} kcal | ${totalFemaleProtein}g P`);
  }

  autoTable(doc, {
    ...BENTO_TABLE_STYLES,
    startY: cursorY,
    margin: { left: marginX, right: marginX, bottom: PDF_LAYOUT.bottomMargin },
    head: [mealHead],
    body: mealBody,
    foot: [mealFootRow],
    footStyles: {
      fillColor: PDF_THEME.canvas,
      textColor: PDF_THEME.ink,
      fontStyle: "bold",
      fontSize: 7.8,
      lineColor: PDF_THEME.hairline,
      lineWidth: 0.5,
    },
    columnStyles: {
      0: { fontStyle: "bold", textColor: PDF_THEME.ink, cellWidth: 108 },
    },
  });

  cursorY = getLastTableY(doc, cursorY + 140) + 18;

  // 6. KEY EXECUTION RULES
  if (cursorY > pageHeight - 130) {
    doc.addPage();
    cursorY = drawContinuationHeader(doc, `Balanced Diet · Execution Rules`);
  }

  const rulesSectionNum = personal ? "04" : "03";
  cursorY = drawSectionHeading(
    doc,
    cursorY,
    rulesSectionNum,
    `Key Execution Rules & Hydration Protocol`,
    `${plan.sanskrit} (${plan.ageRange})`
  );

  cursorY = drawCalloutBox(doc, cursorY, {
    label: "Daily Adherence Checklist",
    body: plan.universalRules.map((rule, i) => `${String(i + 1).padStart(2, "0")}. ${rule}`),
    tone: "neutral",
  });

  cursorY += 14;

  // 7. COMPLETE 34-NUTRIENT DAILY REQUIREMENTS (WHO / DRI)
  if (personal && personal.result.nutrients.length > 0) {
    doc.addPage();
    cursorY = drawContinuationHeader(
      doc,
      `Balanced Diet · All ${personal.result.nutrients.length} WHO / DRI Nutrients`
    );

    cursorY = drawSectionHeading(
      doc,
      cursorY,
      "05",
      `Complete Daily Body Requirements (${personal.result.nutrients.length} Nutrients)`,
      `${personal.gender === "male" ? "Male" : "Female"} · ${personal.age} yrs`
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...PDF_THEME.muted);
    doc.text(
      sanitizePdfText(
        `Calibrated for ${personal.heightSummary}, ${personal.weightSummary} (${personal.originCountryName} / ${personal.originAuthority})  |  Whole-Food Sources: ${dietLabel}`
      ),
      marginX,
      cursorY
    );
    cursorY += 10;

    const categoryLabels: Record<string, string> = {
      macros: "Macro",
      vitamins: "Vitamin",
      minerals: "Mineral",
      hydration: "Hydration",
    };

    const nutrientRows = personal.result.nutrients.map((item) => [
      categoryLabels[item.category] ?? item.category,
      sanitizePdfText(item.note ? `${item.name}\n(${item.note})` : item.name),
      sanitizePdfText(`${item.amount} ${item.unit}`),
      sanitizePdfText(item.bodyFunction),
      sanitizePdfText(getFoodSourcesForPreference(item, dietPref)),
    ]);

    autoTable(doc, {
      ...BENTO_TABLE_STYLES,
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: PDF_LAYOUT.bottomMargin, top: 44 },
      styles: {
        ...BENTO_TABLE_STYLES.styles,
        fontSize: 7.3,
        cellPadding: 4,
      },
      didDrawPage: (data) => {
        if (data.pageNumber > 1 && data.cursor?.y !== undefined) {
          drawContinuationHeader(
            doc,
            `Balanced Diet · All ${personal.result.nutrients.length} WHO / DRI Nutrients`
          );
        }
      },
      head: [
        ["Group", "Nutrient", "Daily Need", "Role in Body", "Whole-Food Sources"],
      ],
      body: nutrientRows,
      columnStyles: {
        0: { fontStyle: "bold", textColor: PDF_THEME.accent, cellWidth: 46 },
        1: { fontStyle: "bold", textColor: PDF_THEME.ink, cellWidth: 96 },
        2: { fontStyle: "bold", textColor: PDF_THEME.ink, cellWidth: 74 },
        3: { cellWidth: 146 },
      },
    });
  }

  // Soft informational disclaimer box if room remains on final page
  const finalY = getLastTableY(doc, cursorY) + 14;
  if (finalY < pageHeight - 92) {
    drawCalloutBox(doc, finalY, {
      label: "Clinical Reference Notice",
      body: "Values represent population-level WHO / ICMR-NIN / DRI reference estimates for educational meal planning. Consult a registered dietitian or physician for clinical conditions, pregnancy, or therapeutic nutrition.",
      tone: "sage",
    });
  }

  applyDocumentFooters(doc, {
    leftText: `Uchitatvam Precision Athletic Fuel & Biometrics  |  Balanced Diet Report (${plan.sanskrit})`,
    generatedDate,
  });

  const filename = `uchitatvam-balanced-diet-${plan.epochId}-${dietPref}.pdf`;
  doc.save(filename);
}

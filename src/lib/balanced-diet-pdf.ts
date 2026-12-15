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

/**
 * Converts Unicode punctuation and measurement glyphs into clean ASCII / WinAnsi
 * so standard PDF Helvetica fonts render without missing-glyph boxes.
 */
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
    .replace(/½/g, "1/2")
    .replace(/⅓/g, "1/3")
    .replace(/⅔/g, "2/3")
    .replace(/¼/g, "1/4")
    .replace(/¾/g, "3/4")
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

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 36;
  const contentWidth = pageWidth - marginX * 2;
  const generatedDate = new Date().toISOString().slice(0, 10);
  const dietLabel =
    dietPref === "veg" ? "Vegetarian (Sattvic)" : "Eggetarian / Clean Non-Veg";

  const showMale = sexView === "both" || sexView === "male";
  const showFemale = sexView === "both" || sexView === "female";

  // 1. HEADER BANNER
  doc.setFillColor(11, 14, 12); // #0B0E0C
  doc.rect(0, 0, pageWidth, 86, "F");

  doc.setFillColor(234, 179, 8); // #EAB308 accent bar
  doc.rect(0, 84, pageWidth, 3, "F");

  doc.setTextColor(247, 254, 114); // #f7fe72
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(
    sanitizePdfText(
      `UCHITATVAM PRECISION NUTRITION ATLAS | ${plan.sanskrit.toUpperCase()} (${plan.ageRange.toUpperCase()})`
    ),
    marginX,
    28
  );

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("Balanced Diet & Full-Body Nutrition Report", marginX, 50);

  doc.setTextColor(203, 210, 199);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    sanitizePdfText(
      `Diet Style: ${dietLabel}  |  Stage: ${plan.sanskrit} - ${plan.english} (${plan.ageRange})  |  Generated: ${generatedDate}`
    ),
    marginX,
    68
  );

  let cursorY = 104;

  // 2. PERSONAL BIOMETRIC PROFILE & 4-KPI SUMMARY (if snapshot available)
  if (personal) {
    const { result } = personal;
    const kpiGap = 8;
    const kpiW = (contentWidth - kpiGap * 3) / 4;
    const kpiH = 54;

    const kpis = [
      {
        label: "DAILY ENERGY",
        value: `${result.targetKcal.toLocaleString()} kcal`,
        sub: `${result.targetKj.toLocaleString()} kJ | BMR ${result.bmrKcal}`,
      },
      {
        label: "MACRO TARGETS",
        value: `${result.proteinG}g Protein`,
        sub: `C ${result.carbsG}g | F ${result.fatsG}g | Fiber ${result.fiberG}g`,
      },
      {
        label: "DAILY HYDRATION",
        value:
          personal.unitSystem === "imperial"
            ? `${result.waterFlOz} fl oz`
            : `${result.waterL} L / day`,
        sub:
          personal.unitSystem === "imperial"
            ? `${result.waterCups} cups (${result.waterL} L)`
            : `${result.waterMl.toLocaleString()} mL (${result.waterGlasses} glasses)`,
      },
      {
        label: "BMI & HEALTHY BAND",
        value: `${result.bmi.toFixed(1)} kg/m2`,
        sub: sanitizePdfText(`${result.bmiStatus} | ${personal.idealRangeLabel}`),
      },
    ];

    kpis.forEach((kpi, idx) => {
      const x = marginX + idx * (kpiW + kpiGap);
      doc.setFillColor(246, 248, 246);
      doc.setDrawColor(209, 218, 211);
      doc.roundedRect(x, cursorY, kpiW, kpiH, 4, 4, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(88, 100, 92);
      doc.text(kpi.label, x + 8, cursorY + 14);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(17, 24, 20);
      doc.text(sanitizePdfText(kpi.value), x + 8, cursorY + 31);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.2);
      doc.setTextColor(75, 85, 78);
      doc.text(sanitizePdfText(kpi.sub).slice(0, 32), x + 8, cursorY + 45);
    });

    cursorY += kpiH + 14;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(17, 24, 20);
    doc.text("1. Personal Body Profile & Regional Clinical Standard", marginX, cursorY);
    cursorY += 6;

    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX },
      theme: "grid",
      styles: {
        fontSize: 8.5,
        cellPadding: 5,
        textColor: [24, 32, 27],
        lineColor: [213, 221, 214],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [18, 24, 21],
        textColor: [247, 254, 114],
        fontStyle: "bold",
      },
      head: [["Biometric Metric", "Personal Value", "Biometric Metric", "Personal Value"]],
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
          "Macro Energy Split",
          sanitizePdfText(
            `Protein ${result.macroSplitPct.protein}% | Carbs ${result.macroSplitPct.carbs}% | Healthy Fats ${result.macroSplitPct.fats}%`
          ),
          "Unit Standard",
          personal.unitSystem === "imperial"
            ? "US/UK Imperial (ft/in, lb, fl oz)"
            : "SI Metric (cm, kg, L, kJ)",
        ],
      ],
      columnStyles: {
        0: { fontStyle: "bold", fillColor: [245, 247, 245], cellWidth: 92 },
        2: { fontStyle: "bold", fillColor: [245, 247, 245], cellWidth: 92 },
      },
    });

    cursorY = getLastTableY(doc, cursorY + 90) + 16;
  }

  // 3. LIFE STAGE MALE & FEMALE DAILY NUTRITIONAL TARGETS
  const sectionNumStage = personal ? "2" : "1";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 20);
  doc.text(
    sanitizePdfText(
      `${sectionNumStage}. ${plan.sanskrit} (${plan.english}, ${plan.ageRange}) - Daily Nutritional Targets`
    ),
    marginX,
    cursorY
  );
  cursorY += 12;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(65, 76, 69);
  const summaryLines = doc.splitTextToSize(
    sanitizePdfText(
      `${plan.summary} Plate Ratio: ${plan.plateRatio.vegetablesFruitsPct}% Vegetables & Fruit | ${plan.plateRatio.proteinPct}% Protein | ${plan.plateRatio.wholeGrainsPct}% Whole Grains | ${plan.plateRatio.healthyFatsPct}% Healthy Fats.`
    ),
    contentWidth
  );
  doc.text(summaryLines, marginX, cursorY);
  cursorY += summaryLines.length * 10 + 6;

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
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    theme: "grid",
    styles: {
      fontSize: 7.8,
      cellPadding: 4.5,
      textColor: [24, 32, 27],
      lineColor: [213, 221, 214],
      lineWidth: 0.5,
    },
    headStyles: {
      fillColor: [18, 24, 21],
      textColor: [247, 254, 114],
      fontStyle: "bold",
    },
    head: [targetHead],
    body: targetRows,
    columnStyles: {
      0: { fontStyle: "bold", fillColor: [245, 247, 245] },
    },
  });

  cursorY = getLastTableY(doc, cursorY + 60) + 16;

  // 4. FULL-DAY 6-MEAL BALANCED BLUEPRINT
  if (cursorY > pageHeight - 210) {
    doc.addPage();
    cursorY = 44;
  }

  const sectionNumMeals = personal ? "3" : "2";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 20);
  doc.text(
    sanitizePdfText(
      `${sectionNumMeals}. Full-Day 6-Meal Balanced Blueprint (${dietLabel})`
    ),
    marginX,
    cursorY
  );
  cursorY += 8;

  const mealHead = ["Time & Slot", "Balanced Meal Composition"];
  if (showMale) mealHead.push("Male Portion & Macros");
  if (showFemale) mealHead.push("Female Portion & Macros");

  const mealBody = plan.meals.map((meal, index) => {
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
          `${meal.malePortion}\n[${meal.maleKcal} kcal | ${meal.maleProteinG}g Protein]`
        )
      );
    }
    if (showFemale) {
      row.push(
        sanitizePdfText(
          `${meal.femalePortion}\n[${meal.femaleKcal} kcal | ${meal.femaleProteinG}g Protein]`
        )
      );
    }
    return row;
  });

  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    theme: "striped",
    styles: {
      fontSize: 8,
      cellPadding: 5,
      textColor: [24, 32, 27],
      lineColor: [213, 221, 214],
      lineWidth: 0.4,
      valign: "top",
    },
    headStyles: {
      fillColor: [18, 24, 21],
      textColor: [247, 254, 114],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [247, 249, 247],
    },
    head: [mealHead],
    body: mealBody,
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 108 },
    },
  });

  cursorY = getLastTableY(doc, cursorY + 140) + 14;

  // 5. KEY EXECUTION RULES BOX
  const rulesTextLines = plan.universalRules.map((rule, i) =>
    doc.splitTextToSize(
      sanitizePdfText(`${String(i + 1).padStart(2, "0")}. ${rule}`),
      contentWidth - 20
    )
  );
  const rulesBoxHeight =
    26 + rulesTextLines.reduce((sum, lines) => sum + lines.length * 10 + 4, 0);

  if (cursorY + rulesBoxHeight > pageHeight - 46) {
    doc.addPage();
    cursorY = 44;
  }

  doc.setFillColor(246, 248, 245);
  doc.setDrawColor(196, 207, 198);
  doc.roundedRect(marginX, cursorY, contentWidth, rulesBoxHeight, 5, 5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(133, 77, 14);
  doc.text(
    sanitizePdfText(`KEY EXECUTION RULES - ${plan.sanskrit.toUpperCase()} (${plan.ageRange})`),
    marginX + 10,
    cursorY + 16
  );

  let ruleY = cursorY + 30;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(35, 44, 38);
  rulesTextLines.forEach((lines) => {
    doc.text(lines, marginX + 10, ruleY);
    ruleY += lines.length * 10 + 4;
  });

  cursorY += rulesBoxHeight + 16;

  // 6. COMPLETE 34-NUTRIENT DAILY REQUIREMENTS (WHO / DRI)
  if (personal && personal.result.nutrients.length > 0) {
    doc.addPage();
    cursorY = 44;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(17, 24, 20);
    doc.text(
      `4. Complete Daily Body Requirements (All ${personal.result.nutrients.length} WHO / DRI Nutrients)`,
      marginX,
      cursorY
    );
    cursorY += 13;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.3);
    doc.setTextColor(80, 92, 84);
    doc.text(
      sanitizePdfText(
        `Personalized for ${personal.gender === "male" ? "Male" : "Female"}, Age ${personal.age} yrs, ${personal.heightSummary}, ${personal.weightSummary} | Food Sources: ${dietLabel}`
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
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: 40 },
      theme: "striped",
      styles: {
        fontSize: 7.4,
        cellPadding: 4,
        textColor: [24, 32, 27],
        lineColor: [213, 221, 214],
        lineWidth: 0.35,
        valign: "top",
      },
      headStyles: {
        fillColor: [18, 24, 21],
        textColor: [247, 254, 114],
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [247, 249, 247],
      },
      head: [
        ["Group", "Nutrient", "Daily Body Need", "Role in Body", "Whole-Food Sources"],
      ],
      body: nutrientRows,
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 46 },
        1: { fontStyle: "bold", cellWidth: 96 },
        2: { fontStyle: "bold", cellWidth: 82 },
        3: { cellWidth: 148 },
      },
    });
  }

  // 7. CONSISTENT FOOTERS ON EVERY PAGE
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(213, 221, 214);
    doc.setLineWidth(0.5);
    doc.line(marginX, pageHeight - 30, pageWidth - marginX, pageHeight - 30);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 112, 104);
    doc.text(
      sanitizePdfText(
        `Uchitatvam Precision Athletic Fuel & Biometrics | Universal Balanced Diet Report | ${generatedDate}`
      ),
      marginX,
      pageHeight - 17
    );
    doc.text(
      `Page ${p} of ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 17,
      { align: "right" }
    );
  }

  const filename = `uchitatvam-balanced-diet-${plan.epochId}-${dietPref}.pdf`;
  doc.save(filename);
}

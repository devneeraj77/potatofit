import type { LifeEpochId } from "@/lib/ideal-ages-data";
import type { DietPreference } from "@/lib/balanced-diet-data";
import {
  getCountryBmiZone,
  getOriginCountryStandard,
  type OriginCountryId,
} from "@/lib/origin-country-standards";

export type BiologicalGender = "male" | "female";
export type UnitSystem = "metric" | "imperial";

export type ActivityLevelId =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "athlete";

export type NutritionGoalId = "maintain" | "fat_loss" | "muscle_gain";

export type NutrientCategoryId =
  | "macros"
  | "vitamins"
  | "minerals"
  | "hydration";

export type BmiCategoryId = "underweight" | "normal" | "overweight" | "obese";

export interface BodyNutritionInput {
  age: number; // 1 to 120
  heightCm: number; // 50 to 230
  weightKg: number; // 7 to 200
  gender: BiologicalGender;
  activity: ActivityLevelId;
  goal: NutritionGoalId;
  unitSystem?: UnitSystem;
  originCountry?: OriginCountryId;
}

export interface NutrientRequirementItem {
  id: string;
  name: string;
  category: NutrientCategoryId;
  amount: string;
  unit: string;
  note?: string;
  bodyFunction: string;
  vegSources: string;
  nonVegSources: string;
}

export interface BodyNutritionResult {
  epochId: LifeEpochId;
  epochLabel: string;
  originCountryId: OriginCountryId;
  originCountryName: string;
  originAuthority: string;
  bmi: number;
  bmiCategory: BmiCategoryId;
  bmiStatus: string;
  bmiMarkerPct: number;
  weightDeltaFromHealthyKg: number;
  idealWeightMinKg: number;
  idealWeightMaxKg: number;
  idealWeightMinLb: number;
  idealWeightMaxLb: number;
  bmrKcal: number;
  bmrKj: number;
  tdeeKcal: number;
  tdeeKj: number;
  targetKcal: number;
  targetKj: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  fiberG: number;
  waterL: number;
  waterMl: number;
  waterFlOz: number;
  waterCups: number;
  waterGlasses: number;
  macroSplitPct: {
    protein: number;
    carbs: number;
    fats: number;
  };
  nutrients: NutrientRequirementItem[];
}

export const ACTIVITY_OPTIONS: {
  id: ActivityLevelId;
  label: string;
  desc: string;
  multiplier: number;
}[] = [
  { id: "sedentary", label: "Sedentary", desc: "Desk routine, minimal exercise", multiplier: 1.2 },
  { id: "light", label: "Lightly Active", desc: "Light walk or yoga 1–3×/wk", multiplier: 1.375 },
  { id: "moderate", label: "Moderately Active", desc: "Exercise or sports 3–5×/wk", multiplier: 1.55 },
  { id: "active", label: "Very Active", desc: "Hard training 6–7×/wk", multiplier: 1.725 },
  { id: "athlete", label: "Athlete / Heavy", desc: "Two-a-day or physical labor", multiplier: 1.9 },
];

export const GOAL_OPTIONS: {
  id: NutritionGoalId;
  label: string;
  deltaPct: number;
}[] = [
  { id: "maintain", label: "Balanced Health", deltaPct: 0 },
  { id: "fat_loss", label: "Lean Fat Loss", deltaPct: -0.15 },
  { id: "muscle_gain", label: "Healthy Weight / Muscle Gain", deltaPct: 0.12 },
];

// ---- GLOBAL UNIT CONVERSION HELPERS (ISO / SI <-> US/UK IMPERIAL) ----

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = cm / 2.54;
  let feet = Math.floor(totalInches / 12);
  let inches = Math.round(totalInches % 12);
  if (inches === 12) {
    feet += 1;
    inches = 0;
  }
  return { feet, inches };
}

export function feetInchesToCm(feet: number, inches: number): number {
  const safeFeet = Math.max(1, Math.min(7, Math.floor(feet || 0)));
  const safeInches = Math.max(0, Math.min(11, Math.round(inches || 0)));
  return Math.round((safeFeet * 12 + safeInches) * 2.54);
}

export function formatHeightFeetInches(cm: number): string {
  const { feet, inches } = cmToFeetInches(cm);
  return `${feet}'${inches}"`;
}

export function kgToLb(kg: number): number {
  return Number((kg * 2.20462262).toFixed(1));
}

export function lbToKg(lb: number): number {
  return Number((lb / 2.20462262).toFixed(1));
}

export function kcalToKj(kcal: number): number {
  return Math.round(kcal * 4.184);
}

export function litersToFlOz(liters: number): number {
  return Math.round(liters * 33.814);
}

export function litersToCups(liters: number): number {
  return Number((liters * 4.22675).toFixed(1));
}

export function resolveEpochForAge(age: number): { id: LifeEpochId; label: string } {
  if (age <= 5) return { id: "shishu", label: "Shishu (1–5 yrs)" };
  if (age <= 12) return { id: "bala", label: "Bala (6–12 yrs)" };
  if (age <= 19) return { id: "kishora", label: "Kishora (13–19 yrs)" };
  if (age <= 35) return { id: "yuva", label: "Yuva (20–35 yrs)" };
  if (age <= 55) return { id: "grihastha", label: "Grihastha (36–55 yrs)" };
  if (age <= 75) return { id: "varishtha", label: "Varishtha (56–75 yrs)" };
  if (age <= 99) return { id: "deerghayu", label: "Deerghayu (76–99 yrs)" };
  return { id: "shatayu", label: "Shatayu (100–120 yrs)" };
}

function classifyCountryBmi(
  bmi: number,
  age: number,
  countryId: OriginCountryId
): { category: BmiCategoryId; label: string } {
  if (age < 18) {
    if (bmi < 14.5) return { category: "underweight", label: "Below Growth Range" };
    if (bmi <= 22.5) return { category: "normal", label: "Healthy Growth Range" };
    if (bmi <= 26.0) return { category: "overweight", label: "Above Growth Range" };
    return { category: "obese", label: "High Pediatric BMI" };
  }
  const zone = getCountryBmiZone(bmi, countryId);
  const category: BmiCategoryId =
    zone.id === "obese_1" || zone.id === "obese_2" ? "obese" : zone.id;
  return { category, label: zone.label };
}

/**
 * Calculates personalized daily requirements for every major nutrient class
 * (Macronutrients, 13 Essential Vitamins, 10 Essential Minerals, and Hydration/Electrolytes)
 * using global WHO / FAO / IOM DRI / EFSA / ICMR-NIN standards calibrated to Origin Country.
 */
export function calculateFullBodyNutrition(
  rawInput: BodyNutritionInput
): BodyNutritionResult {
  const age = Math.max(1, Math.min(120, Math.round(rawInput.age)));
  const heightCm = Math.max(50, Math.min(230, rawInput.heightCm));
  const weightKg = Math.max(7, Math.min(200, rawInput.weightKg));
  const unitSystem: UnitSystem = rawInput.unitSystem ?? "metric";
  const originCountryId: OriginCountryId = rawInput.originCountry ?? "IN";
  const countryStd = getOriginCountryStandard(originCountryId);
  const { gender, activity, goal } = rawInput;
  const isMale = gender === "male";

  const epoch = resolveEpochForAge(age);
  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));
  const bmiInfo = classifyCountryBmi(bmi, age, originCountryId);

  // Map BMI 14..38 onto 0..100% for compact WHO BMI visual gauge
  const bmiMarkerPct = Math.max(2, Math.min(98, Math.round(((bmi - 14) / (38 - 14)) * 100)));

  // Origin Country healthy weight band (pediatric-adjusted vs country adult clinical BMI range)
  const minBmi =
    age < 6 ? 14.5 : age < 13 ? 15.0 : age < 18 ? 17.0 : countryStd.healthyBmiMin;
  const maxBmi =
    age < 6 ? 18.0 : age < 13 ? 19.5 : age < 18 ? 22.5 : countryStd.healthyBmiMax;
  const idealWeightMinKg = Number((minBmi * heightM * heightM).toFixed(1));
  const idealWeightMaxKg = Number((maxBmi * heightM * heightM).toFixed(1));
  const idealWeightMinLb = Math.round(kgToLb(idealWeightMinKg));
  const idealWeightMaxLb = Math.round(kgToLb(idealWeightMaxKg));

  let weightDeltaFromHealthyKg = 0;
  if (weightKg < idealWeightMinKg) {
    weightDeltaFromHealthyKg = Number((weightKg - idealWeightMinKg).toFixed(1));
  } else if (weightKg > idealWeightMaxKg) {
    weightDeltaFromHealthyKg = Number((weightKg - idealWeightMaxKg).toFixed(1));
  }

  // BMR: WHO / Schofield pediatric equations for ages < 18; Mifflin-St Jeor for 18–120
  let bmrKcal: number;
  if (age <= 3) {
    bmrKcal = isMale ? 59.5 * weightKg - 30 : 58.3 * weightKg - 31;
  } else if (age <= 10) {
    bmrKcal = isMale ? 22.7 * weightKg + 504 : 20.3 * weightKg + 486;
  } else if (age <= 17) {
    bmrKcal = isMale ? 17.7 * weightKg + 658 : 13.4 * weightKg + 692;
  } else {
    const effectiveAge = age > 85 ? 85 + (age - 85) * 0.45 : age;
    bmrKcal = 10 * weightKg + 6.25 * heightCm - 5 * effectiveAge + (isMale ? 5 : -161);
  }
  bmrKcal = Math.max(450, Math.round(bmrKcal));

  const activityObj =
    ACTIVITY_OPTIONS.find((a) => a.id === activity) ?? ACTIVITY_OPTIONS[2];
  const tdeeKcal = Math.round(bmrKcal * activityObj.multiplier);

  const goalObj = GOAL_OPTIONS.find((g) => g.id === goal) ?? GOAL_OPTIONS[0];
  const effectiveDelta =
    age < 16 || age >= 80
      ? goalObj.deltaPct < 0
        ? -0.05
        : goalObj.deltaPct
      : goalObj.deltaPct;

  const minSafeKcal = age <= 5 ? 850 : age <= 12 ? 1200 : isMale ? 1350 : 1150;
  const targetKcal = Math.max(
    minSafeKcal,
    Math.round((tdeeKcal * (1 + effectiveDelta)) / 10) * 10
  );

  const bmrKj = kcalToKj(bmrKcal);
  const tdeeKj = kcalToKj(tdeeKcal);
  const targetKj = kcalToKj(targetKcal);

  // Protein g/kg calibrated by age stage, activity, and goal (WHO / ISSN / DRI)
  let proteinPerKg = 1.05;
  if (age <= 5) proteinPerKg = 1.15;
  else if (age <= 12) proteinPerKg = 1.1;
  else if (age <= 19) proteinPerKg = 1.25;
  else if (age <= 55)
    proteinPerKg =
      activity === "athlete"
        ? 1.7
        : activity === "active"
        ? 1.55
        : activity === "moderate"
        ? 1.35
        : 1.1;
  else proteinPerKg = 1.25;

  if (goal === "muscle_gain" && age >= 16) proteinPerKg += 0.2;
  if (goal === "fat_loss" && age >= 16) proteinPerKg += 0.15;

  const proteinRefWeight = Math.min(
    weightKg,
    Math.max(idealWeightMaxKg * 1.15, weightKg * 0.85)
  );
  const proteinG = Math.max(16, Math.round(proteinRefWeight * proteinPerKg));

  const fatPct = age <= 3 ? 0.34 : age <= 12 ? 0.29 : goal === "fat_loss" ? 0.25 : 0.27;
  const fatsG = Math.max(22, Math.round((targetKcal * fatPct) / 9));

  const remainingCarbsKcal = Math.max(
    targetKcal * 0.32,
    targetKcal - proteinG * 4 - fatsG * 9
  );
  const carbsG = Math.round(remainingCarbsKcal / 4);

  const macroKcalSum = proteinG * 4 + carbsG * 4 + fatsG * 9;
  const macroSplitPct = {
    protein: Math.round(((proteinG * 4) / macroKcalSum) * 100),
    carbs: Math.round(((carbsG * 4) / macroKcalSum) * 100),
    fats: 0,
  };
  macroSplitPct.fats = Math.max(10, 100 - macroSplitPct.protein - macroSplitPct.carbs);

  const fiberG = Math.max(12, Math.min(48, Math.round((targetKcal / 1000) * 14)));
  const omega3G =
    age <= 3 ? 0.7 : age <= 8 ? 0.9 : age <= 13 ? (isMale ? 1.2 : 1.0) : isMale ? 1.6 : 1.1;
  const sugarCapG = age <= 2 ? 0 : Math.max(12, Math.round((targetKcal * 0.05) / 4));

  // Hydration: weight-based + activity adjustment
  const baseWaterL =
    age <= 5
      ? Math.max(1.0, weightKg * 0.07)
      : weightKg * (isMale ? 0.036 : 0.033) +
        (activity === "athlete"
          ? 0.8
          : activity === "active"
          ? 0.55
          : activity === "moderate"
          ? 0.3
          : 0);
  const waterL = Number(Math.max(1.0, Math.min(5.2, baseWaterL)).toFixed(1));
  const waterMl = Math.round(waterL * 1000);
  const waterFlOz = litersToFlOz(waterL);
  const waterCups = litersToCups(waterL);
  const waterGlasses = Math.round(waterL / 0.25);

  // ---- VITAMINS (13 Essential Vitamins — WHO / IOM DRI Standards) ----
  const vitAMcg =
    age <= 3 ? 300 : age <= 8 ? 400 : age <= 13 ? 600 : isMale ? 900 : 700;
  const vitCMg =
    age <= 3 ? 25 : age <= 8 ? 40 : age <= 13 ? 55 : age <= 18 ? (isMale ? 75 : 65) : isMale ? 90 : 75;
  const vitDIu = age > 70 ? 800 : 600;
  const vitDMcg = age > 70 ? 20 : 15;
  const vitEMg = age <= 3 ? 6 : age <= 8 ? 7 : age <= 13 ? 11 : 15;
  const vitKMcg =
    age <= 3 ? 30 : age <= 8 ? 55 : age <= 13 ? 60 : age <= 18 ? 75 : isMale ? 120 : 90;
  const vitB1Mg =
    age <= 3 ? 0.5 : age <= 8 ? 0.6 : age <= 13 ? 0.9 : isMale ? 1.2 : 1.1;
  const vitB2Mg =
    age <= 3 ? 0.5 : age <= 8 ? 0.6 : age <= 13 ? 0.9 : isMale ? 1.3 : 1.1;
  const vitB3Mg =
    age <= 3 ? 6 : age <= 8 ? 8 : age <= 13 ? 12 : isMale ? 16 : 14;
  const vitB5Mg = age <= 3 ? 2 : age <= 8 ? 3 : age <= 13 ? 4 : 5;
  const vitB6Mg =
    age <= 3 ? 0.5 : age <= 8 ? 0.6 : age <= 13 ? 1.0 : age <= 50 ? 1.3 : isMale ? 1.7 : 1.5;
  const vitB7Mcg = age <= 3 ? 8 : age <= 8 ? 12 : age <= 13 ? 20 : age <= 18 ? 25 : 30;
  const vitB9Mcg = age <= 3 ? 150 : age <= 8 ? 200 : age <= 13 ? 300 : 400;
  const vitB12Mcg = age <= 3 ? 0.9 : age <= 8 ? 1.2 : age <= 13 ? 1.8 : age >= 60 ? 2.6 : 2.4;

  // ---- MINERALS & TRACE ELEMENTS (10 Essential Minerals — WHO / DRI Standards) ----
  const calciumMg =
    age <= 3
      ? 600
      : age <= 8
      ? 800
      : age <= 18
      ? 1200
      : age <= 50
      ? 1000
      : isMale
      ? age > 70
        ? 1200
        : 1000
      : 1200;

  const ironMg =
    age <= 3
      ? 8
      : age <= 8
      ? 10
      : age <= 13
      ? 11
      : age <= 18
      ? isMale
        ? 13
        : 18
      : age <= 50
      ? isMale
        ? 10
        : 18
      : 9;

  const magnesiumMg =
    age <= 3
      ? 80
      : age <= 8
      ? 130
      : age <= 13
      ? 240
      : age <= 18
      ? isMale
        ? 410
        : 360
      : age <= 30
      ? isMale
        ? 400
        : 310
      : isMale
      ? 420
      : 320;

  const zincMg =
    age <= 3 ? 3 : age <= 8 ? 5 : age <= 13 ? 8 : isMale ? 11 : 8;

  const phosphorusMg =
    age <= 3 ? 460 : age <= 8 ? 500 : age <= 18 ? 1250 : 700;

  const potassiumMg =
    age <= 3 ? 2000 : age <= 8 ? 2300 : age <= 13 ? 2500 : isMale ? 3400 : 2600;

  const sodiumCapMg = age <= 3 ? 1200 : age <= 8 ? 1500 : age <= 13 ? 1800 : 2000;
  const seleniumMcg = age <= 3 ? 20 : age <= 8 ? 30 : age <= 13 ? 40 : 55;
  const iodineMcg = age <= 8 ? 90 : age <= 13 ? 120 : 150;
  const copperMg = age <= 3 ? 0.34 : age <= 8 ? 0.44 : age <= 13 ? 0.7 : 0.9;
  const cholineMg =
    age <= 3 ? 200 : age <= 8 ? 250 : age <= 13 ? 375 : isMale ? 550 : 425;

  const proteinRatioLabel =
    unitSystem === "imperial"
      ? `${(proteinG / kgToLb(weightKg)).toFixed(2)} g/lb · ${macroSplitPct.protein}% kcal`
      : `${(proteinG / weightKg).toFixed(2)} g/kg · ${macroSplitPct.protein}% kcal`;

  const nutrients: NutrientRequirementItem[] = [
    // MACROS (7)
    {
      id: "calories",
      name: "Daily Energy (Calories)",
      category: "macros",
      amount: targetKcal.toLocaleString(),
      unit: `kcal (${targetKj.toLocaleString()} kJ)`,
      note: `BMR ${bmrKcal.toLocaleString()} kcal · TDEE ${tdeeKcal.toLocaleString()} kcal`,
      bodyFunction: "Powers basal organ metabolism, brain function, movement, and tissue repair.",
      vegSources: "Whole grains (oats, millets, brown rice, quinoa), lentils, paneer/tofu, nuts",
      nonVegSources: "Whole grains, lentils, eggs, fish, lean poultry, nuts, olive/mustard oil",
    },
    {
      id: "protein",
      name: "Protein",
      category: "macros",
      amount: `${proteinG}`,
      unit: unitSystem === "imperial" ? `g (${(proteinG / 28.3495).toFixed(1)} oz)` : "g",
      note: proteinRatioLabel,
      bodyFunction: "Builds skeletal muscle, enzymes, hormones, antibodies, and skin/hair tissue.",
      vegSources: "Paneer, tofu, soy/tempeh, lentils (dal), chickpeas, Greek yogurt/curd",
      nonVegSources: "Whole eggs, chicken breast, salmon/rohu fish, Greek yogurt, lentils",
    },
    {
      id: "carbs",
      name: "Complex Carbohydrates",
      category: "macros",
      amount: `${carbsG}`,
      unit: "g",
      note: `${macroSplitPct.carbs}% of daily energy`,
      bodyFunction: "Primary glucose fuel for brain focus, red blood cells, and muscle glycogen.",
      vegSources: "Oats, millets (jowar/bajra/ragi), quinoa, brown rice, sweet potato, fruits",
      nonVegSources: "Oats, millets, quinoa, brown rice, sweet potato, seasonal whole fruits",
    },
    {
      id: "fiber",
      name: "Dietary Fiber",
      category: "macros",
      amount: `${fiberG}`,
      unit: "g",
      note: "14 g per 1,000 kcal (DRI)",
      bodyFunction: "Feeds gut microbiome, flattens blood-sugar spikes, and lowers LDL cholesterol.",
      vegSources: "Beans, lentils, oats, chia/flaxseed, guava, berries, apples, leafy greens",
      nonVegSources: "Beans, lentils, oats, chia/flaxseed, guava, berries, apples, leafy greens",
    },
    {
      id: "fats",
      name: "Total Healthy Fats",
      category: "macros",
      amount: `${fatsG}`,
      unit: "g",
      note: `${macroSplitPct.fats}% of daily energy`,
      bodyFunction: "Absorbs Vitamins A/D/E/K, builds cell membranes, and synthesizes hormones.",
      vegSources: "Almonds, walnuts, avocado, extra-virgin olive/mustard oil, A2 ghee",
      nonVegSources: "Fatty fish, egg yolks, walnuts, avocado, olive/mustard oil, A2 ghee",
    },
    {
      id: "omega3",
      name: "Omega-3 Fatty Acids",
      category: "macros",
      amount: `${omega3G}`,
      unit: "g",
      note: "ALA + EPA/DHA target",
      bodyFunction: "Protects cardiovascular vessels, brain neuroplasticity, eye retina, and joints.",
      vegSources: "Ground flaxseeds, walnuts, chia seeds, hemp seeds, algae DHA",
      nonVegSources: "Salmon, mackerel, sardines, walnuts, flaxseeds, chia seeds",
    },
    {
      id: "sugar_cap",
      name: "Added Sugar Limit",
      category: "macros",
      amount: sugarCapG === 0 ? "0" : `≤ ${sugarCapG}`,
      unit: "g max",
      note: "WHO <5% free-sugar ceiling",
      bodyFunction: "Limiting free sugars prevents insulin resistance, visceral fat, and tooth decay.",
      vegSources: "Prefer whole fruits, dates (1–2), and cinnamon over refined white sugar",
      nonVegSources: "Prefer whole fruits, dates (1–2), and cinnamon over refined white sugar",
    },

    // VITAMINS (13)
    {
      id: "vit_a",
      name: "Vitamin A",
      category: "vitamins",
      amount: `${vitAMcg}`,
      unit: "µg RAE",
      bodyFunction: "Maintains night vision, mucosal immunity, and healthy skin cell renewal.",
      vegSources: "Carrots, sweet potato, spinach, papaya, mango, kale, dairy/ghee",
      nonVegSources: "Egg yolk, carrots, sweet potato, spinach, papaya, fish",
    },
    {
      id: "vit_c",
      name: "Vitamin C",
      category: "vitamins",
      amount: `${vitCMg}`,
      unit: "mg",
      bodyFunction: "Synthesizes collagen, boosts immunity, and doubles plant iron absorption.",
      vegSources: "Amla, guava, citrus fruits (orange/lemon), kiwi, bell peppers, broccoli",
      nonVegSources: "Amla, guava, citrus fruits, kiwi, bell peppers, tomatoes",
    },
    {
      id: "vit_d",
      name: "Vitamin D (D3)",
      category: "vitamins",
      amount: `${vitDIu}`,
      unit: `IU (${vitDMcg} µg)`,
      bodyFunction: "Regulates calcium uptake, bone density, mood, and innate immune defense.",
      vegSources: "15–20 min morning sunlight, UV-exposed mushrooms, fortified milk/yogurt",
      nonVegSources: "Morning sunlight, salmon/mackerel/sardines, egg yolks, fortified dairy",
    },
    {
      id: "vit_e",
      name: "Vitamin E",
      category: "vitamins",
      amount: `${vitEMg}`,
      unit: "mg",
      bodyFunction: "Fat-soluble antioxidant shielding cell membranes from oxidative stress.",
      vegSources: "Almonds, sunflower seeds, peanuts, avocado, spinach, olive oil",
      nonVegSources: "Almonds, sunflower seeds, avocado, spinach, fatty fish",
    },
    {
      id: "vit_k",
      name: "Vitamin K",
      category: "vitamins",
      amount: `${vitKMcg}`,
      unit: "µg",
      bodyFunction: "Activates blood-clotting factors and binds calcium into bone matrix.",
      vegSources: "Spinach, kale, fenugreek (methi), broccoli, cabbage, green herbs",
      nonVegSources: "Spinach, kale, broccoli, egg yolks, fermented yogurt",
    },
    {
      id: "vit_b1",
      name: "Vitamin B1 (Thiamine)",
      category: "vitamins",
      amount: `${vitB1Mg}`,
      unit: "mg",
      bodyFunction: "Converts carbohydrates into cellular ATP energy and supports nerve signaling.",
      vegSources: "Whole grains, brown rice, lentils, black beans, peanuts, sunflower seeds",
      nonVegSources: "Whole grains, lentils, fish, eggs, peanuts, sunflower seeds",
    },
    {
      id: "vit_b2",
      name: "Vitamin B2 (Riboflavin)",
      category: "vitamins",
      amount: `${vitB2Mg}`,
      unit: "mg",
      bodyFunction: "Supports mitochondrial energy production, skin health, and iron metabolism.",
      vegSources: "Milk, yogurt, paneer/cheese, almonds, mushrooms, spinach",
      nonVegSources: "Eggs, milk, yogurt, lean poultry, almonds, mushrooms",
    },
    {
      id: "vit_b3",
      name: "Vitamin B3 (Niacin)",
      category: "vitamins",
      amount: `${vitB3Mg}`,
      unit: "mg",
      bodyFunction: "Repairs DNA, supports healthy HDL cholesterol, and fuels brain metabolism.",
      vegSources: "Peanuts, whole wheat, millets, mushrooms, kidney beans, green peas",
      nonVegSources: "Chicken breast, tuna, salmon, peanuts, whole grains, mushrooms",
    },
    {
      id: "vit_b5",
      name: "Vitamin B5 (Pantothenic Acid)",
      category: "vitamins",
      amount: `${vitB5Mg}`,
      unit: "mg",
      bodyFunction: "Synthesizes Coenzyme A for fat breakdown and stress-hormone balance.",
      vegSources: "Mushrooms, sweet potato, avocado, yogurt, lentils, oats, sunflower seeds",
      nonVegSources: "Eggs, chicken, fish, mushrooms, sweet potato, lentils",
    },
    {
      id: "vit_b6",
      name: "Vitamin B6 (Pyridoxine)",
      category: "vitamins",
      amount: `${vitB6Mg}`,
      unit: "mg",
      bodyFunction: "Builds hemoglobin, serotonin/dopamine neurotransmitters, and amino metabolism.",
      vegSources: "Chickpeas, banana, potatoes, pistachios, spinach, whole oats",
      nonVegSources: "Chicken, salmon/tuna, chickpeas, banana, eggs, spinach",
    },
    {
      id: "vit_b7",
      name: "Vitamin B7 (Biotin)",
      category: "vitamins",
      amount: `${vitB7Mcg}`,
      unit: "µg",
      bodyFunction: "Supports keratin synthesis for hair/nails and fatty-acid metabolism.",
      vegSources: "Roasted peanuts, almonds, walnuts, sweet potato, cauliflower, oats",
      nonVegSources: "Cooked whole eggs, salmon, peanuts, almonds, sweet potato",
    },
    {
      id: "vit_b9",
      name: "Vitamin B9 (Folate)",
      category: "vitamins",
      amount: `${vitB9Mcg}`,
      unit: "µg DFE",
      bodyFunction: "Essential for red blood cell formation, DNA synthesis, and cellular repair.",
      vegSources: "Spinach, lentils, chickpeas, beetroot, asparagus, okra, sprouts",
      nonVegSources: "Leafy greens, legumes, eggs, beetroot, asparagus, sprouts",
    },
    {
      id: "vit_b12",
      name: "Vitamin B12 (Cobalamin)",
      category: "vitamins",
      amount: `${vitB12Mcg}`,
      unit: "µg",
      bodyFunction: "Protects nerve myelin sheaths, prevents fatigue anemia, and aids memory.",
      vegSources: "Milk, yogurt/curd, paneer, nutritional yeast, B12-fortified foods",
      nonVegSources: "Eggs, fish (salmon/sardines/rohu), poultry, milk, yogurt",
    },

    // MINERALS (10)
    {
      id: "calcium",
      name: "Calcium",
      category: "minerals",
      amount: `${calciumMg}`,
      unit: "mg",
      bodyFunction: "Strengthens bones and teeth, triggers muscle contraction, and steadies heartbeat.",
      vegSources: "Milk, yogurt, paneer, calcium-set tofu, finger millet (ragi), sesame seeds",
      nonVegSources: "Dairy, sardines with soft bones, ragi, tofu, sesame seeds, greens",
    },
    {
      id: "iron",
      name: "Iron",
      category: "minerals",
      amount: `${ironMg}`,
      unit: "mg",
      note: !isMale && age >= 13 && age <= 50 ? "Higher female menstrual demand" : undefined,
      bodyFunction: "Carries oxygen via hemoglobin to muscles and brain; prevents stamina fatigue.",
      vegSources: "Lentils, chickpeas, kidney beans, spinach, pumpkin seeds + Vitamin C",
      nonVegSources: "Lean meats, eggs, fish, lentils, spinach + Vitamin C citrus pairing",
    },
    {
      id: "magnesium",
      name: "Magnesium",
      category: "minerals",
      amount: `${magnesiumMg}`,
      unit: "mg",
      bodyFunction: "Cofactor in 300+ reactions: deep sleep, muscle relaxation, and glucose control.",
      vegSources: "Pumpkin seeds, almonds, cashews, dark chocolate, spinach, black beans, oats",
      nonVegSources: "Pumpkin seeds, mackerel/salmon, almonds, spinach, black beans, oats",
    },
    {
      id: "zinc",
      name: "Zinc",
      category: "minerals",
      amount: `${zincMg}`,
      unit: "mg",
      bodyFunction: "Drives immune defense, wound healing, taste sensitivity, and hormone synthesis.",
      vegSources: "Pumpkin seeds, sesame seeds, chickpeas, lentils, cashews, oats",
      nonVegSources: "Shellfish, poultry, eggs, fish, pumpkin seeds, chickpeas",
    },
    {
      id: "phosphorus",
      name: "Phosphorus",
      category: "minerals",
      amount: `${phosphorusMg}`,
      unit: "mg",
      bodyFunction: "Partners with calcium in bone structure and forms energy molecules (ATP).",
      vegSources: "Dairy, tofu, lentils, peanuts, sunflower seeds, whole wheat, quinoa",
      nonVegSources: "Fish, poultry, eggs, dairy, lentils, sunflower seeds, whole grains",
    },
    {
      id: "potassium",
      name: "Potassium",
      category: "minerals",
      amount: `${potassiumMg.toLocaleString()}`,
      unit: "mg",
      bodyFunction: "Balances sodium to regulate blood pressure, fluid balance, and nerve impulses.",
      vegSources: "Coconut water, banana, avocado, sweet potato, spinach, beans, tomatoes",
      nonVegSources: "Coconut water, salmon, banana, avocado, sweet potato, spinach",
    },
    {
      id: "sodium",
      name: "Sodium Limit",
      category: "minerals",
      amount: `≤ ${sodiumCapMg.toLocaleString()}`,
      unit: "mg max",
      note: "WHO ≤ 5 g salt (~1 tsp) max",
      bodyFunction: "Maintains blood volume and nerve firing; excess raises blood pressure.",
      vegSources: "Season whole home meals lightly with iodized salt; avoid ultra-processed foods",
      nonVegSources: "Season whole home meals lightly; avoid cured/processed meats & snacks",
    },
    {
      id: "selenium",
      name: "Selenium",
      category: "minerals",
      amount: `${seleniumMcg}`,
      unit: "µg",
      bodyFunction: "Protects thyroid hormone conversion and powers glutathione antioxidants.",
      vegSources: "Brazil nuts (1/day), sunflower seeds, whole wheat, brown rice, mushrooms",
      nonVegSources: "Fish, whole eggs, poultry, Brazil nuts, sunflower seeds, whole grains",
    },
    {
      id: "iodine",
      name: "Iodine",
      category: "minerals",
      amount: `${iodineMcg}`,
      unit: "µg",
      bodyFunction: "Essential building block of thyroid hormones regulating metabolic rate.",
      vegSources: "Iodized salt, milk, yogurt, cheese, sea vegetables, baked potato with skin",
      nonVegSources: "Iodized salt, marine fish, eggs, milk, yogurt",
    },
    {
      id: "copper",
      name: "Copper",
      category: "minerals",
      amount: `${copperMg}`,
      unit: "mg",
      bodyFunction: "Assists iron mobilization, connective tissue elasticity, and melanin synthesis.",
      vegSources: "Cashews, sesame seeds, almonds, chickpeas, dark leafy greens, cocoa",
      nonVegSources: "Cashews, sesame seeds, shellfish/fish, chickpeas, almonds, greens",
    },

    // HYDRATION & METABOLIC BALANCE (4)
    {
      id: "water",
      name: "Daily Total Water",
      category: "hydration",
      amount: unitSystem === "imperial" ? `${waterFlOz}` : `${waterL}`,
      unit:
        unitSystem === "imperial"
          ? `fl oz (${waterCups} cups · ${waterL} L)`
          : `L (${waterMl.toLocaleString()} mL · ${waterGlasses} glasses)`,
      note:
        unitSystem === "imperial"
          ? "Add +16 fl oz in hot weather or heavy sweat"
          : "Add +500 mL in hot weather or heavy sweat",
      bodyFunction: "Regulates body temperature, transports nutrients, lubricates joints, and clears waste.",
      vegSources: "Plain water, spiced buttermilk, lemon-electrolyte water, coconut water, herbal tea",
      nonVegSources: "Plain water, buttermilk, lemon-electrolyte water, coconut water, clear broths",
    },
    {
      id: "choline",
      name: "Choline",
      category: "hydration",
      amount: `${cholineMg}`,
      unit: "mg",
      bodyFunction: "Synthesizes acetylcholine for sharp memory and prevents fat buildup in the liver.",
      vegSources: "Soybeans/tofu, peanuts, quinoa, broccoli, cauliflower, milk, kidney beans",
      nonVegSources: "Whole eggs (richest source), fish, poultry, soy, peanuts, broccoli",
    },
    {
      id: "electrolyte_ratio",
      name: "Potassium : Sodium Ratio",
      category: "hydration",
      amount: "≥ 1.7 : 1",
      unit: "WHO balance",
      bodyFunction: "Protects vascular elasticity, prevents water retention, and stops muscle cramps.",
      vegSources: "High potassium produce (greens, legumes, coconut water) + moderate home salt",
      nonVegSources: "High potassium produce + fresh fish/poultry + moderate home salt",
    },
    {
      id: "meal_cadence",
      name: "Digestive Rhythm & Fasting",
      category: "hydration",
      amount: age <= 12 || age >= 80 ? "10–11" : "12",
      unit: "hr overnight",
      bodyFunction: "Allows overnight gut motility clearance, insulin reset, and restorative sleep.",
      vegSources: "Finish light dinner 2–3 hrs pre-sleep; hydrate on waking before caffeine",
      nonVegSources: "Finish light dinner 2–3 hrs pre-sleep; hydrate on waking before caffeine",
    },
  ];

  return {
    epochId: epoch.id,
    epochLabel: epoch.label,
    originCountryId,
    originCountryName: countryStd.name,
    originAuthority: countryStd.authority,
    bmi,
    bmiCategory: bmiInfo.category,
    bmiStatus: bmiInfo.label,
    bmiMarkerPct,
    weightDeltaFromHealthyKg,
    idealWeightMinKg,
    idealWeightMaxKg,
    idealWeightMinLb,
    idealWeightMaxLb,
    bmrKcal,
    bmrKj,
    tdeeKcal,
    tdeeKj,
    targetKcal,
    targetKj,
    proteinG,
    carbsG,
    fatsG,
    fiberG,
    waterL,
    waterMl,
    waterFlOz,
    waterCups,
    waterGlasses,
    macroSplitPct,
    nutrients,
  };
}

export function getFoodSourcesForPreference(
  item: NutrientRequirementItem,
  dietPreference: DietPreference
): string {
  return dietPreference === "veg" ? item.vegSources : item.nonVegSources;
}

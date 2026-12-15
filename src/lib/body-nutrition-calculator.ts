import type { LifeEpochId } from "@/lib/ideal-ages-data";
import type { DietPreference } from "@/lib/balanced-diet-data";

export type BiologicalGender = "male" | "female";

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

export interface BodyNutritionInput {
  age: number; // 1 to 120
  heightCm: number; // 50 to 230
  weightKg: number; // 7 to 200
  gender: BiologicalGender;
  activity: ActivityLevelId;
  goal: NutritionGoalId;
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
  bmi: number;
  bmiStatus: string;
  idealWeightMinKg: number;
  idealWeightMaxKg: number;
  bmrKcal: number;
  tdeeKcal: number;
  targetKcal: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  fiberG: number;
  waterL: number;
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

export function formatHeightFeetInches(cm: number): string {
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  if (inches === 12) return `${feet + 1}'0"`;
  return `${feet}'${inches}"`;
}

function getBmiStatus(bmi: number, age: number): string {
  if (age < 18) {
    if (bmi < 14.5) return "Below Growth Band";
    if (bmi <= 22.5) return "Healthy Growth Band";
    return "Above Growth Band";
  }
  if (bmi < 18.5) return "Underweight";
  if (bmi < 23) return "Optimal (Asian/WHO)";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Elevated BMI";
}

/**
 * Calculates personalized daily requirements for every major nutrient class
 * (Macronutrients, 13 Essential Vitamins, 10 Essential Minerals, and Hydration/Electrolytes)
 * calibrated from ICMR-NIN / WHO / IOM DRI guidelines by Age (1–120), Height, Weight, and Gender.
 */
export function calculateFullBodyNutrition(
  rawInput: BodyNutritionInput
): BodyNutritionResult {
  const age = Math.max(1, Math.min(120, Math.round(rawInput.age)));
  const heightCm = Math.max(50, Math.min(230, rawInput.heightCm));
  const weightKg = Math.max(7, Math.min(200, rawInput.weightKg));
  const { gender, activity, goal } = rawInput;
  const isMale = gender === "male";

  const epoch = resolveEpochForAge(age);
  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));
  const bmiStatus = getBmiStatus(bmi, age);

  // Healthy weight band (pediatric-adjusted vs adult 18.5–24.5 BMI band)
  const minBmi = age < 6 ? 14.5 : age < 13 ? 15.0 : age < 18 ? 17.0 : 18.5;
  const maxBmi = age < 6 ? 18.0 : age < 13 ? 19.5 : age < 18 ? 22.5 : 24.5;
  const idealWeightMinKg = Math.round(minBmi * heightM * heightM);
  const idealWeightMaxKg = Math.round(maxBmi * heightM * heightM);

  // BMR: Schofield / WHO pediatric equations for ages < 18; Mifflin-St Jeor for 18–120
  let bmrKcal: number;
  if (age <= 3) {
    bmrKcal = isMale ? 59.5 * weightKg - 30 : 58.3 * weightKg - 31;
  } else if (age <= 10) {
    bmrKcal = isMale ? 22.7 * weightKg + 504 : 20.3 * weightKg + 486;
  } else if (age <= 17) {
    bmrKcal = isMale ? 17.7 * weightKg + 658 : 13.4 * weightKg + 692;
  } else {
    // Mifflin-St Jeor with gentle senescence damping above age 85
    const effectiveAge = age > 85 ? 85 + (age - 85) * 0.45 : age;
    bmrKcal = 10 * weightKg + 6.25 * heightCm - 5 * effectiveAge + (isMale ? 5 : -161);
  }
  bmrKcal = Math.max(450, Math.round(bmrKcal));

  const activityObj =
    ACTIVITY_OPTIONS.find((a) => a.id === activity) ?? ACTIVITY_OPTIONS[2];
  const tdeeKcal = Math.round(bmrKcal * activityObj.multiplier);

  // Children & centenarians should not be pushed into aggressive calorie deficits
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

  // Protein g/kg calibrated by age stage, activity, and goal
  let proteinPerKg = 1.05;
  if (age <= 5) proteinPerKg = 1.15;
  else if (age <= 12) proteinPerKg = 1.1;
  else if (age <= 19) proteinPerKg = 1.25;
  else if (age <= 55) proteinPerKg = activity === "athlete" ? 1.7 : activity === "active" ? 1.55 : activity === "moderate" ? 1.35 : 1.1;
  else proteinPerKg = 1.25; // Seniors need higher protein/kg to counter anabolic resistance

  if (goal === "muscle_gain" && age >= 16) proteinPerKg += 0.2;
  if (goal === "fat_loss" && age >= 16) proteinPerKg += 0.15;

  // Cap effective weight used for protein at 1.2x upper ideal weight to avoid overestimating on high BMI
  const proteinRefWeight = Math.min(weightKg, Math.max(idealWeightMaxKg * 1.15, weightKg * 0.85));
  const proteinG = Math.max(16, Math.round(proteinRefWeight * proteinPerKg));

  // Fat % of total calories (higher in toddlers for brain myelination)
  const fatPct = age <= 3 ? 0.34 : age <= 12 ? 0.29 : goal === "fat_loss" ? 0.25 : 0.27;
  const fatsG = Math.max(22, Math.round((targetKcal * fatPct) / 9));

  // Carbs fill the remaining caloric budget
  const remainingCarbsKcal = Math.max(targetKcal * 0.32, targetKcal - proteinG * 4 - fatsG * 9);
  const carbsG = Math.round(remainingCarbsKcal / 4);

  const macroKcalSum = proteinG * 4 + carbsG * 4 + fatsG * 9;
  const macroSplitPct = {
    protein: Math.round(((proteinG * 4) / macroKcalSum) * 100),
    carbs: Math.round(((carbsG * 4) / macroKcalSum) * 100),
    fats: 0,
  };
  macroSplitPct.fats = Math.max(10, 100 - macroSplitPct.protein - macroSplitPct.carbs);

  // Fiber: ~14 g per 1000 kcal (DRI standard), clamped sensibly
  const fiberG = Math.max(12, Math.min(48, Math.round((targetKcal / 1000) * 14)));

  // Omega-3 (ALA + EPA/DHA combined target in grams)
  const omega3G =
    age <= 3 ? 0.7 : age <= 8 ? 0.9 : age <= 13 ? (isMale ? 1.2 : 1.0) : isMale ? 1.6 : 1.1;

  // Added sugar upper cap (< 5% ideal / < 10% max WHO)
  const sugarCapG = age <= 2 ? 0 : Math.max(12, Math.round((targetKcal * 0.05) / 4));

  // Hydration: weight-based + activity adjustment (L/day)
  const baseWaterL =
    age <= 5
      ? Math.max(1.0, weightKg * 0.07)
      : weightKg * (isMale ? 0.036 : 0.033) +
        (activity === "athlete" ? 0.8 : activity === "active" ? 0.55 : activity === "moderate" ? 0.3 : 0);
  const waterL = Number(Math.max(1.0, Math.min(5.2, baseWaterL)).toFixed(1));
  const waterGlasses = Math.round(waterL / 0.25);

  // ---- VITAMINS (13 Essential Vitamins by Age & Gender) ----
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

  // ---- MINERALS & TRACE ELEMENTS (10 Essential Minerals by Age & Gender) ----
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

  // ---- HYDRATION & METABOLIC COFACTORS ----
  const cholineMg =
    age <= 3 ? 200 : age <= 8 ? 250 : age <= 13 ? 375 : isMale ? 550 : 425;

  const nutrients: NutrientRequirementItem[] = [
    // MACROS (7)
    {
      id: "calories",
      name: "Daily Energy (Calories)",
      category: "macros",
      amount: targetKcal.toLocaleString(),
      unit: "kcal",
      note: `BMR ${bmrKcal.toLocaleString()} · TDEE ${tdeeKcal.toLocaleString()}`,
      bodyFunction: "Powers basal organ metabolism, brain function, movement, and tissue repair.",
      vegSources: "Whole grains (millets, wheat, rice), dals, paneer, nuts, desi ghee",
      nonVegSources: "Whole grains, dals, eggs, fish, chicken, nuts, desi ghee",
    },
    {
      id: "protein",
      name: "Protein",
      category: "macros",
      amount: `${proteinG}`,
      unit: "g",
      note: `${(proteinG / weightKg).toFixed(2)} g/kg · ${macroSplitPct.protein}% kcal`,
      bodyFunction: "Builds skeletal muscle, enzymes, hormones, antibodies, and skin/hair tissue.",
      vegSources: "Paneer, tofu, soya chunks, moong/masoor dal, rajma, hung curd, sattu",
      nonVegSources: "Whole eggs, chicken breast, rohu/salmon fish, paneer, dal, curd",
    },
    {
      id: "carbs",
      name: "Complex Carbohydrates",
      category: "macros",
      amount: `${carbsG}`,
      unit: "g",
      note: `${macroSplitPct.carbs}% of daily calories`,
      bodyFunction: "Primary glucose fuel for brain focus, red blood cells, and muscle glycogen.",
      vegSources: "Jowar, bajra, ragi, oats, hand-pounded rice, sweet potato, fruits",
      nonVegSources: "Jowar, bajra, ragi, oats, brown rice, sweet potato, seasonal fruits",
    },
    {
      id: "fiber",
      name: "Dietary Fiber",
      category: "macros",
      amount: `${fiberG}`,
      unit: "g",
      note: "Soluble + insoluble mix",
      bodyFunction: "Feeds gut microbiome, flattens blood-sugar spikes, and lowers LDL cholesterol.",
      vegSources: "Whole pulses, guava, apple, flaxseed, chia, leafy greens, oats",
      nonVegSources: "Whole pulses, guava, apple, flaxseed, chia, leafy greens, oats",
    },
    {
      id: "fats",
      name: "Total Healthy Fats",
      category: "macros",
      amount: `${fatsG}`,
      unit: "g",
      note: `${macroSplitPct.fats}% of daily calories`,
      bodyFunction: "Absorbs Vitamins A/D/E/K, builds cell membranes, and synthesizes hormones.",
      vegSources: "Almonds, walnuts, groundnuts, cold-pressed mustard/groundnut oil, A2 ghee",
      nonVegSources: "Fatty fish, egg yolks, walnuts, almonds, mustard/olive oil, A2 ghee",
    },
    {
      id: "omega3",
      name: "Omega-3 Fatty Acids",
      category: "macros",
      amount: `${omega3G}`,
      unit: "g",
      note: "Anti-inflammatory lipid",
      bodyFunction: "Protects cardiovascular vessels, brain neuroplasticity, eye retina, and joints.",
      vegSources: "Ground flaxseeds (alsi), walnuts, chia seeds, mustard oil",
      nonVegSources: "Indian mackerel (bangda), sardines, salmon, walnuts, flaxseeds",
    },
    {
      id: "sugar_cap",
      name: "Added Sugar Limit",
      category: "macros",
      amount: sugarCapG === 0 ? "0" : `≤ ${sugarCapG}`,
      unit: "g max",
      note: "WHO ideal upper cap",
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
      vegSources: "Carrots, ripe papaya, mango, spinach, methi, sweet potato, A2 ghee",
      nonVegSources: "Egg yolk, carrots, papaya, spinach, sweet potato, fish",
    },
    {
      id: "vit_c",
      name: "Vitamin C",
      category: "vitamins",
      amount: `${vitCMg}`,
      unit: "mg",
      bodyFunction: "Synthesizes collagen, boosts immunity, and doubles plant iron absorption.",
      vegSources: "Amla (Indian gooseberry), guava, lemon, orange, bell peppers, drumstick",
      nonVegSources: "Amla, guava, lemon, orange, bell peppers, tomatoes",
    },
    {
      id: "vit_d",
      name: "Vitamin D (D3)",
      category: "vitamins",
      amount: `${vitDIu}`,
      unit: `IU (${vitDMcg} µg)`,
      bodyFunction: "Regulates calcium uptake, bone density, mood, and innate immune defense.",
      vegSources: "15–20 min morning sunlight, UV-exposed mushrooms, fortified milk/curd",
      nonVegSources: "Morning sunlight, fatty fish (salmon/mackerel), egg yolks, fortified dairy",
    },
    {
      id: "vit_e",
      name: "Vitamin E",
      category: "vitamins",
      amount: `${vitEMg}`,
      unit: "mg",
      bodyFunction: "Fat-soluble antioxidant shielding cell membranes from oxidative stress.",
      vegSources: "Soaked almonds, sunflower seeds, peanuts, spinach, cold-pressed oils",
      nonVegSources: "Almonds, sunflower seeds, peanuts, spinach, fish",
    },
    {
      id: "vit_k",
      name: "Vitamin K",
      category: "vitamins",
      amount: `${vitKMcg}`,
      unit: "µg",
      bodyFunction: "Activates blood-clotting factors and binds calcium into bone matrix.",
      vegSources: "Palak (spinach), methi, sarson ka saag, broccoli, coriander, cabbage",
      nonVegSources: "Spinach, methi, broccoli, egg yolks, fermented curd",
    },
    {
      id: "vit_b1",
      name: "Vitamin B1 (Thiamine)",
      category: "vitamins",
      amount: `${vitB1Mg}`,
      unit: "mg",
      bodyFunction: "Converts carbohydrates into cellular ATP energy and supports nerve signaling.",
      vegSources: "Whole wheat, brown rice, moong dal, peanuts, sunflower seeds",
      nonVegSources: "Whole grains, dals, fish, eggs, peanuts, sunflower seeds",
    },
    {
      id: "vit_b2",
      name: "Vitamin B2 (Riboflavin)",
      category: "vitamins",
      amount: `${vitB2Mg}`,
      unit: "mg",
      bodyFunction: "Supports mitochondrial energy production, skin health, and iron metabolism.",
      vegSources: "Milk, curd, paneer, almonds, mushrooms, leafy greens",
      nonVegSources: "Eggs, milk, curd, lean chicken, almonds, mushrooms",
    },
    {
      id: "vit_b3",
      name: "Vitamin B3 (Niacin)",
      category: "vitamins",
      amount: `${vitB3Mg}`,
      unit: "mg",
      bodyFunction: "Repairs DNA, supports healthy HDL cholesterol, and fuels brain metabolism.",
      vegSources: "Peanuts, whole wheat, bajra, mushrooms, rajma, green peas",
      nonVegSources: "Chicken breast, tuna/mackerel, peanuts, whole grains, mushrooms",
    },
    {
      id: "vit_b5",
      name: "Vitamin B5 (Pantothenic Acid)",
      category: "vitamins",
      amount: `${vitB5Mg}`,
      unit: "mg",
      bodyFunction: "Synthesizes Coenzyme A for fat breakdown and stress-hormone balance.",
      vegSources: "Mushrooms, sweet potato, curd, lentils, oats, sunflower seeds",
      nonVegSources: "Eggs, chicken, fish, mushrooms, sweet potato, lentils",
    },
    {
      id: "vit_b6",
      name: "Vitamin B6 (Pyridoxine)",
      category: "vitamins",
      amount: `${vitB6Mg}`,
      unit: "mg",
      bodyFunction: "Builds hemoglobin, serotonin/dopamine neurotransmitters, and amino metabolism.",
      vegSources: "Chickpeas (chole), banana, potato, pistachios, spinach, oats",
      nonVegSources: "Chicken, fish, chickpeas, banana, eggs, spinach",
    },
    {
      id: "vit_b7",
      name: "Vitamin B7 (Biotin)",
      category: "vitamins",
      amount: `${vitB7Mcg}`,
      unit: "µg",
      bodyFunction: "Supports keratin synthesis for hair/nails and fatty-acid metabolism.",
      vegSources: "Roasted peanuts, almonds, walnuts, sweet potato, cauliflower, oats",
      nonVegSources: "Cooked whole eggs, fish, peanuts, almonds, sweet potato",
    },
    {
      id: "vit_b9",
      name: "Vitamin B9 (Folate)",
      category: "vitamins",
      amount: `${vitB9Mcg}`,
      unit: "µg DFE",
      bodyFunction: "Essential for red blood cell formation, DNA synthesis, and cellular repair.",
      vegSources: "Palak, methi, chana/rajma, beetroot, bhindi (okra), moong sprouts",
      nonVegSources: "Leafy greens, pulses, eggs, beetroot, bhindi, sprouts",
    },
    {
      id: "vit_b12",
      name: "Vitamin B12 (Cobalamin)",
      category: "vitamins",
      amount: `${vitB12Mcg}`,
      unit: "µg",
      bodyFunction: "Protects nerve myelin sheaths, prevents fatigue anemia, and aids memory.",
      vegSources: "Milk, dahi/curd, paneer, nutritional yeast, fortified foods (monitor yearly)",
      nonVegSources: "Eggs, fish (rohu/sardines/salmon), chicken, milk, curd, paneer",
    },

    // MINERALS (10)
    {
      id: "calcium",
      name: "Calcium",
      category: "minerals",
      amount: `${calciumMg}`,
      unit: "mg",
      bodyFunction: "Strengthens bones and teeth, triggers muscle contraction, and steadies heartbeat.",
      vegSources: "Ragi (finger millet), milk, curd, paneer, white sesame (til), drumstick leaves",
      nonVegSources: "Ragi, milk, curd, paneer, sardines with soft bones, sesame seeds",
    },
    {
      id: "iron",
      name: "Iron",
      category: "minerals",
      amount: `${ironMg}`,
      unit: "mg",
      note: !isMale && age >= 13 && age <= 50 ? "Higher female menstrual demand" : undefined,
      bodyFunction: "Carries oxygen via hemoglobin to muscles and brain; prevents stamina fatigue.",
      vegSources: "Kala chana, rajma, palak, garden cress (halim), jaggery, dates + lemon",
      nonVegSources: "Lean meats, eggs, fish, kala chana, spinach + Vitamin C pairing",
    },
    {
      id: "magnesium",
      name: "Magnesium",
      category: "minerals",
      amount: `${magnesiumMg}`,
      unit: "mg",
      bodyFunction: "Cofactor in 300+ reactions: deep sleep, muscle relaxation, and glucose control.",
      vegSources: "Pumpkin seeds, almonds, cashews, bajra, spinach, black chana, banana",
      nonVegSources: "Pumpkin seeds, mackerel/salmon, almonds, spinach, bajra, banana",
    },
    {
      id: "zinc",
      name: "Zinc",
      category: "minerals",
      amount: `${zincMg}`,
      unit: "mg",
      bodyFunction: "Drives immune defense, wound healing, taste sensitivity, and hormone synthesis.",
      vegSources: "Pumpkin seeds, sesame seeds, roasted chana, cashews, oats, dal",
      nonVegSources: "Eggs, chicken, fish, pumpkin seeds, roasted chana, cashews",
    },
    {
      id: "phosphorus",
      name: "Phosphorus",
      category: "minerals",
      amount: `${phosphorusMg}`,
      unit: "mg",
      bodyFunction: "Partners with calcium in bone structure and forms energy molecules (ATP).",
      vegSources: "Paneer, curd, lentils, peanuts, sunflower seeds, whole wheat, ragi",
      nonVegSources: "Fish, chicken, eggs, dairy, lentils, peanuts, whole grains",
    },
    {
      id: "potassium",
      name: "Potassium",
      category: "minerals",
      amount: `${potassiumMg.toLocaleString()}`,
      unit: "mg",
      bodyFunction: "Balances sodium to regulate blood pressure, fluid balance, and nerve impulses.",
      vegSources: "Coconut water, banana, sweet potato, palak, rajma, tomato, pomegranate",
      nonVegSources: "Coconut water, fish, banana, sweet potato, spinach, rajma",
    },
    {
      id: "sodium",
      name: "Sodium Limit",
      category: "minerals",
      amount: `≤ ${sodiumCapMg.toLocaleString()}`,
      unit: "mg max",
      note: "≈ 1 tsp iodized/rock salt max",
      bodyFunction: "Maintains blood volume and nerve firing; excess raises blood pressure.",
      vegSources: "Season home meals lightly with iodized or sendha namak; avoid packaged snacks",
      nonVegSources: "Season home meals lightly; avoid processed/cured meats and packaged snacks",
    },
    {
      id: "selenium",
      name: "Selenium",
      category: "minerals",
      amount: `${seleniumMcg}`,
      unit: "µg",
      bodyFunction: "Protects thyroid hormone conversion and powers glutathione antioxidants.",
      vegSources: "Sunflower seeds, whole wheat, brown rice, mushrooms, cashews, curd",
      nonVegSources: "Fish, whole eggs, chicken, sunflower seeds, whole grains",
    },
    {
      id: "iodine",
      name: "Iodine",
      category: "minerals",
      amount: `${iodineMcg}`,
      unit: "µg",
      bodyFunction: "Essential building block of thyroid hormones regulating metabolic rate.",
      vegSources: "Iodized salt, milk, curd, paneer, potato with skin",
      nonVegSources: "Iodized salt, marine fish, eggs, milk, curd",
    },
    {
      id: "copper",
      name: "Copper",
      category: "minerals",
      amount: `${copperMg}`,
      unit: "mg",
      bodyFunction: "Assists iron mobilization, connective tissue elasticity, and melanin synthesis.",
      vegSources: "Cashews, sesame seeds, almonds, chickpeas, dark leafy greens, dark cocoa",
      nonVegSources: "Cashews, sesame seeds, fish, chickpeas, almonds, greens",
    },

    // HYDRATION & METABOLIC BALANCE (4)
    {
      id: "water",
      name: "Daily Total Water",
      category: "hydration",
      amount: `${waterL}`,
      unit: `L (${waterGlasses} glasses)`,
      note: "Add +0.5 L in Indian summer heat",
      bodyFunction: "Regulates body temperature, transports nutrients, lubricates joints, and clears waste.",
      vegSources: "Plain water, spiced buttermilk (chaas), lemon-rock salt water, coconut water",
      nonVegSources: "Plain water, spiced buttermilk (chaas), lemon-rock salt water, clear soups",
    },
    {
      id: "choline",
      name: "Choline",
      category: "hydration",
      amount: `${cholineMg}`,
      unit: "mg",
      bodyFunction: "Synthesizes acetylcholine for sharp memory and prevents fat buildup in the liver.",
      vegSources: "Soya beans/tofu, peanuts, quinoa, broccoli, cauliflower, milk, kidney beans",
      nonVegSources: "Whole eggs (richest source), fish, chicken, soya, peanuts, broccoli",
    },
    {
      id: "electrolyte_ratio",
      name: "Potassium : Sodium Ratio",
      category: "hydration",
      amount: "≥ 1.7 : 1",
      unit: "balance",
      bodyFunction: "Protects vascular elasticity, prevents water retention, and stops muscle cramps.",
      vegSources: "High potassium produce (greens, dals, coconut water) + moderate home salt",
      nonVegSources: "High potassium produce + fresh fish/chicken + moderate home salt",
    },
    {
      id: "meal_cadence",
      name: "Digestive Rhythm & Fasting",
      category: "hydration",
      amount: age <= 12 || age >= 80 ? "10–11" : "12",
      unit: "hr overnight",
      bodyFunction: "Allows overnight gut motility clearance, insulin reset, and restorative sleep.",
      vegSources: "Finish light dinner 2–3 hrs pre-sleep; hydrate on waking before tea/coffee",
      nonVegSources: "Finish light dinner 2–3 hrs pre-sleep; hydrate on waking before tea/coffee",
    },
  ];

  return {
    epochId: epoch.id,
    epochLabel: epoch.label,
    bmi,
    bmiStatus,
    idealWeightMinKg,
    idealWeightMaxKg,
    bmrKcal,
    tdeeKcal,
    targetKcal,
    proteinG,
    carbsG,
    fatsG,
    fiberG,
    waterL,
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

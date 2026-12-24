import type { OriginCountryId } from "@/lib/origin-country-standards";
import type { DietPreference } from "@/lib/balanced-diet-data";
import {
  calculateFullBodyNutrition,
  getFoodSourcesForPreference,
  type ActivityLevelId,
  type BiologicalGender,
  type BodyNutritionResult,
  type NutrientRequirementItem,
} from "@/lib/body-nutrition-calculator";
import {
  mapMemberGoalToNutritionGoal,
  resolveMemberBodyFixture,
  type DietTier,
  type FamilyMember,
} from "@/lib/budget-planner-data";

export interface MemberPriorityNutrient {
  id: string;
  name: string;
  dailyTarget: string;
  why: string;
  foodSources: string;
}

export interface MemberFoodSuggestion {
  food: string;
  focusTag: string;
  dietGroup: "veg" | "nonveg";
}

export interface MemberNutritionEvaluation {
  memberId: string;
  memberName: string;
  dietPref: DietPreference;
  fixture: {
    age: number;
    gender: BiologicalGender;
    heightCm: number;
    weightKg: number;
    activity: ActivityLevelId;
  };
  body: BodyNutritionResult;
  priorityNutrients: MemberPriorityNutrient[];
  nutrientRichFoods: MemberFoodSuggestion[];
  bodyNote: string;
}

export interface HouseholdNutritionSummary {
  totalDailyKcal: number;
  totalDailyProteinG: number;
  totalDailyFiberG: number;
  totalDailyWaterL: number;
  avgBmi: number;
  sharedPriorityFoods: Array<{
    food: string;
    focusTag: string;
    forMembersCount: number;
  }>;
  memberNotes: MemberNutritionEvaluation[];
}

export function resolveDietPrefForTier(tier: DietTier): DietPreference {
  return tier === "eggetarian" || tier === "nonveg_lean" ? "nonveg" : "veg";
}

function selectPriorityNutrientIds(
  member: FamilyMember,
  age: number,
  gender: BiologicalGender,
  bmiCategory: BodyNutritionResult["bmiCategory"]
): string[] {
  const ids = new Set<string>(["protein"]);

  if (member.lifeStage === "kid" || age <= 12) {
    ids.add("calcium");
    ids.add("iron");
    ids.add("vit_d");
    ids.add("zinc");
    ids.add("omega3");
  } else if (member.lifeStage === "teen" || age <= 19) {
    ids.add("calcium");
    ids.add("iron");
    ids.add("vit_d");
    ids.add("magnesium");
    ids.add("zinc");
  } else if (member.lifeStage === "senior" || age >= 60) {
    ids.add("calcium");
    ids.add("vit_d");
    ids.add("vit_b12");
    ids.add("fiber");
    ids.add("potassium");
  } else if (gender === "female") {
    ids.add("iron");
    ids.add("calcium");
    ids.add("vit_b9");
    ids.add("vit_b12");
    ids.add("vit_d");
  } else {
    ids.add("magnesium");
    ids.add("zinc");
    ids.add("omega3");
    ids.add("vit_d");
    ids.add("vit_b12");
  }

  if (member.goal === "athletic") {
    ids.add("magnesium");
    ids.add("potassium");
    ids.add("iron");
  } else if (member.goal === "fat_cut" || bmiCategory === "overweight" || bmiCategory === "obese") {
    ids.add("fiber");
    ids.add("potassium");
  } else if (bmiCategory === "underweight") {
    ids.add("omega3");
    ids.add("zinc");
  }

  if (member.dietTier === "sattvic_veg" || member.dietTier === "high_protein_veg") {
    ids.add("vit_b12");
    ids.add("iron");
  }

  return Array.from(ids).slice(0, 6);
}

function buildNutrientRichFoods(
  member: FamilyMember,
  age: number,
  gender: BiologicalGender,
  dietPref: DietPreference,
  bmiCategory: BodyNutritionResult["bmiCategory"]
): MemberFoodSuggestion[] {
  const foods: MemberFoodSuggestion[] = [];

  if (dietPref === "veg") {
    if (member.goal === "athletic" || member.dietTier === "high_protein_veg") {
      foods.push(
        { food: "Paneer / Tofu + Moong Dal", focusTag: "Complete Protein + Calcium", dietGroup: "veg" },
        { food: "Roasted Chana & Sattu", focusTag: "Protein + Iron + Fiber", dietGroup: "veg" },
        { food: "Greek Curd / Thick Dahi", focusTag: "Probiotics + B12 + Calcium", dietGroup: "veg" }
      );
    } else {
      foods.push(
        { food: "Moong / Masoor Dal + Rice", focusTag: "Steady Protein + Folate", dietGroup: "veg" },
        { food: "Curd / Buttermilk & Paneer", focusTag: "Calcium + B12 + Gut Health", dietGroup: "veg" }
      );
    }
  } else {
    foods.push(
      { food: "Whole Eggs (boiled / bhurji)", focusTag: "Protein + B12 + Choline + Vit D", dietGroup: "nonveg" },
      { food: "Lean Chicken / Rohu or Sardine", focusTag: "Protein + Omega-3 + Zinc", dietGroup: "nonveg" }
    );
  }

  if (age <= 19 || member.lifeStage === "kid" || member.lifeStage === "teen") {
    foods.push(
      { food: "Ragi Malt / Millet Roti + Milk", focusTag: "Growth Calcium + Iron", dietGroup: "veg" },
      { food: "Banana, Dates & Soaked Almonds", focusTag: "Energy + Magnesium + Iron", dietGroup: "veg" }
    );
  } else if (age >= 60 || member.lifeStage === "senior") {
    foods.push(
      { food: "Soft Khichdi + Spinach + Ghee", focusTag: "Gentle Protein + Iron + Folate", dietGroup: "veg" },
      { food: "Soaked Walnuts, Flax & Ragi", focusTag: "Omega-3 + Bone Calcium", dietGroup: "veg" }
    );
  } else if (gender === "female") {
    foods.push(
      { food: "Spinach, Beetroot & Sprouts + Lemon", focusTag: "Iron Absorption + Folate", dietGroup: "veg" },
      { food: "Sesame (Til), Chia & Almonds", focusTag: "Calcium + Iron + Omega-3", dietGroup: "veg" }
    );
  } else {
    foods.push(
      { food: "Palak, Broccoli & Mixed Sprouts", focusTag: "Magnesium + Folate + Fiber", dietGroup: "veg" },
      { food: "Walnuts, Pumpkin Seeds & Chia", focusTag: "Omega-3 + Zinc + Magnesium", dietGroup: "veg" }
    );
  }

  if (bmiCategory === "overweight" || bmiCategory === "obese" || member.goal === "fat_cut") {
    foods.push({
      food: "Oats, Lauki, Cucumber & Sabja",
      focusTag: "High Satiety Fiber + Potassium",
      dietGroup: "veg",
    });
  } else if (bmiCategory === "underweight") {
    foods.push({
      food: "Peanut Butter, Banana & Oats Smoothie",
      focusTag: "Dense Calories + Healthy Fats",
      dietGroup: "veg",
    });
  } else {
    foods.push({
      food: "Seasonal Fruits (Amla, Guava, Papaya)",
      focusTag: "Vitamin C + Electrolytes",
      dietGroup: "veg",
    });
  }

  // Deduplicate by food label while keeping top 5
  const seen = new Set<string>();
  return foods.filter((item) => {
    if (seen.has(item.food)) return false;
    seen.add(item.food);
    return true;
  }).slice(0, 5);
}

function buildBodyNote(
  memberName: string,
  body: BodyNutritionResult,
  age: number,
  goal: FamilyMember["goal"]
): string {
  const name = memberName.trim() || "Member";
  if (body.bmiCategory === "underweight") {
    return `${name} is below the healthy ${body.originAuthority} weight band (${body.idealWeightMinKg}–${body.idealWeightMaxKg} kg) — prioritize nutrient-dense calories, healthy fats, and steady protein.`;
  }
  if (body.bmiCategory === "overweight" || body.bmiCategory === "obese") {
    return `${name} is above the healthy ${body.originAuthority} weight band (${body.idealWeightMinKg}–${body.idealWeightMaxKg} kg) — favor high-fiber vegetables, lean protein, and lower oil density.`;
  }
  if (age <= 12) {
    return `Healthy growth band (${body.idealWeightMinKg}–${body.idealWeightMaxKg} kg) — focus on bone calcium, iron, zinc, and steady whole-food energy.`;
  }
  if (age >= 60) {
    return `Healthy weight band (${body.idealWeightMinKg}–${body.idealWeightMaxKg} kg) — prioritize easy-to-digest protein, vitamin D, B12, calcium, and gut fiber.`;
  }
  if (goal === "athletic") {
    return `In healthy range — emphasize glycogen carbs, complete protein (${body.proteinG}g/d), electrolytes, and anti-inflammatory omega-3 fats.`;
  }
  return `Within healthy ${body.originAuthority} weight band (${body.idealWeightMinKg}–${body.idealWeightMaxKg} kg) — maintain balanced macros and micronutrient variety.`;
}

function shortenWhy(item: NutrientRequirementItem): string {
  const cleaned = item.bodyFunction.trim();
  if (cleaned.length <= 68) return cleaned;
  return `${cleaned.slice(0, 65).trimEnd()}...`;
}

export function evaluateMemberNutrition(
  member: FamilyMember,
  originCountryId: OriginCountryId = "IN"
): MemberNutritionEvaluation {
  const fixture = resolveMemberBodyFixture(member);
  const dietPref = resolveDietPrefForTier(member.dietTier);

  const body = calculateFullBodyNutrition({
    age: fixture.age,
    gender: fixture.gender,
    heightCm: fixture.heightCm,
    weightKg: fixture.weightKg,
    activity: fixture.activity,
    goal: mapMemberGoalToNutritionGoal(member.goal),
    unitSystem: "metric",
    originCountry: originCountryId,
  });

  const priorityIds = selectPriorityNutrientIds(
    member,
    fixture.age,
    fixture.gender,
    body.bmiCategory
  );
  const nutrientById = new Map(body.nutrients.map((n) => [n.id, n]));

  const priorityNutrients: MemberPriorityNutrient[] = priorityIds
    .map((id) => nutrientById.get(id))
    .filter((n): n is NutrientRequirementItem => Boolean(n))
    .map((item) => ({
      id: item.id,
      name: item.name,
      dailyTarget: `${item.amount} ${item.unit}`,
      why: shortenWhy(item),
      foodSources: getFoodSourcesForPreference(item, dietPref),
    }));

  const nutrientRichFoods = buildNutrientRichFoods(
    member,
    fixture.age,
    fixture.gender,
    dietPref,
    body.bmiCategory
  );

  return {
    memberId: member.id,
    memberName: member.name.trim() || "Member",
    dietPref,
    fixture,
    body,
    priorityNutrients,
    nutrientRichFoods,
    bodyNote: buildBodyNote(member.name, body, fixture.age, member.goal),
  };
}

export function summarizeHouseholdNutrition(
  members: FamilyMember[],
  originCountryId: OriginCountryId = "IN"
): HouseholdNutritionSummary {
  const memberNotes = members.map((m) => evaluateMemberNutrition(m, originCountryId));
  const count = Math.max(1, memberNotes.length);

  const totalDailyKcal = memberNotes.reduce((s, m) => s + m.body.targetKcal, 0);
  const totalDailyProteinG = memberNotes.reduce((s, m) => s + m.body.proteinG, 0);
  const totalDailyFiberG = memberNotes.reduce((s, m) => s + m.body.fiberG, 0);
  const totalDailyWaterL = Number(
    memberNotes.reduce((s, m) => s + m.body.waterL, 0).toFixed(1)
  );
  const avgBmi = Number(
    (memberNotes.reduce((s, m) => s + m.body.bmi, 0) / count).toFixed(1)
  );

  const foodMap = new Map<string, { food: string; focusTag: string; forMembersCount: number }>();
  memberNotes.forEach((m) => {
    m.nutrientRichFoods.forEach((f) => {
      const existing = foodMap.get(f.food);
      if (existing) {
        existing.forMembersCount += 1;
      } else {
        foodMap.set(f.food, { food: f.food, focusTag: f.focusTag, forMembersCount: 1 });
      }
    });
  });

  const sharedPriorityFoods = Array.from(foodMap.values())
    .sort((a, b) => b.forMembersCount - a.forMembersCount)
    .slice(0, 6);

  return {
    totalDailyKcal,
    totalDailyProteinG,
    totalDailyFiberG,
    totalDailyWaterL,
    avgBmi,
    sharedPriorityFoods,
    memberNotes,
  };
}

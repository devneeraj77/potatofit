import type { OriginCountryId } from "@/lib/origin-country-standards";
import {
  calculateFullBodyNutrition,
  type ActivityLevelId,
  type BiologicalGender,
  type NutritionGoalId,
} from "@/lib/body-nutrition-calculator";

export type BudgetPlanBase = "personal" | "family" | "batch";
export type BillingCadence = "daily" | "weekly" | "monthly";
export type SourcingMode = "home_mandi" | "hybrid_prep" | "boxed_delivery";
export type DietTier = "sattvic_veg" | "high_protein_veg" | "eggetarian" | "nonveg_lean";
export type MemberLifeStage = "kid" | "teen" | "adult" | "senior";
export type MemberGoal = "balanced" | "athletic" | "fat_cut" | "growth";
export type BatchCategory = "school" | "sports_academy" | "fitness_camp" | "corporate";

export interface CountryCurrencyConfig {
  countryId: OriginCountryId;
  countryName: string;
  currencyCode: string;
  symbol: string;
  pdfCode: string;
  /** Multiplier translating 1 INR of Indian grocery/meal plan value into local PPP/cost units */
  costMultiplierFromInr: number;
  decimals: number;
}

export const COUNTRY_CURRENCY_MAP: Record<OriginCountryId, CountryCurrencyConfig> = {
  IN: {
    countryId: "IN",
    countryName: "India",
    currencyCode: "INR",
    symbol: "₹",
    pdfCode: "INR ",
    costMultiplierFromInr: 1,
    decimals: 0,
  },
  US: {
    countryId: "US",
    countryName: "United States",
    currencyCode: "USD",
    symbol: "$",
    pdfCode: "USD ",
    costMultiplierFromInr: 0.058,
    decimals: 2,
  },
  GB: {
    countryId: "GB",
    countryName: "United Kingdom",
    currencyCode: "GBP",
    symbol: "£",
    pdfCode: "GBP ",
    costMultiplierFromInr: 0.044,
    decimals: 2,
  },
  EU: {
    countryId: "EU",
    countryName: "European Union",
    currencyCode: "EUR",
    symbol: "€",
    pdfCode: "EUR ",
    costMultiplierFromInr: 0.052,
    decimals: 2,
  },
  JP: {
    countryId: "JP",
    countryName: "Japan",
    currencyCode: "JPY",
    symbol: "¥",
    pdfCode: "JPY ",
    costMultiplierFromInr: 6.9,
    decimals: 0,
  },
  CN: {
    countryId: "CN",
    countryName: "China",
    currencyCode: "CNY",
    symbol: "¥",
    pdfCode: "CNY ",
    costMultiplierFromInr: 0.24,
    decimals: 0,
  },
  SG: {
    countryId: "SG",
    countryName: "Singapore",
    currencyCode: "SGD",
    symbol: "S$",
    pdfCode: "SGD ",
    costMultiplierFromInr: 0.068,
    decimals: 2,
  },
  KR: {
    countryId: "KR",
    countryName: "South Korea",
    currencyCode: "KRW",
    symbol: "₩",
    pdfCode: "KRW ",
    costMultiplierFromInr: 58,
    decimals: 0,
  },
  AU: {
    countryId: "AU",
    countryName: "Australia",
    currencyCode: "AUD",
    symbol: "A$",
    pdfCode: "AUD ",
    costMultiplierFromInr: 0.082,
    decimals: 2,
  },
  CA: {
    countryId: "CA",
    countryName: "Canada",
    currencyCode: "CAD",
    symbol: "C$",
    pdfCode: "CAD ",
    costMultiplierFromInr: 0.076,
    decimals: 2,
  },
  AE: {
    countryId: "AE",
    countryName: "United Arab Emirates",
    currencyCode: "AED",
    symbol: "AED ",
    pdfCode: "AED ",
    costMultiplierFromInr: 0.19,
    decimals: 2,
  },
  BR: {
    countryId: "BR",
    countryName: "Brazil",
    currencyCode: "BRL",
    symbol: "R$",
    pdfCode: "BRL ",
    costMultiplierFromInr: 0.17,
    decimals: 2,
  },
  ZA: {
    countryId: "ZA",
    countryName: "South Africa",
    currencyCode: "ZAR",
    symbol: "R ",
    pdfCode: "ZAR ",
    costMultiplierFromInr: 0.56,
    decimals: 0,
  },
  GLOBAL: {
    countryId: "GLOBAL",
    countryName: "Global (USD)",
    currencyCode: "USD",
    symbol: "$",
    pdfCode: "USD ",
    costMultiplierFromInr: 0.055,
    decimals: 2,
  },
};

export function formatBudgetMoney(
  amountInInr: number,
  countryId: OriginCountryId,
  options?: { pdfSafe?: boolean }
): string {
  const cfg = COUNTRY_CURRENCY_MAP[countryId] ?? COUNTRY_CURRENCY_MAP.IN;
  const converted = amountInInr * cfg.costMultiplierFromInr;
  const formatted = converted.toLocaleString("en-US", {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  });
  return `${options?.pdfSafe ? cfg.pdfCode : cfg.symbol}${formatted}`;
}

export function convertInrToLocal(
  amountInInr: number,
  countryId: OriginCountryId
): number {
  const cfg = COUNTRY_CURRENCY_MAP[countryId] ?? COUNTRY_CURRENCY_MAP.IN;
  return Number((amountInInr * cfg.costMultiplierFromInr).toFixed(cfg.decimals));
}

export function convertLocalToInr(
  localAmount: number,
  countryId: OriginCountryId
): number {
  const cfg = COUNTRY_CURRENCY_MAP[countryId] ?? COUNTRY_CURRENCY_MAP.IN;
  return localAmount / Math.max(0.0001, cfg.costMultiplierFromInr);
}

export interface AddonItem {
  id: string;
  label: string;
  description: string;
  dailyInrPerPerson: number;
  proteinBonusG: number;
  kcalBonus: number;
  scopes: BudgetPlanBase[];
}

export const BUDGET_ADDONS: AddonItem[] = [
  {
    id: "whey_isolate",
    label: "Whey / Pea Protein Boost",
    description: "+24g clean bioavailable protein scoop daily",
    dailyInrPerPerson: 58,
    proteinBonusG: 24,
    kcalBonus: 115,
    scopes: ["personal", "family", "batch"],
  },
  {
    id: "nuts_seeds",
    label: "Soaked Almonds, Walnuts & Chia Pack",
    description: "Daily omega-3, magnesium, and micronutrient pack",
    dailyInrPerPerson: 32,
    proteinBonusG: 6,
    kcalBonus: 170,
    scopes: ["personal", "family", "batch"],
  },
  {
    id: "electrolytes",
    label: "Hydration & Electrolyte Sachets",
    description: "Sodium, potassium & coconut mineral replenishment",
    dailyInrPerPerson: 22,
    proteinBonusG: 0,
    kcalBonus: 35,
    scopes: ["personal", "family", "batch"],
  },
  {
    id: "kid_growth",
    label: "A2 Milk / Ragi Calcium Fortifier",
    description: "Bone-density & growth snack upgrade",
    dailyInrPerPerson: 28,
    proteinBonusG: 8,
    kcalBonus: 150,
    scopes: ["family", "batch"],
  },
  {
    id: "senior_joint",
    label: "Senior Bone & Gut Probiotic Pack",
    description: "Curd culture, vitamin D3 + fermented millet cup",
    dailyInrPerPerson: 34,
    proteinBonusG: 7,
    kcalBonus: 120,
    scopes: ["family"],
  },
  {
    id: "delivery_logistics",
    label: "Morning Fresh Box / Tiffin Delivery",
    description: "Temperature-controlled doorstep or batch drop",
    dailyInrPerPerson: 26,
    proteinBonusG: 0,
    kcalBonus: 0,
    scopes: ["personal", "family", "batch"],
  },
];

export const DIET_TIER_META: Record<
  DietTier,
  {
    label: string;
    baseDailyInr: number;
    baseKcal: number;
    baseProteinG: number;
    note: string;
  }
> = {
  sattvic_veg: {
    label: "Balanced Veg (Home)",
    baseDailyInr: 145,
    baseKcal: 2150,
    baseProteinG: 74,
    note: "Seasonal greens, dals, paneer, curd, millets & cold-pressed oils",
  },
  high_protein_veg: {
    label: "High-Protein Veg",
    baseDailyInr: 198,
    baseKcal: 2450,
    baseProteinG: 118,
    note: "Extra paneer/tofu, sattu, sprouts, soy chunks & Greek dahi",
  },
  eggetarian: {
    label: "Eggetarian Flex",
    baseDailyInr: 185,
    baseKcal: 2400,
    baseProteinG: 114,
    note: "Whole eggs + veg Indian meals for high biological-value protein",
  },
  nonveg_lean: {
    label: "Lean Chicken / Fish",
    baseDailyInr: 228,
    baseKcal: 2550,
    baseProteinG: 135,
    note: "Skinless breast, rohu/pomfret fillet, eggs, dal & complex grains",
  },
};

export const SOURCING_MODE_META: Record<
  SourcingMode,
  { label: string; costFactor: number; convenienceNote: string }
> = {
  home_mandi: {
    label: "Home Cook (Mandi Wholesale)",
    costFactor: 0.78,
    convenienceNote: "Lowest cost · raw local market sourcing & home prep",
  },
  hybrid_prep: {
    label: "Hybrid (Home + 1 Box/Day)",
    costFactor: 1.0,
    convenienceNote: "Balanced cost & convenience · key lunch box delivered",
  },
  boxed_delivery: {
    label: "Full Prepared Meal Boxes",
    costFactor: 1.38,
    convenienceNote: "Zero kitchen prep · chef-measured macro meal boxes",
  },
};

export const LIFE_STAGE_META: Record<
  MemberLifeStage,
  { label: string; ageHint: string; portionFactor: number; proteinFactor: number }
> = {
  kid: {
    label: "Child",
    ageHint: "4–12 yrs",
    portionFactor: 0.64,
    proteinFactor: 0.56,
  },
  teen: {
    label: "Teen / Youth",
    ageHint: "13–17 yrs",
    portionFactor: 0.94,
    proteinFactor: 0.92,
  },
  adult: {
    label: "Adult",
    ageHint: "18–59 yrs",
    portionFactor: 1.0,
    proteinFactor: 1.0,
  },
  senior: {
    label: "Senior",
    ageHint: "60+ yrs",
    portionFactor: 0.84,
    proteinFactor: 0.95,
  },
};

export const MEMBER_GOAL_META: Record<
  MemberGoal,
  { label: string; costMultiplier: number; kcalMultiplier: number; proteinMultiplier: number }
> = {
  balanced: {
    label: "Daily Balanced",
    costMultiplier: 1.0,
    kcalMultiplier: 1.0,
    proteinMultiplier: 1.0,
  },
  athletic: {
    label: "Athletic Fuel",
    costMultiplier: 1.18,
    kcalMultiplier: 1.24,
    proteinMultiplier: 1.28,
  },
  fat_cut: {
    label: "Lean Fat Cut",
    costMultiplier: 1.04,
    kcalMultiplier: 0.82,
    proteinMultiplier: 1.16,
  },
  growth: {
    label: "Growth & Recovery",
    costMultiplier: 1.08,
    kcalMultiplier: 1.08,
    proteinMultiplier: 1.14,
  },
};

export interface PersonalBudgetConfig {
  dietTier: DietTier;
  sourcingMode: SourcingMode;
  mealsPerDay: 2 | 3 | 4 | 6;
  goal: MemberGoal;
  addonIds: string[];
}

export interface FamilyMember {
  id: string;
  name: string;
  lifeStage: MemberLifeStage;
  dietTier: DietTier;
  goal: MemberGoal;
  addonIds: string[];
  age?: number;
  gender?: BiologicalGender;
  heightCm?: number;
  weightKg?: number;
  activity?: ActivityLevelId;
}

export const DEFAULT_MEMBER_BODY_BY_STAGE: Record<
  MemberLifeStage,
  {
    age: number;
    gender: BiologicalGender;
    heightCm: number;
    weightKg: number;
    activity: ActivityLevelId;
  }
> = {
  kid: { age: 8, gender: "male", heightCm: 128, weightKg: 27, activity: "active" },
  teen: { age: 15, gender: "male", heightCm: 165, weightKg: 54, activity: "active" },
  adult: { age: 30, gender: "male", heightCm: 174, weightKg: 72, activity: "moderate" },
  senior: { age: 64, gender: "female", heightCm: 158, weightKg: 62, activity: "light" },
};

export function mapMemberGoalToNutritionGoal(goal: MemberGoal): NutritionGoalId {
  if (goal === "fat_cut") return "fat_loss";
  if (goal === "athletic" || goal === "growth") return "muscle_gain";
  return "maintain";
}

export function resolveMemberBodyFixture(member: FamilyMember): {
  age: number;
  gender: BiologicalGender;
  heightCm: number;
  weightKg: number;
  activity: ActivityLevelId;
} {
  const defaults = DEFAULT_MEMBER_BODY_BY_STAGE[member.lifeStage] ?? DEFAULT_MEMBER_BODY_BY_STAGE.adult;
  const age = Math.max(1, Math.min(120, Math.round(Number(member.age) || defaults.age)));
  const heightCm = Math.max(50, Math.min(230, Math.round(Number(member.heightCm) || defaults.heightCm)));
  const weightKg = Math.max(7, Math.min(200, Math.round((Number(member.weightKg) || defaults.weightKg) * 10) / 10));
  const gender: BiologicalGender = member.gender === "female" ? "female" : member.gender === "male" ? "male" : defaults.gender;
  const validActivities: ActivityLevelId[] = ["sedentary", "light", "moderate", "active", "athlete"];
  const activity: ActivityLevelId =
    member.activity && validActivities.includes(member.activity)
      ? member.activity
      : defaults.activity;
  return { age, gender, heightCm, weightKg, activity };
}

export interface BatchSubgroup {
  id: string;
  label: string;
  count: number;
  dietTier: DietTier;
  lifeStage: MemberLifeStage;
}

export interface BatchBudgetConfig {
  batchName: string;
  category: BatchCategory;
  membersCount: number;
  mealsPerMemberPerDay: 1 | 2 | 3 | 4;
  sourcingMode: SourcingMode;
  defaultDietTier: DietTier;
  addonIds: string[];
  /** Custom split by subgroup; automatically tracks total members if aligned or scales remainder */
  subgroups: BatchSubgroup[];
}

export interface CostBreakdownSlice {
  id: string;
  label: string;
  dailyInr: number;
  monthlyInr: number;
  sharePct: number;
}

export interface LineItemSummary {
  id: string;
  title: string;
  subtitle: string;
  membersRepresented: number;
  dailyKcal: number;
  dailyProteinG: number;
  dailyInr: number;
  monthlyInr: number;
}

export interface BudgetPlanCalculation {
  base: BudgetPlanBase;
  headcount: number;
  dailyGrossInr: number;
  bulkDiscountPct: number;
  dailyDiscountInr: number;
  dailyNetInr: number;
  weeklyNetInr: number;
  monthlyNetInr: number;
  perMemberDailyInr: number;
  perMemberMonthlyInr: number;
  totalDailyKcal: number;
  totalDailyProteinG: number;
  tierBadgeLabel: string;
  categories: CostBreakdownSlice[];
  lineItems: LineItemSummary[];
  optimizationTip: string;
}

function buildCategorySlices(
  foodDailyInr: number,
  addonsDailyInr: number,
  sourcingMode: SourcingMode,
  discountFactor: number
): CostBreakdownSlice[] {
  const netFood = foodDailyInr * discountFactor;
  const logisticsShare =
    sourcingMode === "boxed_delivery"
      ? netFood * 0.14
      : sourcingMode === "hybrid_prep"
        ? netFood * 0.06
        : 0;
  const rawIngredients = Math.max(0, netFood - logisticsShare);

  const rawSlices = [
    { id: "protein", label: "Protein, Dairy & Eggs/Meat", dailyInr: rawIngredients * 0.39 },
    { id: "produce", label: "Fresh Vegetables, Greens & Fruits", dailyInr: rawIngredients * 0.27 },
    { id: "grains", label: "Grains, Millets, Rice & Dals", dailyInr: rawIngredients * 0.21 },
    { id: "fats", label: "Healthy Oils, Nuts & Spices", dailyInr: rawIngredients * 0.13 },
    {
      id: "addons",
      label: "Add-ons, Supplements & Logistics",
      dailyInr: addonsDailyInr + logisticsShare,
    },
  ];

  const total = Math.max(
    1,
    rawSlices.reduce((acc, s) => acc + s.dailyInr, 0)
  );

  return rawSlices.map((s) => ({
    id: s.id,
    label: s.label,
    dailyInr: Number(s.dailyInr.toFixed(2)),
    monthlyInr: Number((s.dailyInr * 30).toFixed(2)),
    sharePct: Math.round((s.dailyInr / total) * 100),
  }));
}

export interface SyncedPersonalNutritionTarget {
  targetKcal: number;
  proteinG: number;
  age?: number;
  gender?: "male" | "female";
  bmi?: number;
}

export function calculatePersonalBudget(
  cfg: PersonalBudgetConfig,
  syncedDiet?: SyncedPersonalNutritionTarget | null
): BudgetPlanCalculation {
  const tier = DIET_TIER_META[cfg.dietTier];
  const sourcing = SOURCING_MODE_META[cfg.sourcingMode];
  const goal = MEMBER_GOAL_META[cfg.goal];

  const mealFreqFactor =
    cfg.mealsPerDay === 2
      ? 0.86
      : cfg.mealsPerDay === 3
        ? 1.0
        : cfg.mealsPerDay === 4
          ? 1.08
          : 1.15;

  const syncedNutritionScale = syncedDiet
    ? 0.6 * Math.max(0.55, Math.min(1.55, syncedDiet.targetKcal / tier.baseKcal)) +
      0.4 * Math.max(0.6, Math.min(1.6, syncedDiet.proteinG / tier.baseProteinG))
    : null;

  const baseFoodDaily =
    syncedNutritionScale !== null
      ? tier.baseDailyInr *
        sourcing.costFactor *
        syncedNutritionScale *
        mealFreqFactor
      : tier.baseDailyInr * sourcing.costFactor * goal.costMultiplier * mealFreqFactor;

  const baseMealKcal = syncedDiet
    ? Math.round(syncedDiet.targetKcal)
    : Math.round(tier.baseKcal * goal.kcalMultiplier);
  const baseMealProtein = syncedDiet
    ? Math.round(syncedDiet.proteinG)
    : Math.round(tier.baseProteinG * goal.proteinMultiplier);

  const activeAddons = BUDGET_ADDONS.filter((a) => cfg.addonIds.includes(a.id));
  const addonsDaily = activeAddons.reduce((s, a) => s + a.dailyInrPerPerson, 0);

  const dailyKcal =
    baseMealKcal + activeAddons.reduce((s, a) => s + a.kcalBonus, 0);
  const dailyProteinG =
    baseMealProtein + activeAddons.reduce((s, a) => s + a.proteinBonusG, 0);

  const dailyNet = baseFoodDaily + addonsDaily;
  const lineItems: LineItemSummary[] = [
    {
      id: "personal-base",
      title: `${tier.label} · ${cfg.mealsPerDay} Meals/Day`,
      subtitle: syncedDiet
        ? `${goal.label} · ${sourcing.label} · Synced (${syncedDiet.targetKcal} kcal / ${syncedDiet.proteinG}g P)`
        : `${goal.label} · ${sourcing.label}`,
      membersRepresented: 1,
      dailyKcal: baseMealKcal,
      dailyProteinG: baseMealProtein,
      dailyInr: Number(baseFoodDaily.toFixed(2)),
      monthlyInr: Number((baseFoodDaily * 30).toFixed(2)),
    },
    ...activeAddons.map((addon) => ({
      id: addon.id,
      title: addon.label,
      subtitle: addon.description,
      membersRepresented: 1,
      dailyKcal: addon.kcalBonus,
      dailyProteinG: addon.proteinBonusG,
      dailyInr: addon.dailyInrPerPerson,
      monthlyInr: addon.dailyInrPerPerson * 30,
    })),
  ];

  const optimizationTip =
    cfg.sourcingMode === "boxed_delivery"
      ? `Switching to Hybrid Prep saves ~28% monthly while keeping your ${dailyProteinG}g protein target intact.`
      : cfg.addonIds.includes("whey_isolate")
        ? "Sattu + curd + roasted chana covers 20g post-workout protein at half the cost per gram if needed."
        : "Home/Mandi bulk pulses & seasonal greens already give optimal cost per gram of protein.";

  return {
    base: "personal",
    headcount: 1,
    dailyGrossInr: Number(dailyNet.toFixed(2)),
    bulkDiscountPct: 0,
    dailyDiscountInr: 0,
    dailyNetInr: Number(dailyNet.toFixed(2)),
    weeklyNetInr: Number((dailyNet * 7).toFixed(2)),
    monthlyNetInr: Number((dailyNet * 30).toFixed(2)),
    perMemberDailyInr: Number(dailyNet.toFixed(2)),
    perMemberMonthlyInr: Number((dailyNet * 30).toFixed(2)),
    totalDailyKcal: dailyKcal,
    totalDailyProteinG: dailyProteinG,
    tierBadgeLabel: syncedDiet
      ? "1 Person Plan · Balanced Diet Synced"
      : "1 Person Plan",
    categories: buildCategorySlices(baseFoodDaily, addonsDaily, cfg.sourcingMode, 1),
    lineItems,
    optimizationTip,
  };
}

export function getFamilyBulkDiscountPct(memberCount: number): number {
  if (memberCount <= 1) return 0;
  if (memberCount === 2) return 5;
  if (memberCount === 3) return 8;
  if (memberCount === 4) return 11;
  if (memberCount <= 6) return 14;
  return 16;
}

export function calculateFamilyBudget(
  members: FamilyMember[],
  sourcingMode: SourcingMode,
  householdAddonIds: string[],
  originCountryId: OriginCountryId = "IN"
): BudgetPlanCalculation {
  const safeMembers = members.length > 0 ? members : [];
  const headcount = safeMembers.length;
  const sourcing = SOURCING_MODE_META[sourcingMode];
  const discountPct = getFamilyBulkDiscountPct(headcount);
  const discountFactor = 1 - discountPct / 100;

  let grossFoodDaily = 0;
  let memberAddonsDaily = 0;
  let totalKcal = 0;
  let totalProtein = 0;

  const lineItems: LineItemSummary[] = safeMembers.map((m) => {
    const tier = DIET_TIER_META[m.dietTier];
    const stage = LIFE_STAGE_META[m.lifeStage];
    const goal = MEMBER_GOAL_META[m.goal];
    const hasCustomBody =
      Number.isFinite(Number(m.heightCm)) &&
      Number(m.heightCm) > 0 &&
      Number.isFinite(Number(m.weightKg)) &&
      Number(m.weightKg) > 0;
    const fixture = resolveMemberBodyFixture(m);
    const bodyRes = hasCustomBody
      ? calculateFullBodyNutrition({
          age: fixture.age,
          gender: fixture.gender,
          heightCm: fixture.heightCm,
          weightKg: fixture.weightKg,
          activity: fixture.activity,
          goal: mapMemberGoalToNutritionGoal(m.goal),
          unitSystem: "metric",
          originCountry: originCountryId,
        })
      : null;

    const memberFood = bodyRes
      ? tier.baseDailyInr *
        sourcing.costFactor *
        (0.6 * Math.max(0.55, Math.min(1.55, bodyRes.targetKcal / tier.baseKcal)) +
          0.4 * Math.max(0.55, Math.min(1.6, bodyRes.proteinG / tier.baseProteinG)))
      : tier.baseDailyInr *
        sourcing.costFactor *
        stage.portionFactor *
        goal.costMultiplier;

    const memberAddons = BUDGET_ADDONS.filter((a) => m.addonIds.includes(a.id));
    const memberAddonCost = memberAddons.reduce(
      (sum, a) => sum + a.dailyInrPerPerson,
      0
    );

    const memberKcal = bodyRes
      ? Math.round(bodyRes.targetKcal + memberAddons.reduce((sum, a) => sum + a.kcalBonus, 0))
      : Math.round(
          tier.baseKcal * stage.portionFactor * goal.kcalMultiplier +
            memberAddons.reduce((sum, a) => sum + a.kcalBonus, 0)
        );
    const memberProtein = bodyRes
      ? Math.round(bodyRes.proteinG + memberAddons.reduce((sum, a) => sum + a.proteinBonusG, 0))
      : Math.round(
          tier.baseProteinG * stage.proteinFactor * goal.proteinMultiplier +
            memberAddons.reduce((sum, a) => sum + a.proteinBonusG, 0)
        );

    grossFoodDaily += memberFood;
    memberAddonsDaily += memberAddonCost;
    totalKcal += memberKcal;
    totalProtein += memberProtein;

    const netMemberDaily = memberFood * discountFactor + memberAddonCost;
    const addonLabels =
      memberAddons.length > 0
        ? ` + ${memberAddons.length} add-on${memberAddons.length > 1 ? "s" : ""}`
        : "";
    const fixtureNote = bodyRes
      ? ` · ${fixture.heightCm} cm / ${fixture.weightKg} kg · BMI ${bodyRes.bmi.toFixed(1)}`
      : "";

    return {
      id: m.id,
      title: m.name.trim() || `${stage.label} Member`,
      subtitle: `${stage.label} (${bodyRes ? `${fixture.age} yrs` : stage.ageHint})${fixtureNote} · ${tier.label} · ${goal.label}${addonLabels}`,
      membersRepresented: 1,
      dailyKcal: memberKcal,
      dailyProteinG: memberProtein,
      dailyInr: Number(netMemberDaily.toFixed(2)),
      monthlyInr: Number((netMemberDaily * 30).toFixed(2)),
    };
  });

  // Household shared add-ons (e.g., whole-family delivery or shared pantry nuts/seeds)
  const sharedAddons = BUDGET_ADDONS.filter((a) =>
    householdAddonIds.includes(a.id)
  );
  const sharedAddonsDaily = sharedAddons.reduce((sum, a) => {
    // Delivery logistics is flat per household (1.35x single fee), food packs scale by headcount * 0.85
    if (a.id === "delivery_logistics") {
      return sum + (headcount > 0 ? a.dailyInrPerPerson * 1.35 : 0);
    }
    return sum + a.dailyInrPerPerson * Math.max(1, headcount) * 0.85;
  }, 0);

  if (headcount > 0) {
    sharedAddons.forEach((sa) => {
      const saDaily =
        sa.id === "delivery_logistics"
          ? sa.dailyInrPerPerson * 1.35
          : sa.dailyInrPerPerson * headcount * 0.85;
      totalKcal += sa.kcalBonus * headcount;
      totalProtein += sa.proteinBonusG * headcount;
      lineItems.push({
        id: `shared-${sa.id}`,
        title: `${sa.label} (Household Pack)`,
        subtitle: `Shared across ${headcount} member${headcount > 1 ? "s" : ""}`,
        membersRepresented: headcount,
        dailyKcal: sa.kcalBonus * headcount,
        dailyProteinG: sa.proteinBonusG * headcount,
        dailyInr: Number(saDaily.toFixed(2)),
        monthlyInr: Number((saDaily * 30).toFixed(2)),
      });
    });
  }

  const totalAddonsDaily = memberAddonsDaily + sharedAddonsDaily;
  const dailyGross = grossFoodDaily + totalAddonsDaily;
  const dailyDiscount = grossFoodDaily * (discountPct / 100);
  const dailyNet = Math.max(0, dailyGross - dailyDiscount);

  const perMemberDaily = headcount > 0 ? dailyNet / headcount : 0;

  return {
    base: "family",
    headcount,
    dailyGrossInr: Number(dailyGross.toFixed(2)),
    bulkDiscountPct: discountPct,
    dailyDiscountInr: Number(dailyDiscount.toFixed(2)),
    dailyNetInr: Number(dailyNet.toFixed(2)),
    weeklyNetInr: Number((dailyNet * 7).toFixed(2)),
    monthlyNetInr: Number((dailyNet * 30).toFixed(2)),
    perMemberDailyInr: Number(perMemberDaily.toFixed(2)),
    perMemberMonthlyInr: Number((perMemberDaily * 30).toFixed(2)),
    totalDailyKcal: totalKcal,
    totalDailyProteinG: totalProtein,
    tierBadgeLabel:
      headcount > 1
        ? `${headcount} Members · ${discountPct}% Family Kitchen Savings`
        : `${headcount} Member`,
    categories: buildCategorySlices(
      grossFoodDaily,
      totalAddonsDaily,
      sourcingMode,
      discountFactor
    ),
    lineItems,
    optimizationTip:
      headcount >= 3
        ? `Buying grains, paneer/curd, and seasonal produce together lowers your family per-head cost by ${discountPct}%.`
        : "Add family members to unlock shared-kitchen bulk staple savings up to 16%.",
  };
}

export const BATCH_CATEGORY_META: Record<
  BatchCategory,
  { label: string; mealFactor: number; focusNote: string }
> = {
  school: {
    label: "School / Youth Nutrition",
    mealFactor: 0.78,
    focusNote: "Balanced growth carbs, iron, calcium & kid-friendly portions",
  },
  sports_academy: {
    label: "Sports Academy / Hostel",
    mealFactor: 1.15,
    focusNote: "High glycogen & 120g+ athletic recovery protein capacity",
  },
  fitness_camp: {
    label: "Fitness / Bootcamp Cohort",
    mealFactor: 1.02,
    focusNote: "Macro-counted lean meal boxes & pre/post workout fueling",
  },
  corporate: {
    label: "Corporate Wellness Team",
    mealFactor: 0.96,
    focusNote: "Energy-steady workday lunch + clean high-protein snack",
  },
};

export function getBatchTierDiscount(membersCount: number): {
  pct: number;
  tierName: string;
} {
  if (membersCount >= 75) {
    return { pct: 22, tierName: "Institutional / Campus (75+)" };
  }
  if (membersCount >= 30) {
    return { pct: 16, tierName: "Academy / Division (30–74)" };
  }
  if (membersCount >= 15) {
    return { pct: 10, tierName: "Squad / Classroom (15–29)" };
  }
  if (membersCount >= 5) {
    return { pct: 5, tierName: "Small Cohort (5–14)" };
  }
  return { pct: 0, tierName: "Starter (< 5)" };
}

export function calculateBatchBudget(cfg: BatchBudgetConfig): BudgetPlanCalculation {
  const safeCount = Math.max(1, Math.min(500, Math.round(cfg.membersCount)));
  const category = BATCH_CATEGORY_META[cfg.category];
  const sourcing = SOURCING_MODE_META[cfg.sourcingMode];
  const tierInfo = getBatchTierDiscount(safeCount);
  const discountFactor = 1 - tierInfo.pct / 100;

  // Portion of full-day food covered by batch meal slots
  const slotRatio =
    cfg.mealsPerMemberPerDay === 1
      ? 0.42
      : cfg.mealsPerMemberPerDay === 2
        ? 0.68
        : cfg.mealsPerMemberPerDay === 3
          ? 0.92
          : 1.06;

  // Reconcile subgroups with total batch headcount
  const allocatedCount = cfg.subgroups.reduce(
    (s, g) => s + Math.max(0, Math.round(g.count)),
    0
  );

  const normalizedGroups: BatchSubgroup[] =
    cfg.subgroups.length > 0 && allocatedCount > 0
      ? allocatedCount >= safeCount
        ? cfg.subgroups.map((g, idx) => {
            if (allocatedCount === safeCount) return g;
            // Pro-rata scale when headcount slider moves below sum
            const scaled =
              idx === cfg.subgroups.length - 1
                ? Math.max(
                    0,
                    safeCount -
                      cfg.subgroups
                        .slice(0, -1)
                        .reduce(
                          (acc, x) =>
                            acc + Math.round((x.count / allocatedCount) * safeCount),
                          0
                        )
                  )
                : Math.round((g.count / allocatedCount) * safeCount);
            return { ...g, count: scaled };
          })
        : [
            ...cfg.subgroups,
            {
              id: "batch-general-remainder",
              label: "Remaining General Roster",
              count: safeCount - allocatedCount,
              dietTier: cfg.defaultDietTier,
              lifeStage: cfg.category === "school" ? "kid" : "adult",
            },
          ]
      : [
          {
            id: "batch-unified",
            label: `${category.label} Cohort`,
            count: safeCount,
            dietTier: cfg.defaultDietTier,
            lifeStage: cfg.category === "school" ? "kid" : "adult",
          },
        ];

  let grossFoodDaily = 0;
  let totalKcal = 0;
  let totalProtein = 0;

  const activeAddons = BUDGET_ADDONS.filter((a) => cfg.addonIds.includes(a.id));

  const lineItems: LineItemSummary[] = normalizedGroups
    .filter((g) => g.count > 0)
    .map((group) => {
      const diet = DIET_TIER_META[group.dietTier];
      const stage = LIFE_STAGE_META[group.lifeStage];

      const perPersonGrossFood =
        diet.baseDailyInr *
        sourcing.costFactor *
        category.mealFactor *
        stage.portionFactor *
        slotRatio;

      const groupGrossFood = perPersonGrossFood * group.count;
      const groupNetFood = groupGrossFood * discountFactor;

      const groupKcal = Math.round(
        diet.baseKcal *
          stage.portionFactor *
          slotRatio *
          group.count *
          (cfg.category === "sports_academy" ? 1.12 : 1)
      );
      const groupProtein = Math.round(
        diet.baseProteinG *
          stage.proteinFactor *
          slotRatio *
          group.count *
          (cfg.category === "sports_academy" ? 1.16 : 1)
      );

      grossFoodDaily += groupGrossFood;
      totalKcal += groupKcal;
      totalProtein += groupProtein;

      return {
        id: group.id,
        title: `${group.label} (${group.count} members)`,
        subtitle: `${stage.label} · ${diet.label} · ${cfg.mealsPerMemberPerDay} meal${cfg.mealsPerMemberPerDay > 1 ? "s" : ""}/day`,
        membersRepresented: group.count,
        dailyKcal: groupKcal,
        dailyProteinG: groupProtein,
        dailyInr: Number(groupNetFood.toFixed(2)),
        monthlyInr: Number((groupNetFood * 30).toFixed(2)),
      };
    });

  // Batch add-ons scale with wholesale efficiency
  let addonsDailyTotal = 0;
  activeAddons.forEach((addon) => {
    const bulkAddonFactor =
      addon.id === "delivery_logistics"
        ? Math.max(0.28, 0.72 - tierInfo.pct * 0.015)
        : 1 - (tierInfo.pct * 0.5) / 100;
    const addonCost = addon.dailyInrPerPerson * safeCount * bulkAddonFactor;
    addonsDailyTotal += addonCost;
    totalKcal += addon.kcalBonus * safeCount;
    totalProtein += addon.proteinBonusG * safeCount;

    lineItems.push({
      id: `batch-addon-${addon.id}`,
      title: `${addon.label} (Batch × ${safeCount})`,
      subtitle: `${addon.description} · Batch efficiency pricing`,
      membersRepresented: safeCount,
      dailyKcal: addon.kcalBonus * safeCount,
      dailyProteinG: addon.proteinBonusG * safeCount,
      dailyInr: Number(addonCost.toFixed(2)),
      monthlyInr: Number((addonCost * 30).toFixed(2)),
    });
  });

  const dailyGross = grossFoodDaily + addonsDailyTotal;
  const dailyDiscount = grossFoodDaily * (tierInfo.pct / 100);
  const dailyNet = Math.max(0, dailyGross - dailyDiscount);
  const perMemberDaily = dailyNet / safeCount;

  return {
    base: "batch",
    headcount: safeCount,
    dailyGrossInr: Number(dailyGross.toFixed(2)),
    bulkDiscountPct: tierInfo.pct,
    dailyDiscountInr: Number(dailyDiscount.toFixed(2)),
    dailyNetInr: Number(dailyNet.toFixed(2)),
    weeklyNetInr: Number((dailyNet * 7).toFixed(2)),
    monthlyNetInr: Number((dailyNet * 30).toFixed(2)),
    perMemberDailyInr: Number(perMemberDaily.toFixed(2)),
    perMemberMonthlyInr: Number((perMemberDaily * 30).toFixed(2)),
    totalDailyKcal: totalKcal,
    totalDailyProteinG: totalProtein,
    tierBadgeLabel: `${tierInfo.tierName} · ${tierInfo.pct}% Volume Discount`,
    categories: buildCategorySlices(
      grossFoodDaily,
      addonsDailyTotal,
      cfg.sourcingMode,
      discountFactor
    ),
    lineItems,
    optimizationTip:
      safeCount < 30
        ? `Scaling from ${safeCount} to 30+ members unlocks the 16% Academy volume tier, dropping per-member cost noticeably.`
        : `At ${safeCount} members (${tierInfo.pct}% bulk discount), batch procurement drops your per-member food cost substantially.`,
  };
}

export const DEFAULT_FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: "fam-self",
    name: "Self (Primary Athlete)",
    lifeStage: "adult",
    dietTier: "high_protein_veg",
    goal: "athletic",
    addonIds: ["whey_isolate"],
    age: 29,
    gender: "male",
    heightCm: 176,
    weightKg: 74,
    activity: "active",
  },
  {
    id: "fam-spouse",
    name: "Partner / Spouse",
    lifeStage: "adult",
    dietTier: "sattvic_veg",
    goal: "balanced",
    addonIds: [],
    age: 27,
    gender: "female",
    heightCm: 162,
    weightKg: 58,
    activity: "moderate",
  },
  {
    id: "fam-child",
    name: "Child (School Age)",
    lifeStage: "kid",
    dietTier: "sattvic_veg",
    goal: "growth",
    addonIds: ["kid_growth"],
    age: 8,
    gender: "male",
    heightCm: 128,
    weightKg: 27,
    activity: "active",
  },
  {
    id: "fam-senior",
    name: "Parent (Senior 60+)",
    lifeStage: "senior",
    dietTier: "sattvic_veg",
    goal: "balanced",
    addonIds: ["senior_joint"],
    age: 64,
    gender: "female",
    heightCm: 158,
    weightKg: 62,
    activity: "light",
  },
];

export const DEFAULT_BATCH_SUBGROUPS: BatchSubgroup[] = [
  {
    id: "grp-veg",
    label: "Vegetarian Track & Field Squad",
    count: 18,
    dietTier: "high_protein_veg",
    lifeStage: "adult",
  },
  {
    id: "grp-nonveg",
    label: "Egg / Lean Meat Strength Group",
    count: 12,
    dietTier: "nonveg_lean",
    lifeStage: "adult",
  },
];

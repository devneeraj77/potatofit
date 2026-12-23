import {
  BUDGET_ADDONS,
  DIET_TIER_META,
  SOURCING_MODE_META,
  calculateBatchBudget,
  calculateFamilyBudget,
  calculatePersonalBudget,
  type BudgetPlanBase,
  type BudgetPlanCalculation,
  type BatchCategory,
  type BatchSubgroup,
  type DietTier,
  type FamilyMember,
  type PersonalBudgetConfig,
  type SourcingMode,
  type SyncedPersonalNutritionTarget,
} from "@/lib/budget-planner-data";

export interface BudgetSuggestionOption {
  id: string;
  rankLabel: string;
  title: string;
  subtitle: string;
  fitsBudget: boolean;
  monthlyNetInr: number;
  dailyNetInr: number;
  varianceInr: number; // positive = savings inside cap, negative = overage
  proteinG: number;
  kcal: number;
  proteinPer100Inr: number;
  sourcingMode: SourcingMode;
  dietTier: DietTier;
  mealsPerDay: number;
  addonIds: string[];
  highlights: string[];
}

export interface BudgetFitReport {
  monthlyCapInr: number;
  floorMonthlyInr: number;
  isBelowFloor: boolean;
  suggestions: BudgetSuggestionOption[];
}

export interface GenerateBudgetSuggestionsInput {
  base: BudgetPlanBase;
  monthlyCapInr: number;
  personal: PersonalBudgetConfig;
  syncedPersonalTarget: SyncedPersonalNutritionTarget | null;
  familySourcing: SourcingMode;
  familyMembers: FamilyMember[];
  familyHouseholdAddons: string[];
  batchName: string;
  batchCategory: BatchCategory;
  batchMembersCount: number;
  batchMealsPerDay: 1 | 2 | 3 | 4;
  batchSourcing: SourcingMode;
  batchDefaultDiet: DietTier;
  batchAddons: string[];
  batchSubgroups: BatchSubgroup[];
}

const SOURCING_OPTIONS: SourcingMode[] = ["home_mandi", "hybrid_prep", "boxed_delivery"];
const DIET_OPTIONS: DietTier[] = [
  "sattvic_veg",
  "eggetarian",
  "high_protein_veg",
  "nonveg_lean",
];

function evaluateCandidate(
  input: GenerateBudgetSuggestionsInput,
  sourcingMode: SourcingMode,
  dietTier: DietTier,
  mealsPerDay: number,
  addonIds: string[]
): BudgetPlanCalculation {
  if (input.base === "personal") {
    const safeMeals: 2 | 3 | 4 | 6 =
      mealsPerDay <= 2 ? 2 : mealsPerDay === 3 ? 3 : mealsPerDay <= 5 ? 4 : 6;
    return calculatePersonalBudget(
      {
        ...input.personal,
        sourcingMode,
        dietTier,
        mealsPerDay: safeMeals,
        addonIds,
      },
      input.syncedPersonalTarget
    );
  }

  if (input.base === "family") {
    const householdAllowed = new Set(["nuts_seeds", "electrolytes", "delivery_logistics"]);
    const nextHousehold = addonIds.filter((id) => householdAllowed.has(id));
    const nextMembers = input.familyMembers.map((m) => ({
      ...m,
      dietTier: m.lifeStage === "adult" ? dietTier : m.dietTier,
      addonIds: m.addonIds.filter((id) => addonIds.includes(id)),
    }));
    return calculateFamilyBudget(nextMembers, sourcingMode, nextHousehold);
  }

  const safeBatchMeals: 1 | 2 | 3 | 4 =
    mealsPerDay <= 1 ? 1 : mealsPerDay === 2 ? 2 : mealsPerDay === 3 ? 3 : 4;
  const nextSubgroups = input.batchSubgroups.map((g, idx) =>
    idx === 0 ? { ...g, dietTier } : g
  );
  return calculateBatchBudget({
    batchName: input.batchName,
    category: input.batchCategory,
    membersCount: input.batchMembersCount,
    mealsPerMemberPerDay: safeBatchMeals,
    sourcingMode,
    defaultDietTier: dietTier,
    addonIds,
    subgroups: nextSubgroups,
  });
}

function getAddonCandidates(base: BudgetPlanBase): string[][] {
  const allowed = BUDGET_ADDONS.filter((a) => a.scopes.includes(base)).map((a) => a.id);
  const pools: string[][] = [
    [],
    ["nuts_seeds"],
    ["whey_isolate"],
    ["electrolytes"],
    ["whey_isolate", "nuts_seeds"],
    ["nuts_seeds", "electrolytes"],
  ];
  return pools.map((list) => list.filter((id) => allowed.includes(id)));
}

function buildHighlights(
  sourcingMode: SourcingMode,
  dietTier: DietTier,
  mealsPerDay: number,
  addonIds: string[],
  base: BudgetPlanBase
): string[] {
  const lines = [
    SOURCING_MODE_META[sourcingMode].label,
    `${DIET_TIER_META[dietTier].label} · ${mealsPerDay} meal${mealsPerDay === 1 ? "" : "s"}/day`,
  ];
  if (addonIds.length > 0) {
    const names = addonIds
      .map((id) => BUDGET_ADDONS.find((a) => a.id === id)?.label.split(" ")[0] ?? id)
      .join(", ");
    lines.push(`Includes ${names}`);
  } else {
    lines.push(base === "family" ? "Core household staples only" : "Whole-food base only");
  }
  return lines;
}

export function generateSuggestedBudgetPlans(
  input: GenerateBudgetSuggestionsInput
): BudgetFitReport {
  const mealChoices =
    input.base === "personal"
      ? [2, 3, 4]
      : input.base === "family"
        ? [3]
        : [1, 2, 3];
  const addonPools = getAddonCandidates(input.base);

  const candidates: BudgetSuggestionOption[] = [];
  const seenKey = new Set<string>();

  for (const sourcingMode of SOURCING_OPTIONS) {
    for (const dietTier of DIET_OPTIONS) {
      for (const mealsPerDay of mealChoices) {
        for (const addonIds of addonPools) {
          const key = `${sourcingMode}|${dietTier}|${mealsPerDay}|${[...addonIds].sort().join(",")}`;
          if (seenKey.has(key)) continue;
          seenKey.add(key);

          const calc = evaluateCandidate(input, sourcingMode, dietTier, mealsPerDay, addonIds);
          const varianceInr = input.monthlyCapInr - calc.monthlyNetInr;
          const proteinPer100Inr = Number(
            ((calc.totalDailyProteinG / Math.max(1, calc.dailyNetInr)) * 100).toFixed(1)
          );

          candidates.push({
            id: key,
            rankLabel: "",
            title: DIET_TIER_META[dietTier].label,
            subtitle: SOURCING_MODE_META[sourcingMode].label,
            fitsBudget: varianceInr >= 0,
            monthlyNetInr: calc.monthlyNetInr,
            dailyNetInr: calc.dailyNetInr,
            varianceInr,
            proteinG: calc.totalDailyProteinG,
            kcal: calc.totalDailyKcal,
            proteinPer100Inr,
            sourcingMode,
            dietTier,
            mealsPerDay,
            addonIds,
            highlights: buildHighlights(sourcingMode, dietTier, mealsPerDay, addonIds, input.base),
          });
        }
      }
    }
  }

  const byCheapest = [...candidates].sort((a, b) => a.monthlyNetInr - b.monthlyNetInr);
  const floorPlan = byCheapest[0];
  const fitting = candidates.filter((c) => c.fitsBudget);

  if (!floorPlan) {
    return {
      monthlyCapInr: input.monthlyCapInr,
      floorMonthlyInr: 0,
      isBelowFloor: false,
      suggestions: [],
    };
  }

  const isBelowFloor = fitting.length === 0;
  const pool = isBelowFloor ? byCheapest.slice(0, 12) : fitting;

  // 1. Best Fit in Budget (uses budget efficiently with strong protein & balanced sourcing)
  const bestFit = [...pool].sort((a, b) => {
    const scoreA = a.proteinG * 1.4 - Math.abs(a.varianceInr) * 0.008 + (a.sourcingMode === "hybrid_prep" ? 12 : 0);
    const scoreB = b.proteinG * 1.4 - Math.abs(b.varianceInr) * 0.008 + (b.sourcingMode === "hybrid_prep" ? 12 : 0);
    return scoreB - scoreA;
  })[0];

  // 2. Max Protein per Currency Unit
  const maxProtein = [...pool].sort((a, b) => {
    if (b.proteinPer100Inr !== a.proteinPer100Inr) {
      return b.proteinPer100Inr - a.proteinPer100Inr;
    }
    return b.proteinG - a.proteinG;
  })[0];

  // 3. Leanest Cost / Maximum Buffer
  const leanest = [...pool].sort((a, b) => a.monthlyNetInr - b.monthlyNetInr)[0];

  const picked: BudgetSuggestionOption[] = [];
  const usedIds = new Set<string>();

  const pushUnique = (
    opt: BudgetSuggestionOption | undefined,
    rankLabel: string,
    titlePrefix: string
  ) => {
    if (!opt || usedIds.has(opt.id)) return;
    usedIds.add(opt.id);
    picked.push({
      ...opt,
      rankLabel,
      title: `${titlePrefix} — ${opt.title}`,
    });
  };

  pushUnique(
    bestFit,
    isBelowFloor ? "Closest baseline" : "Best fit",
    isBelowFloor ? "Closest" : "Balanced"
  );
  pushUnique(maxProtein, "Highest protein efficiency", "Protein-first");
  pushUnique(leanest, "Lowest cost floor", "Essential");

  // Ensure up to 3 distinct suggestions if duplicates collapsed
  for (const fallback of pool) {
    if (picked.length >= 3) break;
    if (!usedIds.has(fallback.id)) {
      usedIds.add(fallback.id);
      picked.push({
        ...fallback,
        rankLabel: "Alternative option",
        title: `Alternative — ${fallback.title}`,
      });
    }
  }

  return {
    monthlyCapInr: input.monthlyCapInr,
    floorMonthlyInr: Math.ceil(floorPlan.monthlyNetInr),
    isBelowFloor,
    suggestions: picked.slice(0, 3),
  };
}

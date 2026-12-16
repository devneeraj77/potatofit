import type { OriginCountryId } from "@/lib/origin-country-standards";
import type {
  BatchCategory,
  BatchSubgroup,
  BudgetPlanBase,
  BudgetPlanCalculation,
  DietTier,
  FamilyMember,
  PersonalBudgetConfig,
  SourcingMode,
  SyncedPersonalNutritionTarget,
} from "@/lib/budget-planner-data";

export type AiOptimizationFocus =
  | "hit_set_cap"
  | "max_protein_value"
  | "family_growth"
  | "batch_efficiency";

export const AI_FOCUS_META: Record<
  AiOptimizationFocus,
  { label: string; shortHint: string }
> = {
  hit_set_cap: {
    label: "Fit My Set Budget Cap",
    shortHint: "Prioritize getting monthly spend safely under your target cap",
  },
  max_protein_value: {
    label: "Max Protein per Currency",
    shortHint: "Maximize daily protein yield within your budget allowance",
  },
  family_growth: {
    label: "Whole-Family Micronutrients",
    shortHint: "Balance iron, calcium, and protein across every age stage",
  },
  batch_efficiency: {
    label: "Bulk Procurement Efficiency",
    shortHint: "Optimize mandi/wholesale sourcing and meal-slot logistics",
  },
};

export interface AiBudgetOptimizeRequest {
  planBase: BudgetPlanBase;
  countryId: OriginCountryId;
  monthlyCapInr: number;
  focus: AiOptimizationFocus;
  userNote?: string;
  syncedBalancedDiet?: SyncedPersonalNutritionTarget | null;
  personal: PersonalBudgetConfig;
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

export interface AiSmartSwap {
  replaceItem: string;
  useInstead: string;
  nutritionBenefit: string;
  estimatedSavingsNote: string;
}

export interface AiMemberAdjustment {
  targetLabel: string;
  changeSummary: string;
  reason: string;
}

export interface AiBudgetOptimizationPlan {
  strategyHeadline: string;
  strategySummary: string;
  projectedMonthlySavingsPct: number;
  fitsTargetCap: boolean;
  recommendedSourcingMode: SourcingMode;
  recommendedDietTier: DietTier;
  recommendedMealsPerDay: number;
  recommendedAddonIds: string[];
  smartSwaps: AiSmartSwap[];
  memberAdjustments: AiMemberAdjustment[];
  weeklyActionChecklist: string[];
  baselineMonthlyInr: number;
  projectedMonthlyInr: number;
  projectedDailyProteinG: number;
  projectedDailyKcal: number;
  projectedCalc: BudgetPlanCalculation;
}

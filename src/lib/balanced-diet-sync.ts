import type { DietPreference } from "@/lib/balanced-diet-data";
import type {
  ActivityLevelId,
  BiologicalGender,
  NutritionGoalId,
  UnitSystem,
} from "@/lib/body-nutrition-calculator";
import type {
  DietTier,
  MemberGoal,
  PersonalBudgetConfig,
} from "@/lib/budget-planner-data";
import type { LifeEpochId } from "@/lib/ideal-ages-data";
import type { OriginCountryId } from "@/lib/origin-country-standards";

export const BALANCED_DIET_SYNC_KEY = "uchitatvam_balanced_diet_sync_v1";
export const BALANCED_DIET_SYNC_EVENT = "uchitatvam-balanced-diet-synced";

export interface SyncedBalancedDietProfile {
  age: number;
  heightCm: number;
  weightKg: number;
  gender: BiologicalGender;
  originCountry: OriginCountryId;
  unitSystem: UnitSystem;
  activity: ActivityLevelId;
  goal: NutritionGoalId;
  dietPreference: DietPreference;
  epochId: LifeEpochId;
  epochLabel: string;
  bmi: number;
  bmiStatus: string;
  targetKcal: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  fiberG: number;
  waterL: number;
  updatedAt: string;
}

export function readBalancedDietSyncProfile(): SyncedBalancedDietProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BALANCED_DIET_SYNC_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SyncedBalancedDietProfile>;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.targetKcal !== "number" ||
      typeof parsed.proteinG !== "number" ||
      !parsed.gender
    ) {
      return null;
    }
    return parsed as SyncedBalancedDietProfile;
  } catch {
    return null;
  }
}

export function saveBalancedDietSyncProfile(
  profile: SyncedBalancedDietProfile
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      BALANCED_DIET_SYNC_KEY,
      JSON.stringify(profile)
    );
    window.dispatchEvent(
      new CustomEvent(BALANCED_DIET_SYNC_EVENT, { detail: profile })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearBalancedDietSyncProfile(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(BALANCED_DIET_SYNC_KEY);
    window.dispatchEvent(
      new CustomEvent(BALANCED_DIET_SYNC_EVENT, { detail: null })
    );
  } catch {
    // Ignore storage errors
  }
}

export function mapBalancedDietToPersonalConfig(
  profile: SyncedBalancedDietProfile,
  existingPersonal: PersonalBudgetConfig
): {
  personal: PersonalBudgetConfig;
  countryId: OriginCountryId;
} {
  const mappedGoal: MemberGoal =
    profile.goal === "fat_loss"
      ? "fat_cut"
      : profile.goal === "muscle_gain"
        ? "athletic"
        : "balanced";

  const mappedDietTier: DietTier =
    profile.dietPreference === "veg"
      ? profile.proteinG >= 85 || profile.goal === "muscle_gain"
        ? "high_protein_veg"
        : "sattvic_veg"
      : profile.proteinG >= 112 || profile.goal === "muscle_gain"
        ? "nonveg_lean"
        : "eggetarian";

  const mappedMealsPerDay: 2 | 3 | 4 | 6 =
    profile.activity === "athlete" || profile.targetKcal >= 2700
      ? 6
      : profile.activity === "active" || profile.goal === "muscle_gain"
        ? 4
        : 3;

  return {
    countryId: profile.originCountry,
    personal: {
      ...existingPersonal,
      dietTier: mappedDietTier,
      goal: mappedGoal,
      mealsPerDay: mappedMealsPerDay,
    },
  };
}

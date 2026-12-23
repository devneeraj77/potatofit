"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import {
  MEAL_BOX_SLOTS,
  WEARABLE_SOURCES,
  calculateAthleteMacros,
  type ActivityTier,
  type AthleteGoal,
  type CalibratedMacros,
  type MealDishOption,
  type MealSlotConfig,
  type WearableSource,
} from "@/lib/precision-fuel-data";

export interface SyncedMealEntry {
  slot: MealSlotConfig;
  dish: MealDishOption;
  optionIndex: number;
  scaledKcal: number;
  scaledProteinG: number;
  scaledCarbsG: number;
  scaledFatsG: number;
  scaledPriceInr: number;
  scaleFactor: number;
}

export interface FuelTelemetryState {
  goal: AthleteGoal;
  setGoal: (goal: AthleteGoal) => void;
  weightKg: number;
  setWeightKg: (weight: number) => void;
  heightCm: number;
  setHeightCm: (height: number) => void;
  activity: ActivityTier;
  setActivity: (tier: ActivityTier) => void;
  connectedWearables: WearableSource["id"][];
  toggleWearable: (id: WearableSource["id"]) => void;
  extraBurnKcal: number;
  recoveryScore: number;
  calibratedMacros: CalibratedMacros;
  slotIndices: Record<string, number>;
  selectDishForSlot: (slotId: string, optionIndex: number) => void;
  cycleDishForSlot: (slotId: string, optionCount: number) => void;
  autoScaleToTarget: boolean;
  setAutoScaleToTarget: (value: boolean) => void;
  scaleFactor: number;
  activeMeals: SyncedMealEntry[];
  baseBoxTotals: {
    kcal: number;
    proteinG: number;
    carbsG: number;
    fatsG: number;
    priceInr: number;
  };
  boxTotals: {
    kcal: number;
    proteinG: number;
    carbsG: number;
    fatsG: number;
    priceInr: number;
  };
  planLocked: boolean;
  setPlanLocked: (locked: boolean) => void;
  loggedWaterL: number;
  addWaterCup: () => void;
  resetWater: () => void;
}

const FuelTelemetryContext = createContext<FuelTelemetryState | null>(null);

export function FuelTelemetryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [goal, setGoalRaw] = useState<AthleteGoal>("lean_gain");
  const [weightKg, setWeightKgRaw] = useState<number>(74);
  const [heightCm, setHeightCmRaw] = useState<number>(176);
  const [activity, setActivityRaw] = useState<ActivityTier>("high_volume");
  const [connectedWearables, setConnectedWearables] = useState<
    WearableSource["id"][]
  >(["google_fit", "garmin"]);
  const [slotIndices, setSlotIndices] = useState<Record<string, number>>({
    "pre-workout": 0,
    "post-run-lunch": 0,
    "evening-snack": 0,
    "night-dinner": 0,
  });
  const [autoScaleToTarget, setAutoScaleToTarget] = useState<boolean>(true);
  const [planLocked, setPlanLocked] = useState<boolean>(false);
  const [loggedWaterL, setLoggedWaterL] = useState<number>(2.5);

  const setGoal = (next: AthleteGoal) => {
    setPlanLocked(false);
    setGoalRaw(next);
  };

  const setWeightKg = (next: number) => {
    setPlanLocked(false);
    setWeightKgRaw(Math.min(120, Math.max(40, Math.round(next))));
  };

  const setHeightCm = (next: number) => {
    setPlanLocked(false);
    setHeightCmRaw(Math.min(205, Math.max(140, Math.round(next))));
  };

  const setActivity = (next: ActivityTier) => {
    setPlanLocked(false);
    setActivityRaw(next);
  };

  const toggleWearable = (id: WearableSource["id"]) => {
    setPlanLocked(false);
    setConnectedWearables((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectDishForSlot = (slotId: string, optionIndex: number) => {
    setPlanLocked(false);
    setSlotIndices((prev) => ({
      ...prev,
      [slotId]: optionIndex,
    }));
  };

  const cycleDishForSlot = (slotId: string, optionCount: number) => {
    setPlanLocked(false);
    setSlotIndices((prev) => ({
      ...prev,
      [slotId]: ((prev[slotId] ?? 0) + 1) % optionCount,
    }));
  };

  const extraBurnKcal = useMemo(() => {
    return WEARABLE_SOURCES.filter((w) =>
      connectedWearables.includes(w.id)
    ).reduce((sum, w) => sum + w.activeBurnDelta, 0);
  }, [connectedWearables]);

  const recoveryScore = useMemo(() => {
    const active = WEARABLE_SOURCES.filter((w) =>
      connectedWearables.includes(w.id)
    );
    if (active.length === 0) return 82;
    const avg =
      active.reduce((acc, w) => acc + w.recoveryReadout, 0) / active.length;
    return Math.round(avg) - (active.length === 2 ? 2 : 0);
  }, [connectedWearables]);

  const calibratedMacros = useMemo(
    () =>
      calculateAthleteMacros(
        { goal, weightKg, heightCm, activity },
        extraBurnKcal
      ),
    [goal, weightKg, heightCm, activity, extraBurnKcal]
  );

  const baseMeals = useMemo(() => {
    return MEAL_BOX_SLOTS.map((slot) => {
      const idx = slotIndices[slot.id] ?? 0;
      return {
        slot,
        dish: slot.options[idx],
        optionIndex: idx,
      };
    });
  }, [slotIndices]);

  const baseBoxTotals = useMemo(() => {
    return baseMeals.reduce(
      (acc, item) => ({
        kcal: acc.kcal + item.dish.kcal,
        proteinG: acc.proteinG + item.dish.proteinG,
        carbsG: acc.carbsG + item.dish.carbsG,
        fatsG: acc.fatsG + item.dish.fatsG,
        priceInr: acc.priceInr + item.dish.priceInr,
      }),
      { kcal: 0, proteinG: 0, carbsG: 0, fatsG: 0, priceInr: 0 }
    );
  }, [baseMeals]);

  const scaleFactor = useMemo(() => {
    if (!autoScaleToTarget || baseBoxTotals.kcal <= 0) return 1;
    const raw = calibratedMacros.kcal / baseBoxTotals.kcal;
    return Number(Math.min(1.65, Math.max(0.65, raw)).toFixed(3));
  }, [autoScaleToTarget, baseBoxTotals.kcal, calibratedMacros.kcal]);

  const activeMeals: SyncedMealEntry[] = useMemo(() => {
    return baseMeals.map(({ slot, dish, optionIndex }) => ({
      slot,
      dish,
      optionIndex,
      scaleFactor,
      scaledKcal: Math.round((dish.kcal * scaleFactor) / 5) * 5,
      scaledProteinG: Math.round(dish.proteinG * scaleFactor),
      scaledCarbsG: Math.round(dish.carbsG * scaleFactor),
      scaledFatsG: Math.round(dish.fatsG * scaleFactor),
      scaledPriceInr: Math.round(dish.priceInr * (0.45 + 0.55 * scaleFactor)),
    }));
  }, [baseMeals, scaleFactor]);

  const boxTotals = useMemo(() => {
    return activeMeals.reduce(
      (acc, item) => ({
        kcal: acc.kcal + item.scaledKcal,
        proteinG: acc.proteinG + item.scaledProteinG,
        carbsG: acc.carbsG + item.scaledCarbsG,
        fatsG: acc.fatsG + item.scaledFatsG,
        priceInr: acc.priceInr + item.scaledPriceInr,
      }),
      { kcal: 0, proteinG: 0, carbsG: 0, fatsG: 0, priceInr: 0 }
    );
  }, [activeMeals]);

  const addWaterCup = () => {
    setLoggedWaterL((prev) =>
      Number(Math.min(calibratedMacros.hydrationL + 1.0, prev + 0.25).toFixed(2))
    );
  };

  const resetWater = () => {
    setLoggedWaterL(0.5);
  };

  const value: FuelTelemetryState = {
    goal,
    setGoal,
    weightKg,
    setWeightKg,
    heightCm,
    setHeightCm,
    activity,
    setActivity,
    connectedWearables,
    toggleWearable,
    extraBurnKcal,
    recoveryScore,
    calibratedMacros,
    slotIndices,
    selectDishForSlot,
    cycleDishForSlot,
    autoScaleToTarget,
    setAutoScaleToTarget,
    scaleFactor,
    activeMeals,
    baseBoxTotals,
    boxTotals,
    planLocked,
    setPlanLocked,
    loggedWaterL,
    addWaterCup,
    resetWater,
  };

  return (
    <FuelTelemetryContext.Provider value={value}>
      {children}
    </FuelTelemetryContext.Provider>
  );
}

export function useFuelTelemetry() {
  const ctx = useContext(FuelTelemetryContext);
  if (!ctx) {
    throw new Error(
      "useFuelTelemetry must be used inside a FuelTelemetryProvider"
    );
  }
  return ctx;
}

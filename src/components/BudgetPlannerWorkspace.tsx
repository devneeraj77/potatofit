"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  FileDown,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import SubpageHeader, { type SubpageNavItem } from "@/components/SubpageHeader";
import BudgetFitSuggestions from "@/components/BudgetFitSuggestions";
import {
  ORIGIN_COUNTRIES,
  type OriginCountryId,
} from "@/lib/origin-country-standards";
import {
  BATCH_CATEGORY_META,
  BUDGET_ADDONS,
  COUNTRY_CURRENCY_MAP,
  DEFAULT_BATCH_SUBGROUPS,
  DEFAULT_FAMILY_MEMBERS,
  DEFAULT_MEMBER_BODY_BY_STAGE,
  DIET_TIER_META,
  LIFE_STAGE_META,
  MEMBER_GOAL_META,
  SOURCING_MODE_META,
  calculateBatchBudget,
  calculateFamilyBudget,
  calculatePersonalBudget,
  convertInrToLocal,
  convertLocalToInr,
  formatBudgetMoney,
  getBatchTierDiscount,
  getFamilyBulkDiscountPct,
  resolveMemberBodyFixture,
  type BatchCategory,
  type BatchSubgroup,
  type BillingCadence,
  type BudgetPlanBase,
  type DietTier,
  type FamilyMember,
  type MemberGoal,
  type MemberLifeStage,
  type PersonalBudgetConfig,
  type SourcingMode,
  type SyncedPersonalNutritionTarget,
} from "@/lib/budget-planner-data";
import {
  ACTIVITY_OPTIONS,
  type ActivityLevelId,
  type BiologicalGender,
} from "@/lib/body-nutrition-calculator";
import {
  evaluateMemberNutrition,
  summarizeHouseholdNutrition,
} from "@/lib/member-nutrition";
import {
  generateSuggestedBudgetPlans,
  type BudgetSuggestionOption,
} from "@/lib/budget-fit-engine";
import { exportBudgetPlanPdf } from "@/lib/budget-planner-pdf";
import type {
  AiBudgetOptimizationPlan,
  AiOptimizationFocus,
} from "@/lib/budget-ai-types";
import {
  BALANCED_DIET_SYNC_EVENT,
  BALANCED_DIET_SYNC_KEY,
  mapBalancedDietToPersonalConfig,
  readBalancedDietSyncProfile,
  type SyncedBalancedDietProfile,
} from "@/lib/balanced-diet-sync";

const BUDGET_STORAGE_KEY = "uchitatvam_budget_planner_v1";

const BUDGET_PLANNER_NAV: SubpageNavItem[] = [
  { label: "All Bases", href: "/budget-planner" },
  { label: "Personal", href: "/budget-planner/personal" },
  { label: "Family", href: "/budget-planner/family" },
  { label: "Class / Batch", href: "/budget-planner/batch" },
  { label: "Balanced Diet", href: "/balanced-diet" },
];

const STANDALONE_COPY: Record<
  BudgetPlanBase,
  { kicker: string; heading: string; description: string }
> = {
  personal: {
    kicker: "Personal budget · 1 member",
    heading: "Personal nutrition budget",
    description:
      "Set a daily, weekly, or monthly grocery cap and immediately compare whole-food Indian meal configurations that fit inside it.",
  },
  family: {
    kicker: "Household budget · multi-member",
    heading: "Family nutrition budget",
    description:
      "Configure adults, children, teens, and seniors with tailored portions, shared-kitchen bulk savings, and a manual household spending cap.",
  },
  batch: {
    kicker: "Group budget · 5 to 500 members",
    heading: "Class & batch nutrition budget",
    description:
      "Plan hostels, schools, academies, and training squads with cohort splits, volume discounts, and an enforceable per-period budget cap.",
  },
};

const QUICK_CAP_PRESETS_INR: Record<BudgetPlanBase, number[]> = {
  personal: [4500, 6500, 9000, 12500],
  family: [12000, 18000, 24000, 32000],
  batch: [60000, 95000, 140000, 220000],
};

interface PersistedBudgetState {
  planBase: BudgetPlanBase;
  countryId: OriginCountryId;
  cadence: BillingCadence;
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
  monthlyCapsInr: Record<BudgetPlanBase, number>;
  syncBalancedDiet: boolean;
}

const DEFAULT_PERSISTED_STATE: PersistedBudgetState = {
  planBase: "personal",
  countryId: "IN",
  cadence: "monthly",
  personal: {
    dietTier: "high_protein_veg",
    sourcingMode: "hybrid_prep",
    mealsPerDay: 4,
    goal: "athletic",
    addonIds: ["whey_isolate", "nuts_seeds"],
  },
  familySourcing: "home_mandi",
  familyMembers: DEFAULT_FAMILY_MEMBERS,
  familyHouseholdAddons: ["nuts_seeds"],
  batchName: "Morning Athletic Cohort",
  batchCategory: "sports_academy",
  batchMembersCount: 30,
  batchMealsPerDay: 2,
  batchSourcing: "home_mandi",
  batchDefaultDiet: "high_protein_veg",
  batchAddons: ["electrolytes"],
  batchSubgroups: DEFAULT_BATCH_SUBGROUPS,
  monthlyCapsInr: {
    personal: 9000,
    family: 22000,
    batch: 120000,
  },
  syncBalancedDiet: true,
};

function cadenceMultiplier(cadence: BillingCadence): number {
  if (cadence === "daily") return 1 / 30;
  if (cadence === "weekly") return 7 / 30;
  return 1;
}

export default function BudgetPlannerWorkspace({
  fixedBase,
}: {
  fixedBase?: BudgetPlanBase;
}) {
  const [state, setState] = useState<PersistedBudgetState>(DEFAULT_PERSISTED_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [copied, setCopied] = useState(false);
  const [pdfExported, setPdfExported] = useState(false);
  const [expandedMemberId, setExpandedMemberId] = useState<string | null>("fam-self");
  const [manualInputText, setManualInputText] = useState("");
  const [manualInputFocused, setManualInputFocused] = useState(false);

  const [aiFocus, setAiFocus] = useState<AiOptimizationFocus>("hit_set_cap");
  const [aiNote, setAiNote] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiBudgetOptimizationPlan | null>(null);
  const [aiApplied, setAiApplied] = useState(false);

  const [syncedDietProfile, setSyncedDietProfile] =
    useState<SyncedBalancedDietProfile | null>(null);
  const nextIdRef = useRef(1);
  const activeBase: BudgetPlanBase = fixedBase ?? state.planBase;

  // Hydrate persisted state and Balanced Diet sync profile
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(BUDGET_STORAGE_KEY);
        const parsed = raw ? (JSON.parse(raw) as Partial<PersistedBudgetState>) : null;
        const savedDiet = readBalancedDietSyncProfile();
        if (savedDiet) {
          setSyncedDietProfile(savedDiet);
        }

        setState((prev) => {
          const baseState: PersistedBudgetState =
            parsed && typeof parsed === "object"
              ? {
                  ...prev,
                  ...parsed,
                  personal: { ...prev.personal, ...(parsed.personal ?? {}) },
                  familyMembers: Array.isArray(parsed.familyMembers) && parsed.familyMembers.length > 0
                    ? parsed.familyMembers.map((m) => ({
                        ...m,
                        ...resolveMemberBodyFixture(m),
                      }))
                    : prev.familyMembers,
                  monthlyCapsInr: {
                    ...prev.monthlyCapsInr,
                    ...(parsed.monthlyCapsInr ?? {}),
                  },
                  syncBalancedDiet: parsed.syncBalancedDiet ?? prev.syncBalancedDiet,
                }
              : prev;

          if (savedDiet && baseState.syncBalancedDiet) {
            const mapped = mapBalancedDietToPersonalConfig(savedDiet, baseState.personal);
            return {
              ...baseState,
              countryId: mapped.countryId,
              personal: mapped.personal,
            };
          }
          return baseState;
        });
      } catch {
        // Ignore storage errors
      } finally {
        if (active) setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Cross-tab Balanced Diet sync listener
  useEffect(() => {
    const handleSyncUpdate = () => {
      const nextProfile = readBalancedDietSyncProfile();
      setSyncedDietProfile(nextProfile);
      if (nextProfile) {
        setState((prev) => {
          if (!prev.syncBalancedDiet) return prev;
          const mapped = mapBalancedDietToPersonalConfig(nextProfile, prev.personal);
          return {
            ...prev,
            countryId: mapped.countryId,
            personal: mapped.personal,
          };
        });
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === BALANCED_DIET_SYNC_KEY) handleSyncUpdate();
    };
    window.addEventListener(BALANCED_DIET_SYNC_EVENT, handleSyncUpdate);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(BALANCED_DIET_SYNC_EVENT, handleSyncUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const activePersonalSyncTarget: SyncedPersonalNutritionTarget | null = useMemo(() => {
    if (!syncedDietProfile || !state.syncBalancedDiet) return null;
    return {
      targetKcal: syncedDietProfile.targetKcal,
      proteinG: syncedDietProfile.proteinG,
      age: syncedDietProfile.age,
      gender: syncedDietProfile.gender,
      bmi: syncedDietProfile.bmi,
    };
  }, [syncedDietProfile, state.syncBalancedDiet]);

  const personalCalc = useMemo(
    () => calculatePersonalBudget(state.personal, activePersonalSyncTarget),
    [state.personal, activePersonalSyncTarget]
  );

  const familyCalc = useMemo(
    () =>
      calculateFamilyBudget(
        state.familyMembers,
        state.familySourcing,
        state.familyHouseholdAddons,
        state.countryId
      ),
    [state.familyMembers, state.familySourcing, state.familyHouseholdAddons, state.countryId]
  );

  const householdNutrition = useMemo(
    () => summarizeHouseholdNutrition(state.familyMembers, state.countryId),
    [state.familyMembers, state.countryId]
  );

  const batchCalc = useMemo(
    () =>
      calculateBatchBudget({
        batchName: state.batchName,
        category: state.batchCategory,
        membersCount: state.batchMembersCount,
        mealsPerMemberPerDay: state.batchMealsPerDay,
        sourcingMode: state.batchSourcing,
        defaultDietTier: state.batchDefaultDiet,
        addonIds: state.batchAddons,
        subgroups: state.batchSubgroups,
      }),
    [
      state.batchName,
      state.batchCategory,
      state.batchMembersCount,
      state.batchMealsPerDay,
      state.batchSourcing,
      state.batchDefaultDiet,
      state.batchAddons,
      state.batchSubgroups,
    ]
  );

  const activeCalc =
    activeBase === "personal"
      ? personalCalc
      : activeBase === "family"
        ? familyCalc
        : batchCalc;

  const activeMonthlyCapInr = state.monthlyCapsInr[activeBase];
  const monthlyVarianceInr = activeMonthlyCapInr - activeCalc.monthlyNetInr;
  const isWithinCap = monthlyVarianceInr >= 0;
  const capUtilizationPct =
    activeMonthlyCapInr > 0
      ? Math.round((activeCalc.monthlyNetInr / activeMonthlyCapInr) * 100)
      : 100;

  const mult = cadenceMultiplier(state.cadence);
  const periodLabel =
    state.cadence === "daily"
      ? "Daily"
      : state.cadence === "weekly"
        ? "Weekly"
        : "Monthly";
  const periodSuffix =
    state.cadence === "daily" ? "/day" : state.cadence === "weekly" ? "/wk" : "/mo";

  const periodTotalInr =
    state.cadence === "daily"
      ? activeCalc.dailyNetInr
      : state.cadence === "weekly"
        ? activeCalc.weeklyNetInr
        : activeCalc.monthlyNetInr;
  const periodCapInr = activeMonthlyCapInr * mult;
  const periodVarianceInr = monthlyVarianceInr * mult;

  const currencyCfg =
    COUNTRY_CURRENCY_MAP[state.countryId] ?? COUNTRY_CURRENCY_MAP.IN;

  const displayCapLocal = convertInrToLocal(periodCapInr, state.countryId);
  const sliderBoundsInr =
    activeBase === "personal"
      ? { min: 2500, max: 30000, step: 250 }
      : activeBase === "family"
        ? { min: 6000, max: 75000, step: 500 }
        : { min: 20000, max: 450000, step: 2500 };

  const setMonthlyCapInr = (nextInr: number) => {
    const clamped = Math.max(
      sliderBoundsInr.min,
      Math.min(sliderBoundsInr.max, Math.round(nextInr))
    );
    setState((prev) => ({
      ...prev,
      monthlyCapsInr: {
        ...prev.monthlyCapsInr,
        [activeBase]: clamped,
      },
    }));
  };

  const handleManualInputChange = (raw: string) => {
    setManualInputText(raw);
    const cleaned = raw.replace(/[^0-9.]/g, "");
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num <= 0) return;
    const localMonthly = num / mult;
    const inrMonthly = convertLocalToInr(localMonthly, state.countryId);
    setState((prev) => ({
      ...prev,
      monthlyCapsInr: {
        ...prev.monthlyCapsInr,
        [activeBase]: Math.max(300, Math.round(inrMonthly)),
      },
    }));
  };

  const fitReport = useMemo(
    () =>
      generateSuggestedBudgetPlans({
        base: activeBase,
        monthlyCapInr: activeMonthlyCapInr,
        personal: state.personal,
        syncedPersonalTarget: activePersonalSyncTarget,
        familySourcing: state.familySourcing,
        familyMembers: state.familyMembers,
        familyHouseholdAddons: state.familyHouseholdAddons,
        batchName: state.batchName,
        batchCategory: state.batchCategory,
        batchMembersCount: state.batchMembersCount,
        batchMealsPerDay: state.batchMealsPerDay,
        batchSourcing: state.batchSourcing,
        batchDefaultDiet: state.batchDefaultDiet,
        batchAddons: state.batchAddons,
        batchSubgroups: state.batchSubgroups,
      }),
    [activeBase, activeMonthlyCapInr, state, activePersonalSyncTarget]
  );

  const applyConfiguration = (cfg: {
    sourcingMode: SourcingMode;
    dietTier: DietTier;
    mealsPerDay: number;
    addonIds: string[];
  }) => {
    setState((prev) => {
      if (activeBase === "personal") {
        const meals: 2 | 3 | 4 | 6 =
          cfg.mealsPerDay <= 2
            ? 2
            : cfg.mealsPerDay === 3
              ? 3
              : cfg.mealsPerDay <= 5
                ? 4
                : 6;
        return {
          ...prev,
          personal: {
            ...prev.personal,
            sourcingMode: cfg.sourcingMode,
            dietTier: cfg.dietTier,
            mealsPerDay: meals,
            addonIds: cfg.addonIds,
          },
        };
      }
      if (activeBase === "family") {
        const householdAllowed = new Set([
          "nuts_seeds",
          "electrolytes",
          "delivery_logistics",
        ]);
        return {
          ...prev,
          familySourcing: cfg.sourcingMode,
          familyHouseholdAddons: cfg.addonIds.filter((id) =>
            householdAllowed.has(id)
          ),
          familyMembers: prev.familyMembers.map((m) => ({
            ...m,
            dietTier: m.lifeStage === "adult" ? cfg.dietTier : m.dietTier,
            addonIds: m.addonIds.filter((id) => cfg.addonIds.includes(id)),
          })),
        };
      }
      const batchMeals: 1 | 2 | 3 | 4 =
        cfg.mealsPerDay <= 1
          ? 1
          : cfg.mealsPerDay === 2
            ? 2
            : cfg.mealsPerDay === 3
              ? 3
              : 4;
      return {
        ...prev,
        batchSourcing: cfg.sourcingMode,
        batchDefaultDiet: cfg.dietTier,
        batchMealsPerDay: batchMeals,
        batchAddons: cfg.addonIds,
        batchSubgroups: prev.batchSubgroups.map((g, idx) =>
          idx === 0 ? { ...g, dietTier: cfg.dietTier } : g
        ),
      };
    });
  };

  const handleApplySuggestion = (opt: BudgetSuggestionOption) => {
    applyConfiguration({
      sourcingMode: opt.sourcingMode,
      dietTier: opt.dietTier,
      mealsPerDay: opt.mealsPerDay,
      addonIds: opt.addonIds,
    });
  };

  const filteredLineItems = useMemo(() => {
    const q = ledgerSearch.trim().toLowerCase();
    if (!q) return activeCalc.lineItems;
    return activeCalc.lineItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
    );
  }, [activeCalc.lineItems, ledgerSearch]);

  const planMeta = useMemo(() => {
    if (activeBase === "personal") {
      return {
        title: "Personal Nutrition Budget",
        subtitle: `${DIET_TIER_META[state.personal.dietTier].label} · ${state.personal.mealsPerDay} meals/day · ${SOURCING_MODE_META[state.personal.sourcingMode].label}`,
      };
    }
    if (activeBase === "family") {
      return {
        title: `Family Nutrition Budget (${state.familyMembers.length} Members)`,
        subtitle: `${SOURCING_MODE_META[state.familySourcing].label} · ${getFamilyBulkDiscountPct(state.familyMembers.length)}% bulk savings`,
      };
    }
    const tier = getBatchTierDiscount(state.batchMembersCount);
    return {
      title: `${state.batchName || "Batch Nutrition Budget"} (${state.batchMembersCount} Members)`,
      subtitle: `${BATCH_CATEGORY_META[state.batchCategory].label} · ${tier.tierName} · ${state.batchMealsPerDay} meal(s)/day`,
    };
  }, [activeBase, state]);

  const handleDownloadPdf = () => {
    exportBudgetPlanPdf({
      calc: activeCalc,
      countryId: state.countryId,
      cadence: state.cadence,
      monthlyCapInr: activeMonthlyCapInr,
      planTitle: planMeta.title,
      planSubtitle: planMeta.subtitle,
      aiPlan: aiResult,
      familyMembers: activeBase === "family" ? state.familyMembers : undefined,
    });
    setPdfExported(true);
    window.setTimeout(() => setPdfExported(false), 2200);
  };

  const handleCopySummary = async () => {
    const lines = [
      "UCHITATVAM NUTRITION BUDGET",
      planMeta.title,
      planMeta.subtitle,
      `Manual Cap: ${formatBudgetMoney(activeMonthlyCapInr, state.countryId)}/mo`,
      `Current Plan: ${formatBudgetMoney(activeCalc.monthlyNetInr, state.countryId)}/mo`,
      `Nutrition: ${activeCalc.totalDailyProteinG}g protein · ${activeCalc.totalDailyKcal.toLocaleString()} kcal/day`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleReset = () => {
    setState(DEFAULT_PERSISTED_STATE);
    setLedgerSearch("");
    setAiResult(null);
    setAiError(null);
    setAiApplied(false);
  };

  const handleGenerateAiBudget = async () => {
    setAiLoading(true);
    setAiError(null);
    setAiApplied(false);
    try {
      const response = await fetch("/api/budget/ai-optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planBase: activeBase,
          countryId: state.countryId,
          monthlyCapInr: activeMonthlyCapInr,
          focus: aiFocus,
          userNote: aiNote.trim(),
          syncedBalancedDiet:
            activeBase === "personal" ? activePersonalSyncTarget : null,
          personal: state.personal,
          familySourcing: state.familySourcing,
          familyMembers: state.familyMembers,
          familyHouseholdAddons: state.familyHouseholdAddons,
          batchName: state.batchName,
          batchCategory: state.batchCategory,
          batchMembersCount: state.batchMembersCount,
          batchMealsPerDay: state.batchMealsPerDay,
          batchSourcing: state.batchSourcing,
          batchDefaultDiet: state.batchDefaultDiet,
          batchAddons: state.batchAddons,
          batchSubgroups: state.batchSubgroups,
        }),
      });
      const data = (await response.json()) as
        | AiBudgetOptimizationPlan
        | { error?: string };
      if (!response.ok || "error" in data) {
        setAiError(
          ("error" in data && data.error) ||
            `Request failed with status ${response.status}.`
        );
        return;
      }
      setAiResult(data as AiBudgetOptimizationPlan);
    } catch {
      setAiError("Unable to reach the blueprint service. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAiPlan = () => {
    if (!aiResult) return;
    applyConfiguration({
      sourcingMode: aiResult.recommendedSourcingMode,
      dietTier: aiResult.recommendedDietTier,
      mealsPerDay: aiResult.recommendedMealsPerDay,
      addonIds: aiResult.recommendedAddonIds,
    });
    setAiApplied(true);
  };

  const togglePersonalAddon = (addonId: string) => {
    setState((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        addonIds: prev.personal.addonIds.includes(addonId)
          ? prev.personal.addonIds.filter((id) => id !== addonId)
          : [...prev.personal.addonIds, addonId],
      },
    }));
  };

  const addFamilyMember = (stage: MemberLifeStage) => {
    nextIdRef.current += 1;
    const id = `fam-custom-${nextIdRef.current}`;
    const bodyDefaults = DEFAULT_MEMBER_BODY_BY_STAGE[stage];
    setState((prev) => ({
      ...prev,
      familyMembers: [
        ...prev.familyMembers,
        {
          id,
          name: `${LIFE_STAGE_META[stage].label} ${prev.familyMembers.length + 1}`,
          lifeStage: stage,
          dietTier: stage === "adult" ? "high_protein_veg" : "sattvic_veg",
          goal: stage === "kid" || stage === "teen" ? "growth" : "balanced",
          addonIds:
            stage === "kid"
              ? ["kid_growth"]
              : stage === "senior"
                ? ["senior_joint"]
                : [],
          age: bodyDefaults.age,
          gender: bodyDefaults.gender,
          heightCm: bodyDefaults.heightCm,
          weightKg: bodyDefaults.weightKg,
          activity: bodyDefaults.activity,
        },
      ],
    }));
    setExpandedMemberId(id);
  };

  const updateFamilyMember = (id: string, patch: Partial<FamilyMember>) => {
    setState((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.map((m) =>
        m.id === id ? { ...m, ...patch } : m
      ),
    }));
  };

  const toggleMemberAddon = (memberId: string, addonId: string) => {
    setState((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.map((m) => {
        if (m.id !== memberId) return m;
        return {
          ...m,
          addonIds: m.addonIds.includes(addonId)
            ? m.addonIds.filter((id) => id !== addonId)
            : [...m.addonIds, addonId],
        };
      }),
    }));
  };

  const removeFamilyMember = (id: string) => {
    setState((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.filter((m) => m.id !== id),
    }));
  };

  const addBatchSubgroup = () => {
    nextIdRef.current += 1;
    setState((prev) => ({
      ...prev,
      batchSubgroups: [
        ...prev.batchSubgroups,
        {
          id: `grp-custom-${nextIdRef.current}`,
          label: `Subgroup ${prev.batchSubgroups.length + 1}`,
          count: 10,
          dietTier: prev.batchDefaultDiet,
          lifeStage: prev.batchCategory === "school" ? "kid" : "adult",
        },
      ],
    }));
  };

  const activeHero = fixedBase ? STANDALONE_COPY[fixedBase] : null;
  const displayedInputValue = manualInputFocused
    ? manualInputText
    : String(displayCapLocal);

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors">
      <SubpageHeader navItems={BUDGET_PLANNER_NAV} />

      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10">
        {/* Intro & Toolbar Bento */}
        <section className="bento-grid grid-cols-1 lg:grid-cols-12">
          <div className="bento-cell lg:col-span-8 p-5 sm:p-7 space-y-2.5">
            <p className="text-[12px] text-[var(--text-secondary)]">
              {activeHero ? activeHero.kicker : "Budget planner · personal, family & batch"}
            </p>
            <h1 className="font-heading text-3xl sm:text-[40px] font-semibold tracking-[-0.025em] leading-[1.08] text-[var(--text-primary)]">
              {activeHero ? activeHero.heading : "Set your budget, see plans that fit"}
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {activeHero
                ? activeHero.description
                : "Enter a manual daily, weekly, or monthly food budget in any of 14 currencies. Ranked whole-food configurations update instantly below."}
            </p>
          </div>

          <div className="bento-cell lg:col-span-4 p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <label
                htmlFor="budget-country-select"
                className="block text-[12px] text-[var(--text-secondary)]"
              >
                Country &amp; currency
              </label>
              <select
                id="budget-country-select"
                value={state.countryId}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    countryId: e.target.value as OriginCountryId,
                  }))
                }
                className="w-full h-10 px-3 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-none text-[13px] font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-brand)] cursor-pointer"
              >
                {ORIGIN_COUNTRIES.map((c) => {
                  const curr = COUNTRY_CURRENCY_MAP[c.id];
                  return (
                    <option key={c.id} value={c.id}>
                      {c.name} ({curr.currencyCode} {curr.symbol.trim()})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="flex-1 h-9 px-3 border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] rounded-none text-[12px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[var(--accent-positive)]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 h-9 px-3 border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] rounded-none text-[12px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="w-full sm:w-auto flex-1 h-9 px-3 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none text-[12px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {pdfExported ? <Check className="w-3.5 h-3.5" /> : <FileDown className="w-3.5 h-3.5" />}
                <span>{pdfExported ? "Saved PDF" : "Export PDF"}</span>
              </button>
            </div>
          </div>

          {/* Base Selector Strip */}
          <div className="bento-cell lg:col-span-8">
            <div role="tablist" aria-label="Budget base" className="grid grid-cols-3 gap-px bg-[var(--border-hairline)]">
              {(
                [
                  { id: "personal" as const, href: "/budget-planner/personal", label: "Personal", sub: "1 member" },
                  { id: "family" as const, href: "/budget-planner/family", label: "Family", sub: `${state.familyMembers.length} members` },
                  { id: "batch" as const, href: "/budget-planner/batch", label: "Class / Batch", sub: `${state.batchMembersCount} members` },
                ] as const
              ).map((tab) => {
                const active = activeBase === tab.id;
                const cls = `px-4 py-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-brand)] ${
                  active
                    ? "bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)]"
                    : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/50"
                }`;
                const inner = (
                  <>
                    <span className="block text-[13px] font-semibold">{tab.label}</span>
                    <span className="block font-mono text-[11px] opacity-80 mt-0.5 tabular-nums">{tab.sub}</span>
                  </>
                );
                return fixedBase ? (
                  <Link key={tab.id} href={tab.href} className={cls}>
                    {inner}
                  </Link>
                ) : (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setState((prev) => ({ ...prev, planBase: tab.id }))}
                    className={cls}
                  >
                    {inner}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cadence Toggle Strip */}
          <div className="bento-cell lg:col-span-4">
            <div role="radiogroup" aria-label="Budget period" className="grid grid-cols-3 gap-px bg-[var(--border-hairline)] h-full">
              {(["daily", "weekly", "monthly"] as const).map((cad) => {
                const active = state.cadence === cad;
                return (
                  <button
                    key={cad}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setState((prev) => ({ ...prev, cadence: cad }))}
                    className={`px-3 py-4 text-[12px] font-medium capitalize transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-brand)] ${
                      active
                        ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
                        : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {cad}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 01: Front-and-Center Manual Budget Setter + Live KPI Grid */}
        <section aria-labelledby="manual-budget-heading" className="space-y-4">
          <div className="space-y-1">
            <p className="text-[12px] text-[var(--text-secondary)]">
              01 · Manual budget control
            </p>
            <h2
              id="manual-budget-heading"
              className="font-heading text-xl sm:text-2xl font-semibold text-[var(--text-primary)]"
            >
              Set your {periodLabel.toLowerCase()} target cap
            </h2>
          </div>

          <div className="bento-grid grid-cols-1 lg:grid-cols-12">
            {/* Manual Input + Stepper + Slider + Presets */}
            <div className="bento-cell lg:col-span-7 p-5 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center border border-[var(--border-hairline)] bg-[var(--bg-canvas)] w-full sm:w-auto">
                  <button
                    type="button"
                    aria-label="Decrease manual budget"
                    onClick={() => setMonthlyCapInr(activeMonthlyCapInr - sliderBoundsInr.step)}
                    className="w-11 h-12 inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer shrink-0"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="flex items-center px-3 h-12 bg-[var(--bg-surface)] border-x border-[var(--border-hairline)] flex-1 min-w-[160px]">
                    <span className="font-mono text-[15px] text-[var(--text-secondary)] mr-1.5">
                      {currencyCfg.symbol.trim()}
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      aria-label={`Manual ${periodLabel} budget`}
                      value={displayedInputValue}
                      onFocus={() => {
                        setManualInputFocused(true);
                        setManualInputText(String(displayCapLocal));
                      }}
                      onBlur={() => setManualInputFocused(false)}
                      onChange={(e) => handleManualInputChange(e.target.value)}
                      className="w-full bg-transparent font-mono text-2xl font-medium text-[var(--text-primary)] tabular-nums focus:outline-none"
                    />
                    <span className="font-mono text-[12px] text-[var(--text-secondary)] ml-1 shrink-0">
                      {periodSuffix}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Increase manual budget"
                    onClick={() => setMonthlyCapInr(activeMonthlyCapInr + sliderBoundsInr.step)}
                    className="w-11 h-12 inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="font-mono text-[12px] text-[var(--text-secondary)] tabular-nums sm:text-right">
                  <div>
                    Monthly eq.:{" "}
                    <span className="text-[var(--text-primary)] font-medium">
                      {formatBudgetMoney(activeMonthlyCapInr, state.countryId)}
                    </span>
                  </div>
                  <div>
                    Daily eq.: {formatBudgetMoney(activeMonthlyCapInr / 30, state.countryId)}
                  </div>
                </div>
              </div>

              <div>
                <input
                  type="range"
                  aria-label="Manual monthly budget slider"
                  min={sliderBoundsInr.min}
                  max={sliderBoundsInr.max}
                  step={sliderBoundsInr.step}
                  value={Math.max(
                    sliderBoundsInr.min,
                    Math.min(sliderBoundsInr.max, activeMonthlyCapInr)
                  )}
                  onChange={(e) => setMonthlyCapInr(Number(e.target.value))}
                  className="precision-slider"
                />
                <div className="flex justify-between font-mono text-[11px] text-[var(--text-secondary)] tabular-nums -mt-1">
                  <span>{formatBudgetMoney(sliderBoundsInr.min * mult, state.countryId)}</span>
                  <span>{formatBudgetMoney(sliderBoundsInr.max * mult, state.countryId)}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[12px] text-[var(--text-secondary)] mr-1">
                  Quick caps:
                </span>
                {QUICK_CAP_PRESETS_INR[activeBase].map((presetInr) => {
                  const active = Math.abs(activeMonthlyCapInr - presetInr) < 100;
                  return (
                    <button
                      key={presetInr}
                      type="button"
                      onClick={() => setMonthlyCapInr(presetInr)}
                      className={`h-8 px-3 border rounded-none font-mono text-[12px] tabular-nums transition-colors cursor-pointer ${
                        active
                          ? "bg-[var(--accent-brand-subtle)] border-[var(--accent-brand-border)] text-[var(--accent-brand)] font-medium"
                          : "bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {formatBudgetMoney(presetInr * mult, state.countryId)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Columns: Live Utilization Gauge & 4 KPI Values */}
            <dl className="bento-cell lg:col-span-5 grid grid-cols-2 gap-px bg-[var(--border-hairline)]">
              <div className="bg-[var(--bg-surface)] p-5 sm:p-6">
                <dt className="text-[12px] text-[var(--text-secondary)]">
                  Current {periodLabel.toLowerCase()}
                </dt>
                <dd className="font-mono text-xl sm:text-2xl font-medium text-[var(--text-primary)] tabular-nums mt-1.5">
                  {formatBudgetMoney(periodTotalInr, state.countryId)}
                </dd>
                <span className="text-[11px] font-mono text-[var(--text-secondary)] mt-0.5 block tabular-nums">
                  {activeCalc.headcount} member{activeCalc.headcount === 1 ? "" : "s"}
                </span>
              </div>

              <div className="bg-[var(--bg-surface)] p-5 sm:p-6">
                <dt className="text-[12px] text-[var(--text-secondary)]">
                  Cap status
                </dt>
                <dd
                  className={`font-mono text-xl sm:text-2xl font-medium tabular-nums mt-1.5 ${
                    isWithinCap
                      ? "text-[var(--accent-positive)]"
                      : "text-[var(--accent-brand)]"
                  }`}
                >
                  {formatBudgetMoney(Math.abs(periodVarianceInr), state.countryId)}
                </dd>
                <span className="text-[11px] text-[var(--text-secondary)] mt-0.5 block">
                  {isWithinCap ? "Under target cap" : "Above target cap"}
                </span>
              </div>

              <div className="bg-[var(--bg-surface)] p-5 sm:p-6">
                <dt className="text-[12px] text-[var(--text-secondary)]">
                  Daily protein
                </dt>
                <dd className="font-mono text-xl sm:text-2xl font-medium text-[var(--text-primary)] tabular-nums mt-1.5">
                  {activeCalc.totalDailyProteinG.toLocaleString()}g
                </dd>
                <span className="text-[11px] font-mono text-[var(--text-secondary)] mt-0.5 block tabular-nums">
                  {activeCalc.totalDailyKcal.toLocaleString()} kcal/day
                </span>
              </div>

              <div className="bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <dt className="text-[12px] text-[var(--text-secondary)]">
                    Cap utilization
                  </dt>
                  <dd
                    className={`font-mono text-xl sm:text-2xl font-medium tabular-nums mt-1.5 ${
                      isWithinCap
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--accent-brand)]"
                    }`}
                  >
                    {capUtilizationPct}%
                  </dd>
                </div>
                <div className="w-full h-1.5 bg-[var(--bg-subtle)] mt-2 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      isWithinCap ? "bg-[var(--accent-positive)]" : "bg-[var(--accent-brand)]"
                    }`}
                    style={{ width: `${Math.min(100, capUtilizationPct)}%` }}
                  />
                </div>
              </div>
            </dl>
          </div>
        </section>

        {/* SECTION 02: Instant Suggested Best-Suited Plans Inside Manual Cap */}
        <BudgetFitSuggestions
          report={fitReport}
          countryId={state.countryId}
          cadence={state.cadence}
          onApplySuggestion={handleApplySuggestion}
          onMatchFloor={(floorInr) => setMonthlyCapInr(floorInr)}
          aiFocus={aiFocus}
          setAiFocus={setAiFocus}
          aiNote={aiNote}
          setAiNote={setAiNote}
          aiLoading={aiLoading}
          aiError={aiError}
          aiResult={aiResult}
          aiApplied={aiApplied}
          onGenerateAi={handleGenerateAiBudget}
          onApplyAi={handleApplyAiPlan}
        />

        {/* SECTION 03: Fine-Tune Configurator + Category Spend & Ledger */}
        <section aria-labelledby="configure-heading" className="space-y-4">
          <div className="space-y-1">
            <p className="text-[12px] text-[var(--text-secondary)]">
              03 · Detailed configuration &amp; ledger
            </p>
            <h2
              id="configure-heading"
              className="font-heading text-xl sm:text-2xl font-semibold text-[var(--text-primary)]"
            >
              {activeBase === "personal"
                ? "Personal parameters & itemized breakdown"
                : activeBase === "family"
                  ? "Family roster & itemized breakdown"
                  : "Batch cohort settings & itemized breakdown"}
            </h2>
          </div>

          <div className="bento-grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT 5 COLS: Fine-Tune Controls */}
            <div className="bento-cell lg:col-span-5 p-5 sm:p-7 space-y-6">
              {activeBase === "personal" && (
                <div className="space-y-5">
                  {syncedDietProfile && (
                    <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-medium text-[var(--text-primary)]">
                          Balanced Diet sync ({state.syncBalancedDiet ? "On" : "Paused"})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              syncBalancedDiet: !prev.syncBalancedDiet,
                            }))
                          }
                          className="text-[12px] font-medium text-[var(--accent-brand)] hover:underline cursor-pointer"
                        >
                          {state.syncBalancedDiet ? "Pause" : "Resume"}
                        </button>
                      </div>
                      <p className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                        {syncedDietProfile.age} yrs · BMI {syncedDietProfile.bmi} ·{" "}
                        {syncedDietProfile.targetKcal.toLocaleString()} kcal ·{" "}
                        {syncedDietProfile.proteinG}g P
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <span className="block text-[12px] text-[var(--text-secondary)]">
                      Diet style
                    </span>
                    <div className="bento-grid grid-cols-2">
                      {(Object.keys(DIET_TIER_META) as DietTier[]).map((tier) => {
                        const active = state.personal.dietTier === tier;
                        return (
                          <button
                            key={tier}
                            type="button"
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                personal: { ...prev.personal, dietTier: tier },
                              }))
                            }
                            className={`px-3 py-3 text-left transition-colors cursor-pointer ${
                              active
                                ? "bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] font-medium"
                                : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            <span className="block text-[12px]">{DIET_TIER_META[tier].label}</span>
                            <span className="block font-mono text-[11px] opacity-80 tabular-nums mt-0.5">
                              {DIET_TIER_META[tier].baseProteinG}g P base
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-[12px] text-[var(--text-secondary)]">
                      Procurement method
                    </span>
                    <div className="bento-grid grid-cols-1">
                      {(Object.keys(SOURCING_MODE_META) as SourcingMode[]).map((mode) => {
                        const active = state.personal.sourcingMode === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                personal: { ...prev.personal, sourcingMode: mode },
                              }))
                            }
                            className={`px-4 py-3 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              active
                                ? "bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] font-medium"
                                : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            <span className="text-[12px]">{SOURCING_MODE_META[mode].label}</span>
                            <span className="font-mono text-[11px] tabular-nums">
                              {Math.round(SOURCING_MODE_META[mode].costFactor * 100)}%
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-[12px] text-[var(--text-secondary)]">
                      Meals per day
                    </span>
                    <div className="bento-grid grid-cols-4">
                      {([2, 3, 4, 6] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              personal: { ...prev.personal, mealsPerDay: m },
                            }))
                          }
                          className={`h-10 font-mono text-[12px] cursor-pointer ${
                            state.personal.mealsPerDay === m
                              ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-medium"
                              : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-[12px] text-[var(--text-secondary)]">
                      Optional add-ons
                    </span>
                    <div className="bento-grid grid-cols-1">
                      {BUDGET_ADDONS.filter((a) => a.scopes.includes("personal")).map((addon) => {
                        const checked = state.personal.addonIds.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => togglePersonalAddon(addon.id)}
                            className={`px-4 py-3 text-left flex items-center justify-between gap-3 cursor-pointer ${
                              checked
                                ? "bg-[var(--accent-brand-subtle)]"
                                : "bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]/40"
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="block text-[12px] font-medium text-[var(--text-primary)]">
                                {addon.label}
                              </span>
                              <span className="block text-[11px] text-[var(--text-secondary)]">
                                {addon.description}
                              </span>
                            </div>
                            <span className="font-mono text-[11px] text-[var(--text-primary)] tabular-nums shrink-0">
                              {checked ? "Added" : `+${formatBudgetMoney(addon.dailyInrPerPerson * 30 * mult, state.countryId)}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeBase === "family" && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <span className="block text-[12px] text-[var(--text-secondary)]">
                      Kitchen procurement
                    </span>
                    <div className="bento-grid grid-cols-3">
                      {(Object.keys(SOURCING_MODE_META) as SourcingMode[]).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() =>
                            setState((prev) => ({ ...prev, familySourcing: mode }))
                          }
                          className={`px-2 py-2.5 text-[11px] cursor-pointer ${
                            state.familySourcing === mode
                              ? "bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] font-medium"
                              : "bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                          }`}
                        >
                          {mode === "home_mandi" ? "Mandi" : mode === "hybrid_prep" ? "Hybrid" : "Boxed"}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[12px] text-[var(--text-secondary)]">
                        Household members ({state.familyMembers.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(["adult", "teen", "kid", "senior"] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => addFamilyMember(st)}
                            className="h-7 px-2 border border-[var(--border-hairline)] text-[11px] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer capitalize"
                          >
                            + {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bento-grid grid-cols-1">
                      {state.familyMembers.map((member) => {
                        const expanded = expandedMemberId === member.id;
                        const memberEval = evaluateMemberNutrition(member, state.countryId);
                        const healthyBmi = memberEval.body.bmiCategory === "normal";
                        return (
                          <div key={member.id} className="bento-cell">
                            <div className="px-4 py-3 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => setExpandedMemberId(expanded ? null : member.id)}
                                aria-expanded={expanded}
                                className="text-left flex-1 min-w-0 cursor-pointer"
                              >
                                <span className="block text-[13px] font-medium text-[var(--text-primary)] truncate">
                                  {member.name}
                                </span>
                                <span className="block text-[11px] text-[var(--text-secondary)] font-mono tabular-nums mt-0.5">
                                  {memberEval.fixture.age} yrs · {memberEval.fixture.heightCm} cm · {memberEval.fixture.weightKg} kg · BMI {memberEval.body.bmi.toFixed(1)} · {memberEval.body.targetKcal.toLocaleString()} kcal · {memberEval.body.proteinG}g P
                                </span>
                                <span className="block text-[11px] text-[var(--text-secondary)] mt-0.5">
                                  {LIFE_STAGE_META[member.lifeStage].label} · {DIET_TIER_META[member.dietTier].label} · {MEMBER_GOAL_META[member.goal].label}
                                </span>
                              </button>
                              {state.familyMembers.length > 1 && (
                                <button
                                  type="button"
                                  aria-label={`Remove ${member.name}`}
                                  onClick={() => removeFamilyMember(member.id)}
                                  className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-brand)] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            {expanded && (
                              <div className="px-4 pb-4 pt-3 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 space-y-3.5">
                                <div className="space-y-1">
                                  <label className="block text-[11px] text-[var(--text-secondary)]">
                                    Member name
                                  </label>
                                  <input
                                    type="text"
                                    value={member.name}
                                    onChange={(e) =>
                                      updateFamilyMember(member.id, { name: e.target.value })
                                    }
                                    className="w-full h-9 px-3 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[12px] text-[var(--text-primary)]"
                                  />
                                </div>

                                {/* Body Fixture: Age, Sex, Height, Weight, Activity */}
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between text-[11px]">
                                    <span className="text-[var(--text-secondary)] font-medium">
                                      Body fixture (weight, height &amp; age)
                                    </span>
                                    <span
                                      className={`font-mono tabular-nums ${
                                        healthyBmi ? "text-[#345444]" : "text-[var(--accent-brand)]"
                                      }`}
                                    >
                                      BMI {memberEval.body.bmi.toFixed(1)} · {memberEval.body.bmiStatus}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                    <label className="block space-y-1">
                                      <span className="text-[11px] text-[var(--text-secondary)]">Age (yrs)</span>
                                      <input
                                        type="number"
                                        min={1}
                                        max={120}
                                        value={memberEval.fixture.age}
                                        onChange={(e) => {
                                          const rawAge = Number(e.target.value);
                                          if (!Number.isFinite(rawAge)) return;
                                          const nextAge = Math.max(1, Math.min(120, Math.round(rawAge)));
                                          const nextStage: MemberLifeStage =
                                            nextAge <= 12
                                              ? "kid"
                                              : nextAge <= 17
                                                ? "teen"
                                                : nextAge >= 60
                                                  ? "senior"
                                                  : "adult";
                                          updateFamilyMember(member.id, {
                                            age: nextAge,
                                            lifeStage: nextStage,
                                          });
                                        }}
                                        className="w-full h-9 px-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[12px] font-mono tabular-nums text-[var(--text-primary)]"
                                      />
                                    </label>
                                    <label className="block space-y-1">
                                      <span className="text-[11px] text-[var(--text-secondary)]">Sex</span>
                                      <select
                                        value={memberEval.fixture.gender}
                                        onChange={(e) =>
                                          updateFamilyMember(member.id, {
                                            gender: e.target.value as BiologicalGender,
                                          })
                                        }
                                        className="w-full h-9 px-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[12px] text-[var(--text-primary)]"
                                      >
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                      </select>
                                    </label>
                                    <label className="block space-y-1">
                                      <span className="text-[11px] text-[var(--text-secondary)]">Height (cm)</span>
                                      <input
                                        type="number"
                                        min={50}
                                        max={230}
                                        value={memberEval.fixture.heightCm}
                                        onChange={(e) => {
                                          const val = Number(e.target.value);
                                          if (!Number.isFinite(val)) return;
                                          updateFamilyMember(member.id, {
                                            heightCm: Math.max(50, Math.min(230, Math.round(val))),
                                          });
                                        }}
                                        className="w-full h-9 px-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[12px] font-mono tabular-nums text-[var(--text-primary)]"
                                      />
                                    </label>
                                    <label className="block space-y-1">
                                      <span className="text-[11px] text-[var(--text-secondary)]">Weight (kg)</span>
                                      <input
                                        type="number"
                                        min={7}
                                        max={200}
                                        step={0.5}
                                        value={memberEval.fixture.weightKg}
                                        onChange={(e) => {
                                          const val = Number(e.target.value);
                                          if (!Number.isFinite(val)) return;
                                          updateFamilyMember(member.id, {
                                            weightKg: Math.max(7, Math.min(200, Number(val.toFixed(1)))),
                                          });
                                        }}
                                        className="w-full h-9 px-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[12px] font-mono tabular-nums text-[var(--text-primary)]"
                                      />
                                    </label>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    <label className="block space-y-1">
                                      <span className="text-[11px] text-[var(--text-secondary)]">Activity</span>
                                      <select
                                        value={memberEval.fixture.activity}
                                        onChange={(e) =>
                                          updateFamilyMember(member.id, {
                                            activity: e.target.value as ActivityLevelId,
                                          })
                                        }
                                        className="w-full h-9 px-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[12px] text-[var(--text-primary)]"
                                      >
                                        {ACTIVITY_OPTIONS.map((opt) => (
                                          <option key={opt.id} value={opt.id}>
                                            {opt.label}
                                          </option>
                                        ))}
                                      </select>
                                    </label>
                                    <label className="block space-y-1">
                                      <span className="text-[11px] text-[var(--text-secondary)]">Diet preference</span>
                                      <select
                                        value={member.dietTier}
                                        onChange={(e) =>
                                          updateFamilyMember(member.id, {
                                            dietTier: e.target.value as DietTier,
                                          })
                                        }
                                        className="w-full h-9 px-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[12px] text-[var(--text-primary)]"
                                      >
                                        {(Object.keys(DIET_TIER_META) as DietTier[]).map((t) => (
                                          <option key={t} value={t}>
                                            {DIET_TIER_META[t].label}
                                          </option>
                                        ))}
                                      </select>
                                    </label>
                                    <label className="block space-y-1">
                                      <span className="text-[11px] text-[var(--text-secondary)]">Goal</span>
                                      <select
                                        value={member.goal}
                                        onChange={(e) =>
                                          updateFamilyMember(member.id, {
                                            goal: e.target.value as MemberGoal,
                                          })
                                        }
                                        className="w-full h-9 px-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[12px] text-[var(--text-primary)]"
                                      >
                                        {(Object.keys(MEMBER_GOAL_META) as MemberGoal[]).map((g) => (
                                          <option key={g} value={g}>
                                            {MEMBER_GOAL_META[g].label}
                                          </option>
                                        ))}
                                      </select>
                                    </label>
                                  </div>
                                </div>

                                {/* Calculated Daily Body Needs Readout */}
                                <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                                  <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-hairline)]">
                                    <div className="p-2.5">
                                      <span className="block text-[11px] text-[var(--text-secondary)]">Energy</span>
                                      <span className="block font-mono text-[12px] font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                                        {memberEval.body.targetKcal.toLocaleString()} kcal
                                      </span>
                                    </div>
                                    <div className="p-2.5">
                                      <span className="block text-[11px] text-[var(--text-secondary)]">Protein</span>
                                      <span className="block font-mono text-[12px] font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                                        {memberEval.body.proteinG}g / day
                                      </span>
                                    </div>
                                    <div className="p-2.5">
                                      <span className="block text-[11px] text-[var(--text-secondary)]">Carbs / Fats</span>
                                      <span className="block font-mono text-[12px] font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
                                        {memberEval.body.carbsG}g / {memberEval.body.fatsG}g
                                      </span>
                                    </div>
                                    <div className="p-2.5">
                                      <span className="block text-[11px] text-[var(--text-secondary)]">Water</span>
                                      <span className="block font-mono text-[12px] font-medium text-[#345444] tabular-nums mt-0.5">
                                        {memberEval.body.waterL} L / day
                                      </span>
                                    </div>
                                  </div>
                                  <div className="px-3 py-2 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/45 text-[11px] text-[var(--text-secondary)] leading-relaxed">
                                    {memberEval.bodyNote}
                                  </div>
                                </div>

                                {/* Priority Nutrients & Nutrient-Rich Foods */}
                                <div className="space-y-2">
                                  <span className="block text-[11px] font-medium text-[var(--text-primary)]">
                                    Body nutrient needs &amp; best nutrient-rich foods
                                  </span>
                                  <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
                                    {memberEval.priorityNutrients.slice(0, 5).map((nut) => (
                                      <div
                                        key={nut.id}
                                        className="px-3 py-2 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 text-[11px]"
                                      >
                                        <div className="flex sm:block items-center justify-between gap-2">
                                          <span className="font-medium text-[var(--text-primary)]">
                                            {nut.name}
                                          </span>
                                          <span className="block font-mono text-[var(--accent-brand)] tabular-nums">
                                            {nut.dailyTarget}
                                          </span>
                                        </div>
                                        <span className="text-[var(--text-secondary)] leading-snug">
                                          {nut.foodSources}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                    {memberEval.nutrientRichFoods.map((item) => (
                                      <div
                                        key={item.food}
                                        className="px-2.5 py-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                                      >
                                        <span className="block text-[11px] font-medium text-[var(--text-primary)]">
                                          {item.food}
                                        </span>
                                        <span className="block text-[11px] text-[var(--text-secondary)]">
                                          {item.focusTag}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <div className="space-y-1.5">
                                  <span className="block text-[11px] text-[var(--text-secondary)]">
                                    Optional add-ons
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {BUDGET_ADDONS.filter((a) => a.scopes.includes("family")).map((a) => {
                                      const has = member.addonIds.includes(a.id);
                                      return (
                                        <button
                                          key={a.id}
                                          type="button"
                                          onClick={() => toggleMemberAddon(member.id, a.id)}
                                          className={`px-2 py-1 border text-[11px] cursor-pointer ${
                                            has
                                              ? "bg-[var(--accent-brand-subtle)] border-[var(--accent-brand-border)] text-[var(--accent-brand)]"
                                              : "bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)]"
                                          }`}
                                        >
                                          {a.label.split(" ")[0]}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeBase === "batch" && (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <label htmlFor="batch-name" className="block text-[12px] text-[var(--text-secondary)]">
                      Cohort name
                    </label>
                    <input
                      id="batch-name"
                      type="text"
                      value={state.batchName}
                      onChange={(e) =>
                        setState((prev) => ({ ...prev, batchName: e.target.value }))
                      }
                      className="w-full h-10 px-3 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[13px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[var(--text-secondary)]">Total members</span>
                      <span className="font-mono text-[var(--text-primary)] font-medium tabular-nums">
                        {state.batchMembersCount} ({batchCalc.bulkDiscountPct}% off)
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={300}
                      step={5}
                      value={state.batchMembersCount}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          batchMembersCount: Number(e.target.value),
                        }))
                      }
                      className="precision-slider"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <span className="block text-[12px] text-[var(--text-secondary)]">Category</span>
                      <select
                        value={state.batchCategory}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            batchCategory: e.target.value as BatchCategory,
                          }))
                        }
                        className="w-full h-10 px-2.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[12px]"
                      >
                        {(Object.keys(BATCH_CATEGORY_META) as BatchCategory[]).map((cat) => (
                          <option key={cat} value={cat}>
                            {BATCH_CATEGORY_META[cat].label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <span className="block text-[12px] text-[var(--text-secondary)]">Meals / day</span>
                      <div className="bento-grid grid-cols-4">
                        {([1, 2, 3, 4] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() =>
                              setState((prev) => ({ ...prev, batchMealsPerDay: m }))
                            }
                            className={`h-10 font-mono text-[12px] cursor-pointer ${
                              state.batchMealsPerDay === m
                                ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)]"
                                : "bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[var(--text-secondary)]">Subgroup splits</span>
                      <button
                        type="button"
                        onClick={addBatchSubgroup}
                        className="text-[var(--accent-brand)] hover:underline cursor-pointer"
                      >
                        + Add split
                      </button>
                    </div>
                    <div className="bento-grid grid-cols-1">
                      {state.batchSubgroups.map((grp) => (
                        <div key={grp.id} className="bento-cell px-4 py-3 flex items-center justify-between gap-2 text-[12px]">
                          <span className="text-[var(--text-primary)] truncate">{grp.label}</span>
                          <span className="font-mono text-[var(--text-secondary)] tabular-nums shrink-0">
                            {grp.count} · {DIET_TIER_META[grp.dietTier].label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT 7 COLS: Category Allocation & Searchable Ledger */}
            <div className="bento-cell lg:col-span-7 flex flex-col">
              {/* Allocation bars */}
              <div className="p-5 sm:p-7 border-b border-[var(--border-hairline)] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                    Category allocation
                  </h3>
                  <span className="font-mono text-[12px] text-[var(--text-secondary)] tabular-nums">
                    {formatBudgetMoney(periodTotalInr, state.countryId)}
                    {periodSuffix}
                  </span>
                </div>

                <div className="space-y-3">
                  {activeCalc.categories.map((cat) => (
                    <div key={cat.id} className="space-y-1">
                      <div className="flex items-center justify-between text-[12px] gap-2">
                        <span className="text-[var(--text-primary)]">{cat.label}</span>
                        <span className="font-mono text-[var(--text-secondary)] tabular-nums">
                          {formatBudgetMoney(cat.monthlyInr * mult, state.countryId)} ({Math.round(cat.sharePct)}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[var(--bg-subtle)] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-200 ${
                            cat.id === "protein" ? "bg-[var(--accent-brand)]" : "bg-[var(--text-primary)]/75"
                          }`}
                          style={{ width: `${Math.min(100, Math.max(2, cat.sharePct))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Searchable Itemized Ledger */}
              <div className="p-5 sm:p-7 space-y-4 flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                    Itemized ledger
                  </h3>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={ledgerSearch}
                      onChange={(e) => setLedgerSearch(e.target.value)}
                      placeholder="Filter line items..."
                      aria-label="Filter itemized ledger"
                      className="w-full h-9 pl-9 pr-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-none text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                    />
                  </div>
                </div>

                {filteredLineItems.length === 0 ? (
                  <p className="py-6 text-[13px] text-[var(--text-secondary)]">
                    No ledger items match &ldquo;{ledgerSearch}&rdquo;.
                  </p>
                ) : (
                  <div className="overflow-x-auto border border-[var(--border-hairline)]">
                    <table className="w-full min-w-[460px] text-left border-collapse text-[13px]">
                      <thead>
                        <tr className="bg-[var(--bg-canvas)] border-b border-[var(--border-hairline)] text-[11px] font-medium text-[var(--text-secondary)]">
                          <th className="py-2.5 px-4 font-medium">Item</th>
                          <th className="py-2.5 px-4 font-medium text-right">Protein</th>
                          <th className="py-2.5 px-4 font-medium text-right">{periodLabel}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-hairline)]">
                        {filteredLineItems.map((item) => (
                          <tr key={item.id} className="hover:bg-[var(--bg-canvas)]/50">
                            <td className="py-3 px-4">
                              <span className="block font-medium text-[var(--text-primary)]">
                                {item.title}
                              </span>
                              <span className="block text-[11px] text-[var(--text-secondary)]">
                                {item.subtitle}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-[12px] text-[var(--text-secondary)] tabular-nums">
                              {item.dailyProteinG}g
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-[12px] font-medium text-[var(--text-primary)] tabular-nums">
                              {formatBudgetMoney(item.monthlyInr * mult, state.countryId)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {activeBase === "family" && (
                <div className="p-5 sm:p-7 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/40 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                        Household body needs &amp; shared nutrient-rich foods
                      </h3>
                      <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                        Calculated from each member&rsquo;s age, sex, height, weight, and activity level.
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                      Avg BMI {householdNutrition.avgBmi.toFixed(1)} · {householdNutrition.totalDailyWaterL} L water/day
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-hairline)]">
                    <div className="p-3">
                      <span className="block text-[11px] text-[var(--text-secondary)]">Combined energy</span>
                      <span className="block font-mono text-[14px] font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                        {householdNutrition.totalDailyKcal.toLocaleString()} kcal
                      </span>
                    </div>
                    <div className="p-3">
                      <span className="block text-[11px] text-[var(--text-secondary)]">Combined protein</span>
                      <span className="block font-mono text-[14px] font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                        {householdNutrition.totalDailyProteinG.toLocaleString()}g / day
                      </span>
                    </div>
                    <div className="p-3">
                      <span className="block text-[11px] text-[var(--text-secondary)]">Combined fiber</span>
                      <span className="block font-mono text-[14px] font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                        {householdNutrition.totalDailyFiberG.toLocaleString()}g / day
                      </span>
                    </div>
                    <div className="p-3">
                      <span className="block text-[11px] text-[var(--text-secondary)]">Daily hydration</span>
                      <span className="block font-mono text-[14px] font-semibold text-[#345444] tabular-nums mt-0.5">
                        {householdNutrition.totalDailyWaterL} L
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {householdNutrition.sharedPriorityFoods.map((item) => (
                      <div
                        key={item.food}
                        className="p-3 border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <span className="block text-[12px] font-medium text-[var(--text-primary)]">
                            {item.food}
                          </span>
                          <span className="block text-[11px] text-[var(--text-secondary)] mt-0.5">
                            {item.focusTag}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-[var(--accent-brand)] tabular-nums">
                          {item.forMembersCount}/{state.familyMembers.length}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 04: Cross-Base Comparison Table */}
        <section aria-labelledby="cross-base-heading" className="space-y-4">
          <div className="space-y-1">
            <p className="text-[12px] text-[var(--text-secondary)]">
              04 · Scale comparison
            </p>
            <h2
              id="cross-base-heading"
              className="font-heading text-xl sm:text-2xl font-semibold text-[var(--text-primary)]"
            >
              Personal, family &amp; batch side-by-side
            </h2>
          </div>

          <div className="bento-grid grid-cols-1 overflow-hidden">
            <div className="bento-cell overflow-x-auto">
              <table className="w-full min-w-[600px] text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[var(--bg-canvas)] border-b border-[var(--border-hairline)] text-[12px] text-[var(--text-secondary)]">
                    <th className="py-3.5 px-5 sm:px-7 font-medium">Base</th>
                    <th className="py-3.5 px-5 font-medium text-right">Members</th>
                    <th className="py-3.5 px-5 font-medium text-right">Manual Cap</th>
                    <th className="py-3.5 px-5 font-medium text-right">{periodLabel} Plan</th>
                    <th className="py-3.5 px-5 sm:px-7 font-medium text-right">Protein / day</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] font-mono tabular-nums">
                  {(
                    [
                      { id: "personal" as const, label: "Personal", calc: personalCalc },
                      { id: "family" as const, label: "Family", calc: familyCalc },
                      { id: "batch" as const, label: "Class / Batch", calc: batchCalc },
                    ] as const
                  ).map((row) => {
                    const active = activeBase === row.id;
                    return (
                      <tr
                        key={row.id}
                        className={active ? "bg-[var(--accent-brand-subtle)]/45" : "hover:bg-[var(--bg-canvas)]/50"}
                      >
                        <td className="py-3.5 px-5 sm:px-7 font-sans font-medium text-[var(--text-primary)]">
                          {row.label}
                          {active && (
                            <span className="ml-2 text-[11px] text-[var(--accent-brand)] font-normal">
                              Active
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-right text-[var(--text-secondary)]">
                          {row.calc.headcount}
                        </td>
                        <td className="py-3.5 px-5 text-right text-[var(--text-secondary)]">
                          {formatBudgetMoney(state.monthlyCapsInr[row.id] * mult, state.countryId)}
                        </td>
                        <td className="py-3.5 px-5 text-right font-medium text-[var(--text-primary)]">
                          {formatBudgetMoney(row.calc.monthlyNetInr * mult, state.countryId)}
                        </td>
                        <td className="py-3.5 px-5 sm:px-7 text-right text-[var(--text-secondary)]">
                          {row.calc.totalDailyProteinG.toLocaleString()}g
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

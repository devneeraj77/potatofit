"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FileDown,
  Globe,
  GraduationCap,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  User,
  Users,
} from "lucide-react";
import SubpageHeader, { type SubpageNavItem } from "@/components/SubpageHeader";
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
import { exportBudgetPlanPdf } from "@/lib/budget-planner-pdf";
import {
  AI_FOCUS_META,
  type AiBudgetOptimizationPlan,
  type AiOptimizationFocus,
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
  {
    kicker: string;
    headingPrefix: string;
    headingAccent: string;
    description: string;
    metaLine: string;
  }
> = {
  personal: {
    kicker: "Dedicated Personal Page · 1 Member Protocol",
    headingPrefix: "Personal Nutrition Budget ",
    headingAccent: "Planner",
    description:
      "Calculate your individual daily, weekly, and monthly food budget based on your diet style, meals per day, local procurement method, and optional supplements or morning box delivery.",
    metaLine: "Single Athlete / Individual · Add-On Toggles · 14 Currencies",
  },
  family: {
    kicker: "Dedicated Family Page · Dynamic Member Roster & Add-Ons",
    headingPrefix: "Family & Member Add-Ons ",
    headingAccent: "Budget",
    description:
      "Add every adult, child, teen, or senior in your household with tailored diet styles, life-stage portion multipliers, individual add-ons, and automatic shared-kitchen bulk savings.",
    metaLine: "Custom Family Members · Per-Member Add-Ons · Household Savings",
  },
  batch: {
    kicker: "Dedicated Batch Page · Member Count & Volume Discounts",
    headingPrefix: "Class & Batch Nutrition ",
    headingAccent: "Budget",
    description:
      "Plan food and meal-box budgets for schools, sports hostels, fitness bootcamps, and corporate teams—scaled dynamically by total member count, subgroup diet splits, and batch-wide add-ons.",
    metaLine: "5 to 500 Members · Cohort Splits · Up to 22% Volume Savings",
  },
};

const CATEGORY_COLORS: Record<string, string> = {
  protein: "bg-emerald-600 dark:bg-[#10B981]",
  produce: "bg-lime-500 dark:bg-[#f7fe72]",
  grains: "bg-amber-500 dark:bg-amber-400",
  fats: "bg-sky-600 dark:bg-sky-400",
  addons: "bg-slate-500 dark:bg-slate-400",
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
  planBase: "family",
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
  batchName: "Morning Athletic & Youth Cohort",
  batchCategory: "sports_academy",
  batchMembersCount: 30,
  batchMealsPerDay: 2,
  batchSourcing: "home_mandi",
  batchDefaultDiet: "high_protein_veg",
  batchAddons: ["electrolytes"],
  batchSubgroups: DEFAULT_BATCH_SUBGROUPS,
  monthlyCapsInr: {
    personal: 9500,
    family: 22000,
    batch: 120000,
  },
  syncBalancedDiet: true,
};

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

  // Hydrate persisted state and Balanced Diet sync profile cleanly via microtask
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(BUDGET_STORAGE_KEY);
        const parsed = raw
          ? (JSON.parse(raw) as Partial<PersistedBudgetState>)
          : null;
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
                  monthlyCapsInr: {
                    ...prev.monthlyCapsInr,
                    ...(parsed.monthlyCapsInr ?? {}),
                  },
                  syncBalancedDiet:
                    parsed.syncBalancedDiet ?? prev.syncBalancedDiet,
                }
              : prev;

          if (savedDiet && baseState.syncBalancedDiet) {
            const mapped = mapBalancedDietToPersonalConfig(
              savedDiet,
              baseState.personal
            );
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
        if (active) {
          setHydrated(true);
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Listen for Balanced Diet profile updates across tabs or navigation
  useEffect(() => {
    const handleSyncUpdate = () => {
      const nextProfile = readBalancedDietSyncProfile();
      setSyncedDietProfile(nextProfile);
      if (nextProfile) {
        setState((prev) => {
          if (!prev.syncBalancedDiet) return prev;
          const mapped = mapBalancedDietToPersonalConfig(
            nextProfile,
            prev.personal
          );
          return {
            ...prev,
            countryId: mapped.countryId,
            personal: mapped.personal,
          };
        });
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === BALANCED_DIET_SYNC_KEY) {
        handleSyncUpdate();
      }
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

  // Calculate all 3 bases simultaneously so both active view and cross-base comparison stay live
  const personalCalc = useMemo(
    () => calculatePersonalBudget(state.personal, activePersonalSyncTarget),
    [state.personal, activePersonalSyncTarget]
  );

  const familyCalc = useMemo(
    () =>
      calculateFamilyBudget(
        state.familyMembers,
        state.familySourcing,
        state.familyHouseholdAddons
      ),
    [state.familyMembers, state.familySourcing, state.familyHouseholdAddons]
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
      ? Math.min(140, Math.round((activeCalc.monthlyNetInr / activeMonthlyCapInr) * 100))
      : 100;

  const periodTotalInr =
    state.cadence === "daily"
      ? activeCalc.dailyNetInr
      : state.cadence === "weekly"
        ? activeCalc.weeklyNetInr
        : activeCalc.monthlyNetInr;

  const periodPerMemberInr =
    activeCalc.headcount > 0 ? periodTotalInr / activeCalc.headcount : 0;

  const periodLabel =
    state.cadence === "daily"
      ? "Daily"
      : state.cadence === "weekly"
        ? "Weekly"
        : "Monthly (30d)";

  const filteredLineItems = useMemo(() => {
    const q = ledgerSearch.trim().toLowerCase();
    if (!q) return activeCalc.lineItems;
    return activeCalc.lineItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
    );
  }, [activeCalc.lineItems, ledgerSearch]);

  const currencyCfg =
    COUNTRY_CURRENCY_MAP[state.countryId] ?? COUNTRY_CURRENCY_MAP.IN;

  const planMeta = useMemo(() => {
    if (activeBase === "personal") {
      return {
        title: "Personal Nutrition & Meal Budget",
        subtitle: `${DIET_TIER_META[state.personal.dietTier].label} · ${state.personal.mealsPerDay} meals/day · ${SOURCING_MODE_META[state.personal.sourcingMode].label}`,
      };
    }
    if (activeBase === "family") {
      return {
        title: `Family Kitchen & Member Add-Ons (${state.familyMembers.length} Members)`,
        subtitle: `${SOURCING_MODE_META[state.familySourcing].label} · ${getFamilyBulkDiscountPct(state.familyMembers.length)}% shared kitchen bulk savings`,
      };
    }
    const tier = getBatchTierDiscount(state.batchMembersCount);
    return {
      title: `${state.batchName || "Class / Batch Nutrition Budget"} (${state.batchMembersCount} Members)`,
      subtitle: `${BATCH_CATEGORY_META[state.batchCategory].label} · ${tier.tierName} · ${state.batchMealsPerDay} meal(s)/day`,
    };
  }, [activeBase, state]);

  // Handlers
  const togglePersonalAddon = (addonId: string) => {
    setState((prev) => {
      const exists = prev.personal.addonIds.includes(addonId);
      return {
        ...prev,
        personal: {
          ...prev.personal,
          addonIds: exists
            ? prev.personal.addonIds.filter((id) => id !== addonId)
            : [...prev.personal.addonIds, addonId],
        },
      };
    });
  };

  const addFamilyMember = (presetStage: MemberLifeStage) => {
    const stageMeta = LIFE_STAGE_META[presetStage];
    nextIdRef.current += 1;
    const newId = `fam-custom-${nextIdRef.current}`;
    const defaultGoal: MemberGoal =
      presetStage === "kid" || presetStage === "teen" ? "growth" : "balanced";
    const defaultAddons =
      presetStage === "kid"
        ? ["kid_growth"]
        : presetStage === "senior"
          ? ["senior_joint"]
          : [];
    const newMember: FamilyMember = {
      id: newId,
      name: `${stageMeta.label} ${state.familyMembers.length + 1}`,
      lifeStage: presetStage,
      dietTier: presetStage === "adult" ? "high_protein_veg" : "sattvic_veg",
      goal: defaultGoal,
      addonIds: defaultAddons,
    };
    setState((prev) => ({
      ...prev,
      familyMembers: [...prev.familyMembers, newMember],
    }));
    setExpandedMemberId(newId);
  };

  const updateFamilyMember = (
    memberId: string,
    patch: Partial<FamilyMember>
  ) => {
    setState((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.map((m) =>
        m.id === memberId ? { ...m, ...patch } : m
      ),
    }));
  };

  const toggleMemberAddon = (memberId: string, addonId: string) => {
    setState((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.map((m) => {
        if (m.id !== memberId) return m;
        const has = m.addonIds.includes(addonId);
        return {
          ...m,
          addonIds: has
            ? m.addonIds.filter((id) => id !== addonId)
            : [...m.addonIds, addonId],
        };
      }),
    }));
  };

  const removeFamilyMember = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.filter((m) => m.id !== memberId),
    }));
  };

  const toggleHouseholdAddon = (addonId: string) => {
    setState((prev) => ({
      ...prev,
      familyHouseholdAddons: prev.familyHouseholdAddons.includes(addonId)
        ? prev.familyHouseholdAddons.filter((id) => id !== addonId)
        : [...prev.familyHouseholdAddons, addonId],
    }));
  };

  const toggleBatchAddon = (addonId: string) => {
    setState((prev) => ({
      ...prev,
      batchAddons: prev.batchAddons.includes(addonId)
        ? prev.batchAddons.filter((id) => id !== addonId)
        : [...prev.batchAddons, addonId],
    }));
  };

  const addBatchSubgroup = () => {
    nextIdRef.current += 1;
    const newId = `grp-custom-${nextIdRef.current}`;
    setState((prev) => ({
      ...prev,
      batchSubgroups: [
        ...prev.batchSubgroups,
        {
          id: newId,
          label: `Subgroup ${prev.batchSubgroups.length + 1}`,
          count: 10,
          dietTier: prev.batchDefaultDiet,
          lifeStage: prev.batchCategory === "school" ? "kid" : "adult",
        },
      ],
    }));
  };

  const updateBatchSubgroup = (
    groupId: string,
    patch: Partial<BatchSubgroup>
  ) => {
    setState((prev) => ({
      ...prev,
      batchSubgroups: prev.batchSubgroups.map((g) =>
        g.id === groupId ? { ...g, ...patch } : g
      ),
    }));
  };

  const removeBatchSubgroup = (groupId: string) => {
    setState((prev) => ({
      ...prev,
      batchSubgroups: prev.batchSubgroups.filter((g) => g.id !== groupId),
    }));
  };

  const handleOptimizeSourcing = () => {
    setState((prev) => {
      if (activeBase === "personal") {
        const nextMode: SourcingMode =
          prev.personal.sourcingMode === "boxed_delivery"
            ? "hybrid_prep"
            : "home_mandi";
        return {
          ...prev,
          personal: { ...prev.personal, sourcingMode: nextMode },
        };
      }
      if (activeBase === "family") {
        const nextMode: SourcingMode =
          prev.familySourcing === "boxed_delivery" ? "hybrid_prep" : "home_mandi";
        return { ...prev, familySourcing: nextMode };
      }
      const nextMode: SourcingMode =
        prev.batchSourcing === "boxed_delivery" ? "hybrid_prep" : "home_mandi";
      return { ...prev, batchSourcing: nextMode };
    });
  };

  const activeSourcingMode: SourcingMode =
    activeBase === "personal"
      ? state.personal.sourcingMode
      : activeBase === "family"
        ? state.familySourcing
        : state.batchSourcing;

  const handleDownloadPdf = () => {
    exportBudgetPlanPdf({
      calc: activeCalc,
      countryId: state.countryId,
      cadence: state.cadence,
      monthlyCapInr: activeMonthlyCapInr,
      planTitle: planMeta.title,
      planSubtitle: planMeta.subtitle,
    });
    setPdfExported(true);
    setTimeout(() => setPdfExported(false), 2400);
  };

  const handleCopySummary = async () => {
    const lines = [
      `UCHITATVAM NUTRITION BUDGET PLANNER`,
      planMeta.title,
      planMeta.subtitle,
      `Country / Currency: ${currencyCfg.countryName} (${currencyCfg.currencyCode})`,
      ``,
      `Daily Total: ${formatBudgetMoney(activeCalc.dailyNetInr, state.countryId)}`,
      `Weekly Total: ${formatBudgetMoney(activeCalc.weeklyNetInr, state.countryId)}`,
      `Monthly Total (30d): ${formatBudgetMoney(activeCalc.monthlyNetInr, state.countryId)}`,
      `Per Member / Month: ${formatBudgetMoney(activeCalc.perMemberMonthlyInr, state.countryId)}`,
      `Total Nutrition: ${activeCalc.totalDailyProteinG.toLocaleString()}g protein / ${activeCalc.totalDailyKcal.toLocaleString()} kcal daily`,
      ``,
      `LINE ITEMS:`,
      ...activeCalc.lineItems.map(
        (l) =>
          `- ${l.title}: ${formatBudgetMoney(l.monthlyInr, state.countryId)}/mo (${l.membersRepresented} member)`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleReset = () => {
    setState(DEFAULT_PERSISTED_STATE);
    setExpandedMemberId("fam-self");
    setLedgerSearch("");
    setAiResult(null);
    setAiError(null);
    setAiApplied(false);
  };

  const handleGenerateAiBudget = async (scrollIntoView = false) => {
    setAiLoading(true);
    setAiError(null);
    setAiApplied(false);
    if (scrollIntoView) {
      document
        .getElementById("ai-budget-optimizer")
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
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
        const msg =
          ("error" in data && data.error) ||
          `Request failed with status ${response.status}.`;
        setAiError(msg);
        return;
      }
      setAiResult(data as AiBudgetOptimizationPlan);
    } catch {
      setAiError(
        "Unable to reach the AI budget service right now. Please check your connection and try again."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAiPlan = () => {
    if (!aiResult) return;
    setState((prev) => {
      if (activeBase === "personal") {
        const meals =
          aiResult.recommendedMealsPerDay <= 2
            ? 2
            : aiResult.recommendedMealsPerDay === 3
              ? 3
              : aiResult.recommendedMealsPerDay <= 5
                ? 4
                : 6;
        return {
          ...prev,
          personal: {
            ...prev.personal,
            sourcingMode: aiResult.recommendedSourcingMode,
            dietTier: aiResult.recommendedDietTier,
            mealsPerDay: meals,
            addonIds: aiResult.recommendedAddonIds,
          },
        };
      }
      if (activeBase === "family") {
        const householdAllowed = new Set([
          "nuts_seeds",
          "electrolytes",
          "delivery_logistics",
        ]);
        const nextHouseholdAddons = aiResult.recommendedAddonIds.filter((id) =>
          householdAllowed.has(id)
        );
        const nextMembers = prev.familyMembers.map((m) => ({
          ...m,
          dietTier:
            m.lifeStage === "adult" ? aiResult.recommendedDietTier : m.dietTier,
          addonIds: m.addonIds.filter((id) =>
            aiResult.recommendedAddonIds.includes(id)
          ),
        }));
        return {
          ...prev,
          familySourcing: aiResult.recommendedSourcingMode,
          familyHouseholdAddons: nextHouseholdAddons,
          familyMembers: nextMembers,
        };
      }
      const batchMeals =
        aiResult.recommendedMealsPerDay <= 1
          ? 1
          : aiResult.recommendedMealsPerDay === 2
            ? 2
            : aiResult.recommendedMealsPerDay === 3
              ? 3
              : 4;
      const nextSubgroups = prev.batchSubgroups.map((g, idx) =>
        idx === 0 ? { ...g, dietTier: aiResult.recommendedDietTier } : g
      );
      return {
        ...prev,
        batchSourcing: aiResult.recommendedSourcingMode,
        batchDefaultDiet: aiResult.recommendedDietTier,
        batchMealsPerDay: batchMeals,
        batchAddons: aiResult.recommendedAddonIds,
        batchSubgroups: nextSubgroups,
      };
    });
    setAiApplied(true);
  };

  const capSliderBounds =
    activeBase === "personal"
      ? { min: 2500, max: 30000, step: 250 }
      : activeBase === "family"
        ? { min: 5000, max: 75000, step: 500 }
        : { min: 15000, max: 500000, step: 2500 };

  const activeHero = fixedBase ? STANDALONE_COPY[fixedBase] : null;

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F5F7F5] dark:bg-[#0B0E0C] text-[#111814] dark:text-[#F1F5EE] selection:bg-[#f7fe72] selection:text-[#0B0E0C] transition-colors">
      <SubpageHeader navItems={BUDGET_PLANNER_NAV} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* Intro Section */}
        <section className="space-y-4">
          <div className="space-y-3 max-w-4xl">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
              {activeHero
                ? activeHero.kicker
                : "Food Economics & Macro Procurement · Personal, Family & Batch Budgets"}
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#111814] dark:text-white leading-[1.1]">
              {activeHero ? (
                <>
                  {activeHero.headingPrefix}
                  <span className="text-[#854D0E] dark:text-[#f7fe72]">
                    {activeHero.headingAccent}
                  </span>
                </>
              ) : (
                <>
                  Nutrition Budget Planner for{" "}
                  <span className="text-[#854D0E] dark:text-[#f7fe72]">Every Scale</span>
                </>
              )}
            </h1>
            <p className="text-sm sm:text-base text-[#37413B] dark:text-[#CBD2C7] leading-relaxed max-w-3xl">
              {activeHero
                ? activeHero.description
                : "Plan daily, weekly, and monthly food budgets across all three bases—either directly below or by opening the dedicated Personal, Family, and Class/Batch standalone pages."}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
              <span>
                {activeHero
                  ? activeHero.metaLine
                  : "Personal · Family + Add-Ons · Class / Batch"}
              </span>
              <span aria-hidden="true">·</span>
              <span>14 Regional Currencies</span>
              <span aria-hidden="true">·</span>
              <span>Printable A4 PDF Ledger</span>
            </div>
          </div>

          {/* Direct Separate-Page Cards for Personal / Family / Class-Batch */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {(
              [
                {
                  id: "personal" as const,
                  href: "/budget-planner/personal",
                  title: "Personal Budget Page",
                  metric: `${formatBudgetMoney(personalCalc.monthlyNetInr, state.countryId)}/mo`,
                  sub: "1 member · meals & personal add-ons",
                  icon: User,
                },
                {
                  id: "family" as const,
                  href: "/budget-planner/family",
                  title: "Family + Members Page",
                  metric: `${formatBudgetMoney(familyCalc.monthlyNetInr, state.countryId)}/mo`,
                  sub: `${state.familyMembers.length} members · stage & household add-ons`,
                  icon: Users,
                },
                {
                  id: "batch" as const,
                  href: "/budget-planner/batch",
                  title: "Class / Batch Page",
                  metric: `${formatBudgetMoney(batchCalc.monthlyNetInr, state.countryId)}/mo`,
                  sub: `${state.batchMembersCount} members · up to ${batchCalc.bulkDiscountPct}% bulk off`,
                  icon: GraduationCap,
                },
              ] as const
            ).map((card) => {
              const Icon = card.icon;
              const isHere = activeBase === card.id;
              return (
                <Link
                  key={card.id}
                  href={card.href}
                  className={`rounded-2xl p-4 border transition-colors flex items-center justify-between gap-3 ${
                    isHere
                      ? "bg-[#FEF9C3]/65 border-[#D4C300] dark:bg-[#19221D] dark:border-[#f7fe72]"
                      : "bg-white dark:bg-[#121815] border-[#D5DDD6] dark:border-[#757761]/30 hover:border-[#854D0E]/60 dark:hover:border-[#f7fe72]/60"
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#111814] dark:text-white">
                      <Icon className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#f7fe72] shrink-0" />
                      <span className="truncate">{card.title}</span>
                    </div>
                    <p className="text-[11px] text-[#58645C] dark:text-[#A0A493] truncate">
                      {card.sub}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-xs font-bold text-[#854D0E] dark:text-[#f7fe72] tabular-nums block">
                      {card.metric}
                    </span>
                    <span className="text-[11px] font-semibold text-[#37413B] dark:text-[#CBD2C7] inline-flex items-center gap-0.5">
                      {fixedBase && isHere ? "Active Page" : "Open Page"}
                      {(!fixedBase || !isHere) && <ArrowRight className="w-3 h-3" />}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Unified Mode & Currency Toolbar */}
        <section
          id="planner-studio"
          aria-label="Budget mode and export controls"
          className="scroll-mt-20 rounded-2xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            {/* Base Selector Tabs / Page Links */}
            <div
              role="tablist"
              aria-label="Budget plan base"
              className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EDF1ED] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 w-full xl:w-auto"
            >
              {(
                [
                  {
                    id: "personal" as const,
                    href: "/budget-planner/personal",
                    label: "Personal Base",
                    sub: "1 Member",
                    icon: User,
                  },
                  {
                    id: "family" as const,
                    href: "/budget-planner/family",
                    label: "Family + Add-Ons",
                    sub: `${state.familyMembers.length} Members`,
                    icon: Users,
                  },
                  {
                    id: "batch" as const,
                    href: "/budget-planner/batch",
                    label: "Class / Batch",
                    sub: `${state.batchMembersCount} Members`,
                    icon: GraduationCap,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeBase === tab.id;
                const classes = `inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-[#f7fe72] text-[#0B0E0C]"
                    : "text-[#37413B] dark:text-[#CBD2C7] hover:text-[#111814] dark:hover:text-white"
                }`;
                const content = (
                  <>
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-[11px] ${
                        active
                          ? "text-[#37413B]"
                          : "text-[#6B776F] dark:text-[#757761]"
                      }`}
                    >
                      ({tab.sub})
                    </span>
                  </>
                );
                if (fixedBase) {
                  return (
                    <Link key={tab.id} href={tab.href} className={classes}>
                      {content}
                    </Link>
                  );
                }
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() =>
                      setState((prev) => ({ ...prev, planBase: tab.id }))
                    }
                    className={classes}
                  >
                    {content}
                  </button>
                );
              })}
            </div>

            {/* Right Controls: Cadence, Origin Country, Copy, Reset, PDF */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Billing Cadence */}
              <div className="inline-flex items-center p-1 rounded-xl bg-[#EDF1ED] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30">
                {(["daily", "weekly", "monthly"] as const).map((cad) => (
                  <button
                    key={cad}
                    type="button"
                    onClick={() =>
                      setState((prev) => ({ ...prev, cadence: cad }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      state.cadence === cad
                        ? "bg-white dark:bg-[#18221D] text-[#111814] dark:text-[#f7fe72] border border-[#D5DDD6] dark:border-[#757761]/40"
                        : "text-[#58645C] dark:text-[#A0A493] hover:text-[#111814] dark:hover:text-white"
                    }`}
                  >
                    {cad}
                  </button>
                ))}
              </div>

              {/* Origin Country & Currency Selector */}
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs min-w-0">
                <Globe className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#f7fe72] shrink-0" />
                <label htmlFor="budget-country-select" className="sr-only">
                  Origin Country and Currency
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
                  className="bg-transparent text-[#111814] dark:text-white font-semibold focus:outline-none cursor-pointer"
                >
                  {ORIGIN_COUNTRIES.map((c) => {
                    const curr = COUNTRY_CURRENCY_MAP[c.id];
                    return (
                      <option
                        key={c.id}
                        value={c.id}
                        className="bg-white dark:bg-[#121815] text-[#111814] dark:text-white"
                      >
                        {c.name} ({curr.currencyCode} {curr.symbol.trim()})
                      </option>
                    );
                  })}
                </select>
              </div>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#F8FAF8] hover:bg-[#EDF1ED] dark:bg-[#0B0E0C] dark:hover:bg-[#19221D] text-[#111814] dark:text-[#E2E7DE] border border-[#C9D3CB] dark:border-[#757761]/35 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-[#f7fe72]" />
                    <span className="text-emerald-700 dark:text-[#f7fe72]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#854D0E] dark:text-[#f7fe72]" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#F8FAF8] hover:bg-[#EDF1ED] dark:bg-[#0B0E0C] dark:hover:bg-[#19221D] text-[#37413B] dark:text-[#CBD2C7] border border-[#C9D3CB] dark:border-[#757761]/35 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#f7fe72] hover:bg-[#e7ee62] text-[#0B0E0C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {pdfExported ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>PDF Downloaded</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Full-Width 4-Column KPI Strip */}
        <section
          aria-label="Key budget figures"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="rounded-2xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-5 space-y-1.5">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
              {periodLabel} Net Budget
            </p>
            <p className="text-2xl sm:text-3xl font-mono font-bold text-[#854D0E] dark:text-[#f7fe72] tabular-nums">
              {formatBudgetMoney(periodTotalInr, state.countryId)}
            </p>
            <p className="text-xs text-[#37413B] dark:text-[#CBD2C7] font-mono tabular-nums">
              {activeCalc.bulkDiscountPct > 0
                ? `Includes ${activeCalc.bulkDiscountPct}% bulk savings`
                : `Daily rate: ${formatBudgetMoney(activeCalc.dailyNetInr, state.countryId)}`}
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-5 space-y-1.5">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
              Per-Member ({periodLabel})
            </p>
            <p className="text-2xl sm:text-3xl font-mono font-bold text-[#111814] dark:text-white tabular-nums">
              {formatBudgetMoney(periodPerMemberInr, state.countryId)}
            </p>
            <p className="text-xs text-[#37413B] dark:text-[#CBD2C7] font-mono tabular-nums">
              {formatBudgetMoney(activeCalc.perMemberDailyInr, state.countryId)} / member / day ·{" "}
              {activeCalc.headcount} member{activeCalc.headcount === 1 ? "" : "s"}
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-5 space-y-1.5">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
              Monthly Cap Status
            </p>
            <p
              className={`text-2xl sm:text-3xl font-mono font-bold tabular-nums ${
                isWithinCap
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-amber-700 dark:text-amber-400"
              }`}
            >
              {formatBudgetMoney(Math.abs(monthlyVarianceInr), state.countryId)}
            </p>
            <p className="text-xs flex items-center gap-1.5 text-[#37413B] dark:text-[#CBD2C7]">
              {isWithinCap ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>Under monthly target cap</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                  <span>Over monthly target cap</span>
                </>
              )}
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-5 space-y-1.5">
            <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
              Daily Nutrition Capacity
            </p>
            <p className="text-2xl sm:text-3xl font-mono font-bold text-[#111814] dark:text-white tabular-nums">
              {activeCalc.totalDailyProteinG.toLocaleString()} g P
            </p>
            <p className="text-xs text-[#37413B] dark:text-[#CBD2C7] font-mono tabular-nums">
              {activeCalc.totalDailyKcal.toLocaleString()} kcal/day across{" "}
              {activeCalc.headcount} member{activeCalc.headcount === 1 ? "" : "s"}
            </p>
          </div>
        </section>

        {/* Two-Zone Split: Configurator Deck (5 cols) + Ledger & Allocation (7 cols) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT 5 COLUMNS: Base-Specific Configurator */}
          <div className="lg:col-span-5 min-w-0 rounded-3xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-5 sm:p-6 space-y-6">
            <div className="pb-3 border-b border-[#D5DDD6] dark:border-[#757761]/20 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#111814] dark:text-white">
                  {activeBase === "personal"
                    ? "01. Personal Plan Parameters"
                    : activeBase === "family"
                      ? "01. Family Members & Add-Ons"
                      : "01. Batch Size & Member Tiers"}
                </h2>
                <p className="text-xs text-[#58645C] dark:text-[#A0A493] mt-0.5">
                  {activeCalc.tierBadgeLabel}
                </p>
              </div>
            </div>

            {/* BASE 1: PERSONAL CONFIGURATOR */}
            {activeBase === "personal" && (
              <div className="space-y-5">
                {/* Balanced Diet Sync Status Card (If Set) */}
                {syncedDietProfile ? (
                  <div className="p-3.5 rounded-2xl bg-[#FEF9C3]/55 dark:bg-[#18221D] border border-[#D4C300]/70 dark:border-[#f7fe72]/45 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[11px] font-mono font-bold text-[#854D0E] dark:text-[#f7fe72] block">
                          {state.syncBalancedDiet
                            ? "Balanced Diet Sync Active"
                            : "Balanced Diet Found (Sync Paused)"}
                        </span>
                        <p className="text-xs font-semibold text-[#111814] dark:text-white mt-0.5 tabular-nums">
                          {syncedDietProfile.gender === "male" ? "Male" : "Female"} ·{" "}
                          {syncedDietProfile.age} yrs · BMI {syncedDietProfile.bmi} ·{" "}
                          {syncedDietProfile.targetKcal.toLocaleString()} kcal ·{" "}
                          {syncedDietProfile.proteinG}g P
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            const nextEnabled = !state.syncBalancedDiet;
                            setState((prev) => {
                              if (!nextEnabled) {
                                return { ...prev, syncBalancedDiet: false };
                              }
                              const mapped = mapBalancedDietToPersonalConfig(
                                syncedDietProfile,
                                prev.personal
                              );
                              return {
                                ...prev,
                                syncBalancedDiet: true,
                                countryId: mapped.countryId,
                                personal: mapped.personal,
                              };
                            });
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                            state.syncBalancedDiet
                              ? "bg-[#f7fe72] text-[#0B0E0C] border-[#D4C300]"
                              : "bg-white dark:bg-[#0B0E0C] text-[#37413B] dark:text-[#CBD2C7] border-[#D5DDD6] dark:border-[#757761]/30"
                          }`}
                        >
                          {state.syncBalancedDiet ? "Sync On" : "Enable Sync"}
                        </button>
                        <Link
                          href="/balanced-diet"
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-[#0B0E0C] text-[#111814] dark:text-white border border-[#D5DDD6] dark:border-[#757761]/30 hover:border-[#854D0E]/50 whitespace-nowrap"
                        >
                          Edit Diet
                        </Link>
                      </div>
                    </div>
                    {state.syncBalancedDiet && (
                      <p className="text-[11px] text-[#37413B] dark:text-[#CBD2C7] leading-snug">
                        Calibrating personal meal cost and nutrition targets directly from your{" "}
                        {syncedDietProfile.dietPreference === "veg"
                          ? "Vegetarian"
                          : "Eggetarian / Non-Veg"}{" "}
                        Balanced Diet profile.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/25 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-[#58645C] dark:text-[#A0A493]">
                      No Balanced Diet profile saved yet. Set your age, weight &amp; goal to auto-sync here.
                    </span>
                    <Link
                      href="/balanced-diet"
                      className="text-[11px] font-bold text-[#854D0E] dark:text-[#f7fe72] hover:underline whitespace-nowrap shrink-0"
                    >
                      Set Balanced Diet →
                    </Link>
                  </div>
                )}

                {/* Diet Tier */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block">
                    Nutrition Tier
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(Object.keys(DIET_TIER_META) as DietTier[]).map((tid) => {
                      const meta = DIET_TIER_META[tid];
                      const active = state.personal.dietTier === tid;
                      return (
                        <button
                          key={tid}
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              personal: { ...prev.personal, dietTier: tid },
                            }))
                          }
                          className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? "bg-[#FEF9C3]/70 border-[#D4C300] dark:bg-[#19221D] dark:border-[#f7fe72]"
                              : "bg-[#F8FAF8] dark:bg-[#0B0E0C] border-[#D5DDD6] dark:border-[#757761]/30 hover:border-[#854D0E]/50"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#111814] dark:text-white">
                              {meta.label}
                            </span>
                            <span className="text-[11px] font-mono text-[#854D0E] dark:text-[#f7fe72] tabular-nums">
                              {meta.baseProteinG}g P
                            </span>
                          </div>
                          <p className="text-[11px] text-[#58645C] dark:text-[#A0A493] mt-1 leading-snug">
                            {meta.note}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Goal & Meals Per Day */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="personal-goal"
                      className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block"
                    >
                      Body Goal
                    </label>
                    <select
                      id="personal-goal"
                      value={state.personal.goal}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          personal: {
                            ...prev.personal,
                            goal: e.target.value as MemberGoal,
                          },
                        }))
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs font-semibold text-[#111814] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#f7fe72]"
                    >
                      {(Object.keys(MEMBER_GOAL_META) as MemberGoal[]).map((g) => (
                        <option key={g} value={g}>
                          {MEMBER_GOAL_META[g].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block">
                      Meals Per Day
                    </span>
                    <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#EDF1ED] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30">
                      {([2, 3, 4, 6] as const).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              personal: { ...prev.personal, mealsPerDay: cnt },
                            }))
                          }
                          className={`py-2 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                            state.personal.mealsPerDay === cnt
                              ? "bg-[#f7fe72] text-[#0B0E0C]"
                              : "text-[#58645C] dark:text-[#A0A493]"
                          }`}
                        >
                          {cnt}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Sourcing Strategy */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block">
                    Sourcing &amp; Prep Model
                  </span>
                  <div className="space-y-2">
                    {(Object.keys(SOURCING_MODE_META) as SourcingMode[]).map((sm) => {
                      const info = SOURCING_MODE_META[sm];
                      const active = state.personal.sourcingMode === sm;
                      return (
                        <button
                          key={sm}
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              personal: { ...prev.personal, sourcingMode: sm },
                            }))
                          }
                          className={`w-full p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? "bg-[#FEF9C3]/70 border-[#D4C300] dark:bg-[#19221D] dark:border-[#f7fe72]"
                              : "bg-[#F8FAF8] dark:bg-[#0B0E0C] border-[#D5DDD6] dark:border-[#757761]/30"
                          }`}
                        >
                          <div className="text-xs font-bold text-[#111814] dark:text-white">
                            {info.label}
                          </div>
                          <div className="text-[11px] text-[#58645C] dark:text-[#A0A493] mt-0.5">
                            {info.convenienceNote}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Personal Add-ons */}
                <div className="space-y-2 pt-3 border-t border-[#D5DDD6] dark:border-[#757761]/20">
                  <span className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block">
                    Optional Personal Add-Ons
                  </span>
                  <div className="divide-y divide-[#E4EAE4] dark:divide-[#757761]/20 border border-[#D5DDD6] dark:border-[#757761]/30 rounded-xl overflow-hidden">
                    {BUDGET_ADDONS.filter((a) => a.scopes.includes("personal")).map(
                      (addon) => {
                        const checked = state.personal.addonIds.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => togglePersonalAddon(addon.id)}
                            className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                              checked
                                ? "bg-[#FEF9C3]/55 dark:bg-[#18221D]"
                                : "bg-[#F8FAF8] dark:bg-[#0B0E0C] hover:bg-[#EDF1ED] dark:hover:bg-[#121815]"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#111814] dark:text-white flex items-center gap-1.5">
                                <span
                                  className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                    checked
                                      ? "bg-[#f7fe72] border-[#D4C300] text-[#0B0E0C]"
                                      : "border-[#9AA59D] dark:border-[#757761]"
                                  }`}
                                >
                                  {checked && <Check className="w-3 h-3" />}
                                </span>
                                <span className="truncate">{addon.label}</span>
                              </div>
                              <p className="text-[11px] text-[#58645C] dark:text-[#A0A493] pl-5.5 mt-0.5">
                                {addon.description}
                              </p>
                            </div>
                            <span className="text-xs font-mono font-bold text-[#854D0E] dark:text-[#f7fe72] tabular-nums shrink-0">
                              +{formatBudgetMoney(addon.dailyInrPerPerson, state.countryId)}/d
                            </span>
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* BASE 2: FAMILY WITH MEMBERS & ADD-ONS */}
            {activeBase === "family" && (
              <div className="space-y-5">
                {/* Family Kitchen Sourcing */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="family-sourcing"
                    className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block"
                  >
                    Household Sourcing Mode
                  </label>
                  <select
                    id="family-sourcing"
                    value={state.familySourcing}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        familySourcing: e.target.value as SourcingMode,
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs font-semibold text-[#111814] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#f7fe72]"
                  >
                    {(Object.keys(SOURCING_MODE_META) as SourcingMode[]).map((sm) => (
                      <option key={sm} value={sm}>
                        {SOURCING_MODE_META[sm].label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quick Add Member Buttons */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7]">
                      Family Roster ({state.familyMembers.length})
                    </span>
                    <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                      {getFamilyBulkDiscountPct(state.familyMembers.length)}% shared kitchen savings
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {(["adult", "kid", "teen", "senior"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => addFamilyMember(st)}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg text-xs font-bold bg-[#EDF1ED] hover:bg-[#f7fe72] dark:bg-[#0B0E0C] dark:hover:bg-[#f7fe72] text-[#111814] dark:text-[#f7fe72] hover:text-[#0B0E0C] dark:hover:text-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/35 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5 shrink-0" />
                        <span>Add {LIFE_STAGE_META[st].label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Family Members Editable List */}
                {state.familyMembers.length === 0 ? (
                  <div className="p-6 rounded-2xl border border-dashed border-[#C9D3CB] dark:border-[#757761]/40 text-center space-y-3">
                    <p className="text-sm font-semibold text-[#111814] dark:text-white">
                      No family members in this budget yet
                    </p>
                    <p className="text-xs text-[#58645C] dark:text-[#A0A493]">
                      Add adults, children, teens, or seniors above to calculate age-adjusted food cost and member add-ons.
                    </p>
                    <button
                      type="button"
                      onClick={() => addFamilyMember("adult")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#f7fe72] text-[#0B0E0C] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add First Member</span>
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#D5DDD6] dark:divide-[#757761]/25 border border-[#D5DDD6] dark:border-[#757761]/30 rounded-2xl overflow-hidden">
                    {state.familyMembers.map((member, index) => {
                      const isExpanded = expandedMemberId === member.id;
                      const line = familyCalc.lineItems.find((l) => l.id === member.id);
                      return (
                        <div
                          key={member.id}
                          className="bg-[#F8FAF8] dark:bg-[#0B0E0C]/80"
                        >
                          <div className="px-3.5 py-3 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedMemberId(isExpanded ? null : member.id)
                              }
                              className="min-w-0 flex-1 text-left cursor-pointer"
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[11px] text-[#854D0E] dark:text-[#f7fe72]">
                                  {String(index + 1).padStart(2, "0")}
                                </span>
                                <span className="text-xs font-bold text-[#111814] dark:text-white truncate">
                                  {member.name}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#58645C] dark:text-[#A0A493] mt-0.5 truncate">
                                {LIFE_STAGE_META[member.lifeStage].label} ·{" "}
                                {DIET_TIER_META[member.dietTier].label}
                                {member.addonIds.length > 0
                                  ? ` · ${member.addonIds.length} add-on${member.addonIds.length > 1 ? "s" : ""}`
                                  : ""}
                              </div>
                            </button>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono text-xs font-bold text-[#111814] dark:text-[#f7fe72] tabular-nums">
                                {formatBudgetMoney(line?.monthlyInr ?? 0, state.countryId)}
                                /mo
                              </span>
                              <button
                                type="button"
                                onClick={() => removeFamilyMember(member.id)}
                                aria-label={`Remove ${member.name}`}
                                className="p-1.5 rounded-lg text-[#58645C] dark:text-[#A0A493] hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="px-3.5 pb-4 pt-2 border-t border-[#E4EAE4] dark:border-[#757761]/20 space-y-3 bg-white dark:bg-[#121815]">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div>
                                  <label className="text-[11px] font-mono text-[#58645C] dark:text-[#A0A493] block mb-1">
                                    Member Label
                                  </label>
                                  <input
                                    type="text"
                                    value={member.name}
                                    onChange={(e) =>
                                      updateFamilyMember(member.id, {
                                        name: e.target.value,
                                      })
                                    }
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs text-[#111814] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#f7fe72]"
                                  />
                                </div>

                                <div>
                                  <label className="text-[11px] font-mono text-[#58645C] dark:text-[#A0A493] block mb-1">
                                    Life Stage
                                  </label>
                                  <select
                                    value={member.lifeStage}
                                    onChange={(e) =>
                                      updateFamilyMember(member.id, {
                                        lifeStage: e.target.value as MemberLifeStage,
                                      })
                                    }
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs text-[#111814] dark:text-white focus:outline-none"
                                  >
                                    {(
                                      Object.keys(LIFE_STAGE_META) as MemberLifeStage[]
                                    ).map((ls) => (
                                      <option key={ls} value={ls}>
                                        {LIFE_STAGE_META[ls].label} (
                                        {LIFE_STAGE_META[ls].ageHint})
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <label className="text-[11px] font-mono text-[#58645C] dark:text-[#A0A493] block mb-1">
                                    Diet Style
                                  </label>
                                  <select
                                    value={member.dietTier}
                                    onChange={(e) =>
                                      updateFamilyMember(member.id, {
                                        dietTier: e.target.value as DietTier,
                                      })
                                    }
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs text-[#111814] dark:text-white focus:outline-none"
                                  >
                                    {(Object.keys(DIET_TIER_META) as DietTier[]).map(
                                      (dt) => (
                                        <option key={dt} value={dt}>
                                          {DIET_TIER_META[dt].label}
                                        </option>
                                      )
                                    )}
                                  </select>
                                </div>

                                <div>
                                  <label className="text-[11px] font-mono text-[#58645C] dark:text-[#A0A493] block mb-1">
                                    Nutrition Goal
                                  </label>
                                  <select
                                    value={member.goal}
                                    onChange={(e) =>
                                      updateFamilyMember(member.id, {
                                        goal: e.target.value as MemberGoal,
                                      })
                                    }
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs text-[#111814] dark:text-white focus:outline-none"
                                  >
                                    {(
                                      Object.keys(MEMBER_GOAL_META) as MemberGoal[]
                                    ).map((mg) => (
                                      <option key={mg} value={mg}>
                                        {MEMBER_GOAL_META[mg].label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              {/* Per-Member Add-ons */}
                              <div className="space-y-1.5">
                                <span className="text-[11px] font-mono text-[#58645C] dark:text-[#A0A493] block">
                                  Member Add-Ons
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {BUDGET_ADDONS.filter((a) =>
                                    a.scopes.includes("family")
                                  ).map((addon) => {
                                    const active = member.addonIds.includes(addon.id);
                                    return (
                                      <button
                                        key={addon.id}
                                        type="button"
                                        onClick={() =>
                                          toggleMemberAddon(member.id, addon.id)
                                        }
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                                          active
                                            ? "bg-[#f7fe72] text-[#0B0E0C] border-[#D4C300]"
                                            : "bg-[#F8FAF8] dark:bg-[#0B0E0C] text-[#37413B] dark:text-[#CBD2C7] border-[#D5DDD6] dark:border-[#757761]/30"
                                        }`}
                                      >
                                        {active ? "✓ " : "+ "}
                                        {addon.label.split(" ")[0]}{" "}
                                        {addon.label.split(" ")[1]} (
                                        {formatBudgetMoney(
                                          addon.dailyInrPerPerson,
                                          state.countryId
                                        )}
                                        /d)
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
                )}

                {/* Household-Wide Shared Add-ons */}
                <div className="space-y-2 pt-3 border-t border-[#D5DDD6] dark:border-[#757761]/20">
                  <span className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block">
                    Shared Household Add-Ons (All {state.familyMembers.length} Members)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {BUDGET_ADDONS.filter((a) =>
                      ["nuts_seeds", "electrolytes", "delivery_logistics"].includes(a.id)
                    ).map((addon) => {
                      const active = state.familyHouseholdAddons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleHouseholdAddon(addon.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? "bg-[#f7fe72] text-[#0B0E0C] border-[#D4C300]"
                              : "bg-[#F8FAF8] dark:bg-[#0B0E0C] text-[#37413B] dark:text-[#CBD2C7] border-[#D5DDD6] dark:border-[#757761]/30"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {addon.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* BASE 3: CLASS / BATCH BASED ON MEMBERS */}
            {activeBase === "batch" && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="batch-name"
                      className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block mb-1"
                    >
                      Class / Batch Name
                    </label>
                    <input
                      id="batch-name"
                      type="text"
                      value={state.batchName}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          batchName: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs font-semibold text-[#111814] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#f7fe72]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="batch-category"
                      className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block mb-1"
                    >
                      Cohort Type
                    </label>
                    <select
                      id="batch-category"
                      value={state.batchCategory}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          batchCategory: e.target.value as BatchCategory,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs font-semibold text-[#111814] dark:text-white focus:outline-none"
                    >
                      {(Object.keys(BATCH_CATEGORY_META) as BatchCategory[]).map(
                        (cat) => (
                          <option key={cat} value={cat}>
                            {BATCH_CATEGORY_META[cat].label}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                {/* Member Count Slider + Steppers + Direct Input */}
                <div className="space-y-2.5 p-4 rounded-2xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="batch-members-input"
                      className="text-xs font-semibold text-[#111814] dark:text-white"
                    >
                      Total Batch Members
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Decrease batch members"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            batchMembersCount: Math.max(1, prev.batchMembersCount - 5),
                          }))
                        }
                        className="w-7 h-7 rounded-lg bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/35 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        id="batch-members-input"
                        type="number"
                        min={1}
                        max={500}
                        value={state.batchMembersCount}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            batchMembersCount: Math.max(
                              1,
                              Math.min(500, Number(e.target.value) || 1)
                            ),
                          }))
                        }
                        className="w-16 text-center py-1 rounded-lg bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/35 font-mono text-xs font-bold text-[#854D0E] dark:text-[#f7fe72] tabular-nums"
                      />
                      <button
                        type="button"
                        aria-label="Increase batch members"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            batchMembersCount: Math.min(500, prev.batchMembersCount + 5),
                          }))
                        }
                        className="w-7 h-7 rounded-lg bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/35 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <input
                    type="range"
                    aria-label="Batch members slider"
                    min={5}
                    max={250}
                    step={1}
                    value={Math.min(250, state.batchMembersCount)}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        batchMembersCount: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#854D0E] dark:accent-[#f7fe72] cursor-pointer"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#58645C] dark:text-[#A0A493]">
                    <span>
                      Tier:{" "}
                      <strong className="text-[#854D0E] dark:text-[#f7fe72]">
                        {getBatchTierDiscount(state.batchMembersCount).tierName}
                      </strong>
                    </span>
                    <div className="flex items-center gap-1">
                      {[15, 30, 60, 120].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              batchMembersCount: preset,
                            }))
                          }
                          className={`px-2 py-0.5 rounded font-mono text-[11px] cursor-pointer border ${
                            state.batchMembersCount === preset
                              ? "bg-[#f7fe72] text-[#0B0E0C] border-[#D4C300] font-bold"
                              : "bg-white dark:bg-[#121815] border-[#D5DDD6] dark:border-[#757761]/30"
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Meals/Day & Sourcing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block">
                      Meals / Member / Day
                    </span>
                    <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#EDF1ED] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30">
                      {([1, 2, 3, 4] as const).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              batchMealsPerDay: cnt,
                            }))
                          }
                          className={`py-2 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                            state.batchMealsPerDay === cnt
                              ? "bg-[#f7fe72] text-[#0B0E0C]"
                              : "text-[#58645C] dark:text-[#A0A493]"
                          }`}
                        >
                          {cnt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="batch-sourcing"
                      className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block"
                    >
                      Procurement Model
                    </label>
                    <select
                      id="batch-sourcing"
                      value={state.batchSourcing}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          batchSourcing: e.target.value as SourcingMode,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs font-semibold text-[#111814] dark:text-white focus:outline-none"
                    >
                      {(Object.keys(SOURCING_MODE_META) as SourcingMode[]).map(
                        (sm) => (
                          <option key={sm} value={sm}>
                            {SOURCING_MODE_META[sm].label}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                {/* Member Sub-groups inside Class / Batch */}
                <div className="space-y-2.5 pt-2 border-t border-[#D5DDD6] dark:border-[#757761]/20">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7]">
                      Batch Roster Splits (By Diet &amp; Age)
                    </span>
                    <button
                      type="button"
                      onClick={addBatchSubgroup}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#EDF1ED] hover:bg-[#f7fe72] dark:bg-[#0B0E0C] dark:hover:bg-[#f7fe72] text-[#111814] dark:text-[#f7fe72] hover:text-[#0B0E0C] dark:hover:text-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/35 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Split</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {state.batchSubgroups.map((grp) => (
                      <div
                        key={grp.id}
                        className="p-3 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/25 space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={grp.label}
                            aria-label="Subgroup label"
                            onChange={(e) =>
                              updateBatchSubgroup(grp.id, { label: e.target.value })
                            }
                            className="flex-1 min-w-0 px-2.5 py-1 rounded-lg bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs font-semibold text-[#111814] dark:text-white"
                          />
                          <input
                            type="number"
                            min={1}
                            max={500}
                            value={grp.count}
                            aria-label="Subgroup member count"
                            onChange={(e) =>
                              updateBatchSubgroup(grp.id, {
                                count: Math.max(1, Number(e.target.value) || 1),
                              })
                            }
                            className="w-16 px-2 py-1 rounded-lg bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 font-mono text-xs font-bold text-center text-[#854D0E] dark:text-[#f7fe72] tabular-nums"
                          />
                          {state.batchSubgroups.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeBatchSubgroup(grp.id)}
                              aria-label={`Remove ${grp.label}`}
                              className="p-1 text-[#58645C] dark:text-[#A0A493] hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={grp.dietTier}
                            aria-label="Subgroup diet tier"
                            onChange={(e) =>
                              updateBatchSubgroup(grp.id, {
                                dietTier: e.target.value as DietTier,
                              })
                            }
                            className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 text-[11px] font-medium text-[#111814] dark:text-white"
                          >
                            {(Object.keys(DIET_TIER_META) as DietTier[]).map((dt) => (
                              <option key={dt} value={dt}>
                                {DIET_TIER_META[dt].label}
                              </option>
                            ))}
                          </select>

                          <select
                            value={grp.lifeStage}
                            aria-label="Subgroup age stage"
                            onChange={(e) =>
                              updateBatchSubgroup(grp.id, {
                                lifeStage: e.target.value as MemberLifeStage,
                              })
                            }
                            className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 text-[11px] font-medium text-[#111814] dark:text-white"
                          >
                            {(
                              Object.keys(LIFE_STAGE_META) as MemberLifeStage[]
                            ).map((ls) => (
                              <option key={ls} value={ls}>
                                {LIFE_STAGE_META[ls].label} (
                                {LIFE_STAGE_META[ls].ageHint})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Batch-Wide Add-ons */}
                <div className="space-y-2 pt-2 border-t border-[#D5DDD6] dark:border-[#757761]/20">
                  <span className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block">
                    Batch-Wide Add-Ons (Volume Discounted)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {BUDGET_ADDONS.filter((a) => a.scopes.includes("batch")).map(
                      (addon) => {
                        const active = state.batchAddons.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleBatchAddon(addon.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? "bg-[#f7fe72] text-[#0B0E0C] border-[#D4C300]"
                                : "bg-[#F8FAF8] dark:bg-[#0B0E0C] text-[#37413B] dark:text-[#CBD2C7] border-[#D5DDD6] dark:border-[#757761]/30"
                            }`}
                          >
                            {active ? "✓ " : "+ "}
                            {addon.label}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Shared Monthly Budget Cap Control */}
            <div className="pt-4 border-t border-[#D5DDD6] dark:border-[#757761]/20 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="monthly-cap-slider"
                  className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7]"
                >
                  Monthly Target Budget Cap ({currencyCfg.currencyCode})
                </label>
                <span className="font-mono text-sm font-bold text-[#854D0E] dark:text-[#f7fe72] tabular-nums">
                  {formatBudgetMoney(activeMonthlyCapInr, state.countryId)}
                </span>
              </div>
              <input
                id="monthly-cap-slider"
                type="range"
                min={capSliderBounds.min}
                max={capSliderBounds.max}
                step={capSliderBounds.step}
                value={Math.min(
                  capSliderBounds.max,
                  Math.max(capSliderBounds.min, activeMonthlyCapInr)
                )}
                onChange={(e) => {
                  const nextInr = Number(e.target.value);
                  setState((prev) => ({
                    ...prev,
                    monthlyCapsInr: {
                      ...prev.monthlyCapsInr,
                      [activeBase]: nextInr,
                    },
                  }));
                }}
                className="w-full accent-[#854D0E] dark:accent-[#f7fe72] cursor-pointer"
              />
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#58645C] dark:text-[#A0A493]">
                <span>
                  Custom ({currencyCfg.symbol.trim()}):{" "}
                  {convertInrToLocal(activeMonthlyCapInr, state.countryId)}
                </span>
                <input
                  type="number"
                  aria-label="Custom monthly cap amount"
                  value={convertInrToLocal(activeMonthlyCapInr, state.countryId)}
                  onChange={(e) => {
                    const localVal = Math.max(10, Number(e.target.value) || 0);
                    const inrVal = Math.round(
                      convertLocalToInr(localVal, state.countryId)
                    );
                    setState((prev) => ({
                      ...prev,
                      monthlyCapsInr: {
                        ...prev.monthlyCapsInr,
                        [activeBase]: inrVal,
                      },
                    }));
                  }}
                  className="w-24 px-2 py-1 rounded-lg bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-right text-[#111814] dark:text-white font-mono tabular-nums"
                />
              </div>

              <button
                type="button"
                disabled={aiLoading}
                onClick={() => handleGenerateAiBudget(true)}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#111814] hover:bg-[#1E2A23] dark:bg-[#f7fe72] dark:hover:bg-[#e7ee62] text-[#f7fe72] dark:text-[#0B0E0C] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    <span>Optimizing for Set Budget...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Generate AI Plan for{" "}
                      {formatBudgetMoney(activeMonthlyCapInr, state.countryId)} Cap
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT 7 COLUMNS: Ledger, Allocation & Breakdown */}
          <div id="cost-ledger" className="lg:col-span-7 min-w-0 space-y-6 scroll-mt-20">
            {/* Cap Utilization + Allocation Card */}
            <div className="rounded-3xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#D5DDD6] dark:border-[#757761]/20">
                <div className="min-w-0">
                  <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
                    Budget Telemetry &amp; Category Allocation
                  </p>
                  <h2 className="text-lg font-bold text-[#111814] dark:text-white mt-0.5">
                    {planMeta.title}
                  </h2>
                </div>

                {activeSourcingMode !== "home_mandi" && (
                  <button
                    type="button"
                    onClick={handleOptimizeSourcing}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#EDF1ED] hover:bg-[#f7fe72] dark:bg-[#0B0E0C] dark:hover:bg-[#f7fe72] text-[#854D0E] dark:text-[#f7fe72] hover:text-[#0B0E0C] dark:hover:text-[#0B0E0C] border border-[#D4C300]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Optimize Procurement Cost</span>
                  </button>
                )}
              </div>

              {/* Monthly Cap Progress Bar */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#111814] dark:text-white">
                    Monthly Planned vs Target Cap
                  </span>
                  <span className="font-mono tabular-nums text-[#37413B] dark:text-[#CBD2C7]">
                    {formatBudgetMoney(activeCalc.monthlyNetInr, state.countryId)} /{" "}
                    {formatBudgetMoney(activeMonthlyCapInr, state.countryId)} (
                    {capUtilizationPct}%)
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#EDF1ED] dark:bg-[#0B0E0C] overflow-hidden border border-[#D5DDD6] dark:border-[#757761]/25">
                  <div
                    className={`h-full transition-all duration-200 ${
                      isWithinCap
                        ? "bg-emerald-600 dark:bg-[#10B981]"
                        : "bg-amber-500 dark:bg-amber-400"
                    }`}
                    style={{ width: `${Math.min(100, capUtilizationPct)}%` }}
                  />
                </div>
              </div>

              {/* Stacked Category Ratio Bar */}
              <div className="space-y-2 pt-2">
                <span className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block">
                  Spend Distribution by Food &amp; Logistics Group
                </span>
                <div className="h-3.5 w-full rounded-full overflow-hidden flex border border-[#D5DDD6] dark:border-[#757761]/25">
                  {activeCalc.categories.map((cat) => (
                    <div
                      key={cat.id}
                      title={`${cat.label}: ${cat.sharePct}%`}
                      className={CATEGORY_COLORS[cat.id] ?? "bg-slate-400"}
                      style={{ width: `${Math.max(2, cat.sharePct)}%` }}
                    />
                  ))}
                </div>
              </div>

              {/* Category Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#D5DDD6] dark:border-[#757761]/25 text-[11px] font-mono text-[#58645C] dark:text-[#A0A493]">
                      <th className="py-2.5 pr-3">Category</th>
                      <th className="py-2.5 px-3 text-right">Share</th>
                      <th className="py-2.5 px-3 text-right">Daily</th>
                      <th className="py-2.5 px-3 text-right">Weekly</th>
                      <th className="py-2.5 pl-3 text-right">Monthly</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4EAE4] dark:divide-[#757761]/15 text-xs">
                    {activeCalc.categories.map((cat) => (
                      <tr key={cat.id}>
                        <td className="py-2.5 pr-3 font-medium text-[#111814] dark:text-white flex items-center gap-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-sm shrink-0 ${
                              CATEGORY_COLORS[cat.id] ?? "bg-slate-400"
                            }`}
                          />
                          <span>{cat.label}</span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#58645C] dark:text-[#A0A493]">
                          {cat.sharePct}%
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#37413B] dark:text-[#CBD2C7]">
                          {formatBudgetMoney(cat.dailyInr, state.countryId)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#37413B] dark:text-[#CBD2C7]">
                          {formatBudgetMoney(cat.dailyInr * 7, state.countryId)}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono font-bold tabular-nums text-[#111814] dark:text-[#f7fe72]">
                          {formatBudgetMoney(cat.monthlyInr, state.countryId)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* AI Budget Generator Card (Calibrated to Set Budget Cap) */}
            <div
              id="ai-budget-optimizer"
              className="scroll-mt-20 rounded-3xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#D5DDD6] dark:border-[#757761]/20">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#854D0E] dark:text-[#f7fe72] shrink-0" />
                    <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
                      AI Budget Generator · Calibrated to Set Cap
                    </p>
                  </div>
                  <h3 className="text-lg font-bold text-[#111814] dark:text-white mt-0.5">
                    Smart Optimization for{" "}
                    <span className="text-[#854D0E] dark:text-[#f7fe72] font-mono tabular-nums">
                      {formatBudgetMoney(activeMonthlyCapInr, state.countryId)}/mo
                    </span>{" "}
                    Target
                  </h3>
                </div>

                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => handleGenerateAiBudget(false)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#f7fe72] hover:bg-[#e7ee62] text-[#0B0E0C] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                      <span>Generating Plan...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {aiResult ? "Regenerate AI Plan" : "Generate AI Budget"}
                      </span>
                    </>
                  )}
                </button>
              </div>

              {/* Priority Focus & Constraint Input */}
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(Object.keys(AI_FOCUS_META) as AiOptimizationFocus[]).map(
                    (focusKey) => {
                      const meta = AI_FOCUS_META[focusKey];
                      const active = aiFocus === focusKey;
                      return (
                        <button
                          key={focusKey}
                          type="button"
                          onClick={() => setAiFocus(focusKey)}
                          className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? "bg-[#FEF9C3]/70 border-[#D4C300] dark:bg-[#19221D] dark:border-[#f7fe72]"
                              : "bg-[#F8FAF8] dark:bg-[#0B0E0C] border-[#D5DDD6] dark:border-[#757761]/30 hover:border-[#854D0E]/50"
                          }`}
                        >
                          <div className="text-xs font-bold text-[#111814] dark:text-white">
                            {meta.label}
                          </div>
                          <div className="text-[11px] text-[#58645C] dark:text-[#A0A493] mt-0.5 leading-snug">
                            {meta.shortHint}
                          </div>
                        </button>
                      );
                    }
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ai-budget-note"
                    className="text-xs font-semibold text-[#37413B] dark:text-[#CBD2C7] block mb-1.5"
                  >
                    Optional Dietary Preferences or Constraints
                  </label>
                  <input
                    id="ai-budget-note"
                    type="text"
                    value={aiNote}
                    onChange={(e) => setAiNote(e.target.value)}
                    placeholder="e.g., keep vegetarian, preserve kid calcium pack, stay strictly under cap"
                    maxLength={280}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs text-[#111814] dark:text-white placeholder:text-[#6B776F] dark:placeholder:text-[#757761] focus:outline-none focus:ring-2 focus:ring-[#f7fe72]"
                  />
                </div>
              </div>

              {/* Error Alert */}
              {aiError && !aiLoading && (
                <div
                  role="alert"
                  className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/35 border border-rose-300 dark:border-rose-700/50 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2.5"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold">AI Optimization Unavailable</p>
                    <p className="leading-relaxed">{aiError}</p>
                  </div>
                </div>
              )}

              {/* Loading Skeleton */}
              {aiLoading && (
                <div className="p-5 rounded-2xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 space-y-3 animate-pulse">
                  <div className="h-4 w-2/3 rounded bg-[#D5DDD6] dark:bg-[#232D27]" />
                  <div className="h-3 w-full rounded bg-[#E4EAE4] dark:bg-[#19221D]" />
                  <div className="h-3 w-5/6 rounded bg-[#E4EAE4] dark:bg-[#19221D]" />
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="h-14 rounded-xl bg-[#E4EAE4] dark:bg-[#19221D]" />
                    <div className="h-14 rounded-xl bg-[#E4EAE4] dark:bg-[#19221D]" />
                    <div className="h-14 rounded-xl bg-[#E4EAE4] dark:bg-[#19221D]" />
                  </div>
                </div>
              )}

              {/* Generated Plan Preview & Apply Controls */}
              {aiResult && !aiLoading && (
                <div className="space-y-5 pt-2 border-t border-[#D5DDD6] dark:border-[#757761]/20">
                  <div className="p-4 rounded-2xl bg-[#FEF9C3]/55 dark:bg-[#18221D] border border-[#D4C300]/70 dark:border-[#f7fe72]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs font-mono font-bold text-[#854D0E] dark:text-[#f7fe72]">
                        Recommended Blueprint
                      </p>
                      <h4 className="text-sm sm:text-base font-bold text-[#111814] dark:text-white">
                        {aiResult.strategyHeadline}
                      </h4>
                      <p className="text-xs text-[#37413B] dark:text-[#CBD2C7] leading-relaxed">
                        {aiResult.strategySummary}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleApplyAiPlan}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        aiApplied
                          ? "bg-emerald-600 text-white"
                          : "bg-[#111814] hover:bg-[#1E2A23] dark:bg-[#f7fe72] dark:hover:bg-[#e7ee62] text-[#f7fe72] dark:text-[#0B0E0C]"
                      }`}
                    >
                      {aiApplied ? (
                        <>
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>Applied to Calculator</span>
                        </>
                      ) : (
                        <>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                          <span>Apply Plan to Calculator</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Projected Economics Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30">
                      <span className="text-[11px] font-mono text-[#58645C] dark:text-[#A0A493] block">
                        Projected Monthly Spend
                      </span>
                      <span className="text-lg font-mono font-bold text-[#854D0E] dark:text-[#f7fe72] tabular-nums">
                        {formatBudgetMoney(aiResult.projectedMonthlyInr, state.countryId)}
                      </span>
                      <span className="text-[11px] font-mono text-[#37413B] dark:text-[#CBD2C7] block mt-0.5 tabular-nums">
                        From {formatBudgetMoney(aiResult.baselineMonthlyInr, state.countryId)}
                        {aiResult.projectedMonthlySavingsPct > 0
                          ? ` (-${aiResult.projectedMonthlySavingsPct}%)`
                          : ""}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30">
                      <span className="text-[11px] font-mono text-[#58645C] dark:text-[#A0A493] block">
                        Set Cap Fit Check
                      </span>
                      <span
                        className={`text-sm font-bold flex items-center gap-1.5 mt-1 ${
                          aiResult.fitsTargetCap
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-amber-700 dark:text-amber-400"
                        }`}
                      >
                        {aiResult.fitsTargetCap ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>Within Set Cap</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>Near / Above Cap</span>
                          </>
                        )}
                      </span>
                      <span className="text-[11px] font-mono text-[#58645C] dark:text-[#A0A493] block mt-0.5">
                        {SOURCING_MODE_META[aiResult.recommendedSourcingMode].label}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30">
                      <span className="text-[11px] font-mono text-[#58645C] dark:text-[#A0A493] block">
                        Projected Nutrition
                      </span>
                      <span className="text-lg font-mono font-bold text-[#111814] dark:text-white tabular-nums">
                        {aiResult.projectedDailyProteinG.toLocaleString()} g P/d
                      </span>
                      <span className="text-[11px] font-mono text-[#58645C] dark:text-[#A0A493] block mt-0.5 tabular-nums">
                        {aiResult.projectedDailyKcal.toLocaleString()} kcal/d ·{" "}
                        {DIET_TIER_META[aiResult.recommendedDietTier].label}
                      </span>
                    </div>
                  </div>

                  {/* Smart Grocery & Procurement Swaps */}
                  {aiResult.smartSwaps.length > 0 && (
                    <div className="space-y-2">
                      <h5 className="text-xs font-bold text-[#111814] dark:text-white">
                        Recommended Ingredient &amp; Sourcing Swaps
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {aiResult.smartSwaps.map((swap, idx) => (
                          <div
                            key={`${swap.replaceItem}-${idx}`}
                            className="p-3.5 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/25 space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-bold text-[#111814] dark:text-white">
                                {swap.replaceItem} →{" "}
                                <span className="text-[#854D0E] dark:text-[#f7fe72]">
                                  {swap.useInstead}
                                </span>
                              </span>
                              <span className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                                {swap.estimatedSavingsNote}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#58645C] dark:text-[#A0A493] leading-snug">
                              {swap.nutritionBenefit}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Member Adjustments + Weekly Action Checklist */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {aiResult.memberAdjustments.length > 0 && (
                      <div className="space-y-2">
                        <h5 className="text-xs font-bold text-[#111814] dark:text-white">
                          Roster &amp; Meal Adjustments
                        </h5>
                        <div className="space-y-2">
                          {aiResult.memberAdjustments.map((adj, idx) => (
                            <div
                              key={`${adj.targetLabel}-${idx}`}
                              className="p-3 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/25"
                            >
                              <div className="text-xs font-bold text-[#854D0E] dark:text-[#f7fe72]">
                                {adj.targetLabel}:{" "}
                                <span className="text-[#111814] dark:text-white">
                                  {adj.changeSummary}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#58645C] dark:text-[#A0A493] mt-0.5">
                                {adj.reason}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {aiResult.weeklyActionChecklist.length > 0 && (
                      <div className="space-y-2">
                        <h5 className="text-xs font-bold text-[#111814] dark:text-white">
                          Weekly Action Checklist
                        </h5>
                        <ul className="space-y-2 p-3.5 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/25">
                          {aiResult.weeklyActionChecklist.map((step, idx) => (
                            <li
                              key={`${idx}-${step.slice(0, 16)}`}
                              className="flex items-start gap-2 text-xs text-[#37413B] dark:text-[#CBD2C7]"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-[#f7fe72] shrink-0 mt-0.5" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Line-Item Member / Subgroup / Add-On Ledger */}
            <div className="rounded-3xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#111814] dark:text-white">
                    {activeBase === "family"
                      ? "Member & Household Add-On Ledger"
                      : activeBase === "batch"
                        ? "Batch Cohort Splits & Add-On Ledger"
                        : "Personal Meals & Add-On Ledger"}
                  </h3>
                  <p className="text-xs text-[#58645C] dark:text-[#A0A493]">
                    Transparent cost and daily protein yield per row
                  </p>
                </div>

                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-[#58645C] dark:text-[#A0A493] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                    placeholder="Filter items..."
                    aria-label="Filter budget line items"
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/30 text-xs text-[#111814] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#f7fe72]"
                  />
                </div>
              </div>

              {filteredLineItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#58645C] dark:text-[#A0A493]">
                  No line items match your current filter or member configuration.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#D5DDD6] dark:border-[#757761]/25 text-[11px] font-mono text-[#58645C] dark:text-[#A0A493]">
                        <th className="py-2.5 pr-3">Line Item</th>
                        <th className="py-2.5 px-3 text-right">Members</th>
                        <th className="py-2.5 px-3 text-right">Daily Nutrition</th>
                        <th className="py-2.5 px-3 text-right">Daily</th>
                        <th className="py-2.5 pl-3 text-right">Monthly</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4EAE4] dark:divide-[#757761]/15 text-xs">
                      {filteredLineItems.map((row) => (
                        <tr key={row.id}>
                          <td className="py-3 pr-3">
                            <div className="font-semibold text-[#111814] dark:text-white">
                              {row.title}
                            </div>
                            <div className="text-[11px] text-[#58645C] dark:text-[#A0A493] mt-0.5">
                              {row.subtitle}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-[#37413B] dark:text-[#CBD2C7]">
                            {row.membersRepresented}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-[#37413B] dark:text-[#CBD2C7] whitespace-nowrap">
                            {row.dailyKcal.toLocaleString()} kcal ·{" "}
                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                              {row.dailyProteinG}g P
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-[#37413B] dark:text-[#CBD2C7] whitespace-nowrap">
                            {formatBudgetMoney(row.dailyInr, state.countryId)}
                          </td>
                          <td className="py-3 pl-3 text-right font-mono font-bold tabular-nums text-[#854D0E] dark:text-[#f7fe72] whitespace-nowrap">
                            {formatBudgetMoney(row.monthlyInr, state.countryId)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Procurement Insight Footer */}
              <div className="p-4 rounded-2xl bg-[#F8FAF8] dark:bg-[#0B0E0C] border border-[#D5DDD6] dark:border-[#757761]/25 text-xs text-[#37413B] dark:text-[#CBD2C7] leading-relaxed">
                <span className="font-mono font-bold text-[#854D0E] dark:text-[#f7fe72] block mb-1">
                  Procurement Efficiency Note
                </span>
                {activeCalc.optimizationTip}
              </div>
            </div>
          </div>
        </section>

        {/* All-Base Comparison Matrix: Personal vs Family vs Class/Batch */}
        <section id="compare-bases" className="scroll-mt-20 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
                Side-by-Side Economics Across All Three Planner Modes
              </p>
              <h2 className="text-2xl font-bold text-[#111814] dark:text-white tracking-tight">
                Compare Personal, Family &amp; Batch Budgets
              </h2>
            </div>
            <Link
              href="/balanced-diet"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#854D0E] dark:text-[#f7fe72] hover:underline whitespace-nowrap"
            >
              <span>Inspect Meal Blueprints</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#121815] border border-[#D5DDD6] dark:border-[#757761]/30 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D5DDD6] dark:border-[#757761]/25 bg-[#EDF1ED] dark:bg-[#0B0E0C]/60 text-xs font-mono text-[#58645C] dark:text-[#A0A493]">
                    <th className="py-3.5 px-4">Budget Base</th>
                    <th className="py-3.5 px-4 text-right">Members</th>
                    <th className="py-3.5 px-4 text-right">Bulk Savings</th>
                    <th className="py-3.5 px-4 text-right">Per-Member / Day</th>
                    <th className="py-3.5 px-4 text-right">Monthly Total</th>
                    <th className="py-3.5 px-4 text-right">Daily Protein</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4EAE4] dark:divide-[#757761]/15 text-xs">
                  {(
                    [
                      {
                        id: "personal" as const,
                        href: "/budget-planner/personal",
                        label: "Personal Plan",
                        calc: personalCalc,
                      },
                      {
                        id: "family" as const,
                        href: "/budget-planner/family",
                        label: "Family + Member Add-Ons",
                        calc: familyCalc,
                      },
                      {
                        id: "batch" as const,
                        href: "/budget-planner/batch",
                        label: "Class / Batch Cohort",
                        calc: batchCalc,
                      },
                    ] as const
                  ).map((row) => {
                    const isCurrent = activeBase === row.id;
                    return (
                      <tr
                        key={row.id}
                        className={
                          isCurrent
                            ? "bg-[#FEF9C3]/55 dark:bg-[#18221D]"
                            : "hover:bg-[#F8FAF8] dark:hover:bg-white/[0.03]"
                        }
                      >
                        <td className="py-3.5 px-4 font-bold text-[#111814] dark:text-white">
                          {row.label}
                          {isCurrent && (
                            <span className="ml-2 font-mono text-[11px] text-[#854D0E] dark:text-[#f7fe72]">
                              (Active)
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                          {row.calc.headcount}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                          {row.calc.bulkDiscountPct}%
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                          {formatBudgetMoney(
                            row.calc.perMemberDailyInr,
                            state.countryId
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-[#854D0E] dark:text-[#f7fe72]">
                          {formatBudgetMoney(row.calc.monthlyNetInr, state.countryId)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                          {row.calc.totalDailyProteinG.toLocaleString()} g/d
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {fixedBase ? (
                            <Link
                              href={row.href}
                              className={`inline-block px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                                isCurrent
                                  ? "bg-[#f7fe72] text-[#0B0E0C]"
                                  : "bg-[#EDF1ED] dark:bg-[#0B0E0C] text-[#111814] dark:text-white hover:bg-[#f7fe72] hover:text-[#0B0E0C]"
                              }`}
                            >
                              {isCurrent ? "Current Page" : "Open Page →"}
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setState((prev) => ({ ...prev, planBase: row.id }));
                                document
                                  .getElementById("planner-studio")
                                  ?.scrollIntoView({ behavior: "smooth" });
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                isCurrent
                                  ? "bg-[#f7fe72] text-[#0B0E0C]"
                                  : "bg-[#EDF1ED] dark:bg-[#0B0E0C] text-[#111814] dark:text-white hover:bg-[#f7fe72] hover:text-[#0B0E0C]"
                              }`}
                            >
                              {isCurrent ? "Editing" : "Open Base"}
                            </button>
                          )}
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

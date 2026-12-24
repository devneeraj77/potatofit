import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  BATCH_CATEGORY_META,
  BUDGET_ADDONS,
  COUNTRY_CURRENCY_MAP,
  DIET_TIER_META,
  LIFE_STAGE_META,
  MEMBER_GOAL_META,
  SOURCING_MODE_META,
  calculateBatchBudget,
  calculateFamilyBudget,
  calculatePersonalBudget,
  formatBudgetMoney,
  resolveMemberBodyFixture,
  type BatchSubgroup,
  type BudgetPlanBase,
  type DietTier,
  type FamilyMember,
  type MemberGoal,
  type MemberLifeStage,
  type SourcingMode,
} from "@/lib/budget-planner-data";
import { evaluateMemberNutrition } from "@/lib/member-nutrition";
import {
  AI_FOCUS_META,
  type AiBudgetOptimizationPlan,
  type AiBudgetOptimizeRequest,
  type AiOptimizationFocus,
} from "@/lib/budget-ai-types";
import type { OriginCountryId } from "@/lib/origin-country-standards";
import {
  checkRateLimit,
  getClientIp,
  parseSafeJsonBody,
  safeErrorResponse,
  validateSameOrigin,
} from "@/lib/auth-guards";

const VALID_BASES = new Set<BudgetPlanBase>(["personal", "family", "batch"]);
const VALID_SOURCING = new Set<SourcingMode>([
  "home_mandi",
  "hybrid_prep",
  "boxed_delivery",
]);
const VALID_DIETS = new Set<DietTier>([
  "sattvic_veg",
  "high_protein_veg",
  "eggetarian",
  "nonveg_lean",
]);
const VALID_FOCUSES = new Set<AiOptimizationFocus>([
  "hit_set_cap",
  "max_protein_value",
  "family_growth",
  "batch_efficiency",
]);

function normalizePersonalMeals(value: number): 2 | 3 | 4 | 6 {
  if (value <= 2) return 2;
  if (value === 3) return 3;
  if (value <= 5) return 4;
  return 6;
}

function normalizeBatchMeals(value: number): 1 | 2 | 3 | 4 {
  if (value <= 1) return 1;
  if (value === 2) return 2;
  if (value === 3) return 3;
  return 4;
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const obj = (typeof err === "object" && err !== null ? err : {}) as {
    status?: number;
    statusCode?: number;
    body?: string;
    message?: string;
    error?: { error?: { message?: string; code?: string } };
    cause?: {
      statusCode?: number;
      body?: string;
      error?: { message?: string; code?: string };
    };
  };

  const rawStatus = obj.statusCode ?? obj.status ?? obj.cause?.statusCode ?? 500;
  const status =
    Number.isFinite(rawStatus) && rawStatus >= 400 && rawStatus < 600
      ? rawStatus
      : 500;

  let bodyMessage: string | undefined;
  const bodyStr = obj.body ?? obj.cause?.body;
  if (typeof bodyStr === "string" && bodyStr.trim()) {
    try {
      const parsed = JSON.parse(bodyStr) as {
        error?: { message?: string };
      };
      bodyMessage = parsed?.error?.message;
    } catch {
      bodyMessage = bodyStr;
    }
  }

  const nestedMessage =
    obj.error?.error?.message ?? obj.cause?.error?.message ?? bodyMessage;

  const message =
    nestedMessage ||
    (err instanceof Error && !err.message.includes('"httpMeta"')
      ? err.message
      : `AI service returned HTTP ${status}. Please check Settings > Secrets or retry shortly.`);

  return { status, message };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: NextRequest) {
  if (!validateSameOrigin(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 }
    );
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`ai-optimize:${ip}`, 15, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many optimization requests. Please wait ${limit.retryAfterSec} seconds.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return NextResponse.json(
      { error: "AI budget optimization is not currently configured on this server." },
      { status: 503 }
    );
  }

  const parsedBody = await parseSafeJsonBody<AiBudgetOptimizeRequest>(request, {
    maxBytes: 32 * 1024,
    maxDepth: 6,
  });
  if ("response" in parsedBody) {
    return parsedBody.response;
  }
  const body = parsedBody.data;

  if (!body || !VALID_BASES.has(body.planBase)) {
    return NextResponse.json(
      { error: "Invalid or missing planBase ('personal' | 'family' | 'batch')." },
      { status: 400 }
    );
  }

  const planBase = body.planBase;
  const countryId: OriginCountryId =
    body.countryId && COUNTRY_CURRENCY_MAP[body.countryId]
      ? body.countryId
      : "IN";
  const currencyCfg = COUNTRY_CURRENCY_MAP[countryId];
  const monthlyCapInr = Math.max(
    500,
    Math.min(2000000, Number(body.monthlyCapInr) || 10000)
  );
  const focus: AiOptimizationFocus = VALID_FOCUSES.has(body.focus)
    ? body.focus
    : "hit_set_cap";
  const userNote =
    typeof body.userNote === "string" ? body.userNote.trim().slice(0, 320) : "";

  const currentPersonal = body.personal;
  const syncedDietTarget =
    planBase === "personal" && body.syncedBalancedDiet
      ? body.syncedBalancedDiet
      : null;
  const VALID_STAGES = new Set<MemberLifeStage>(["kid", "teen", "adult", "senior"]);
  const VALID_GOALS = new Set<MemberGoal>(["balanced", "athletic", "fat_cut", "growth"]);
  const currentFamilyMembers: FamilyMember[] = Array.isArray(body.familyMembers)
    ? body.familyMembers
        .slice(0, 20)
        .filter((m): m is FamilyMember => Boolean(m && typeof m === "object"))
        .map((m, idx) => {
          const lifeStage: MemberLifeStage = VALID_STAGES.has(m.lifeStage) ? m.lifeStage : "adult";
          const dietTier: DietTier = VALID_DIETS.has(m.dietTier) ? m.dietTier : "sattvic_veg";
          const goal: MemberGoal = VALID_GOALS.has(m.goal) ? m.goal : "balanced";
          const normalized: FamilyMember = {
            id: typeof m.id === "string" && m.id.trim() ? m.id.trim().slice(0, 48) : `fam-${idx + 1}`,
            name: typeof m.name === "string" ? m.name.trim().slice(0, 64) : `Member ${idx + 1}`,
            lifeStage,
            dietTier,
            goal,
            addonIds: Array.isArray(m.addonIds)
              ? m.addonIds.filter((id): id is string => typeof id === "string").slice(0, 12)
              : [],
          };
          const bodyFixture = resolveMemberBodyFixture({
            ...normalized,
            age: m.age,
            gender: m.gender,
            heightCm: m.heightCm,
            weightKg: m.weightKg,
            activity: m.activity,
          });
          return { ...normalized, ...bodyFixture };
        })
    : [];
  const currentFamilyAddons = Array.isArray(body.familyHouseholdAddons)
    ? body.familyHouseholdAddons.filter((id): id is string => typeof id === "string").slice(0, 12)
    : [];
  const currentBatchSubgroups: BatchSubgroup[] = Array.isArray(
    body.batchSubgroups
  )
    ? body.batchSubgroups.slice(0, 20)
    : [];
  const currentBatchAddons = Array.isArray(body.batchAddons)
    ? body.batchAddons.filter((id): id is string => typeof id === "string").slice(0, 12)
    : [];

  const baselineCalc =
    planBase === "personal"
      ? calculatePersonalBudget(currentPersonal, syncedDietTarget)
      : planBase === "family"
        ? calculateFamilyBudget(
            currentFamilyMembers,
            body.familySourcing,
            currentFamilyAddons,
            countryId
          )
        : calculateBatchBudget({
            batchName: body.batchName || "Class / Batch Cohort",
            category: body.batchCategory,
            membersCount: body.batchMembersCount,
            mealsPerMemberPerDay: body.batchMealsPerDay,
            sourcingMode: body.batchSourcing,
            defaultDietTier: body.batchDefaultDiet,
            addonIds: currentBatchAddons,
            subgroups: currentBatchSubgroups,
          });

  const validScopedAddonIds = BUDGET_ADDONS.filter((a) =>
    a.scopes.includes(planBase)
  ).map((a) => a.id);

  const addonCatalogSummary = BUDGET_ADDONS.filter((a) =>
    a.scopes.includes(planBase)
  )
    .map(
      (a) =>
        `- ${a.id}: "${a.label}" (+${formatBudgetMoney(
          a.dailyInrPerPerson * 30,
          countryId
        )}/member/mo, +${a.proteinBonusG}g protein/d, +${a.kcalBonus} kcal/d)`
    )
    .join("\n");

  const sourcingSummary = (Object.keys(SOURCING_MODE_META) as SourcingMode[])
    .map(
      (s) =>
        `- ${s}: "${SOURCING_MODE_META[s].label}" (costFactor=${SOURCING_MODE_META[s].costFactor}, ${SOURCING_MODE_META[s].convenienceNote})`
    )
    .join("\n");

  const dietSummary = (Object.keys(DIET_TIER_META) as DietTier[])
    .map(
      (d) =>
        `- ${d}: "${DIET_TIER_META[d].label}" (${formatBudgetMoney(
          DIET_TIER_META[d].baseDailyInr,
          countryId
        )}/d base, ${DIET_TIER_META[d].baseProteinG}g protein/d, ${DIET_TIER_META[d].baseKcal} kcal/d)`
    )
    .join("\n");

  let planSpecificContext = "";
  if (planBase === "personal") {
    planSpecificContext = `
Current Personal Config:
- Diet Tier: ${DIET_TIER_META[currentPersonal.dietTier].label} (${currentPersonal.dietTier})
- Sourcing Mode: ${SOURCING_MODE_META[currentPersonal.sourcingMode].label} (${currentPersonal.sourcingMode})
- Body Goal: ${MEMBER_GOAL_META[currentPersonal.goal].label}
- Meals/day: ${currentPersonal.mealsPerDay} (allowed values: 2, 3, 4, 6)
- Active Add-ons: ${currentPersonal.addonIds.join(", ") || "none"}${
      syncedDietTarget
        ? `\n- Synced Balanced Diet Target: ${syncedDietTarget.targetKcal} kcal/day, ${syncedDietTarget.proteinG}g protein/day${
            syncedDietTarget.age ? `, age ${syncedDietTarget.age}` : ""
          }${syncedDietTarget.bmi ? `, BMI ${syncedDietTarget.bmi}` : ""}`
        : ""
    }`;
  } else if (planBase === "family") {
    const membersDesc = currentFamilyMembers
      .map((m) => {
        const evalRes = evaluateMemberNutrition(m, countryId);
        const topFoods = evalRes.nutrientRichFoods.slice(0, 3).map((f) => f.food).join(", ");
        return `  * ${m.name} (${LIFE_STAGE_META[m.lifeStage].label}, ${evalRes.fixture.age}y ${evalRes.fixture.gender}, ${evalRes.fixture.heightCm}cm/${evalRes.fixture.weightKg}kg, BMI ${evalRes.body.bmi.toFixed(1)} [${evalRes.body.bmiStatus}], needs ${evalRes.body.targetKcal}kcal/${evalRes.body.proteinG}gP, diet=${m.dietTier}, goal=${m.goal}, addons=${m.addonIds.join("+") || "none"}, priority foods: ${topFoods})`;
      })
      .join("\n");
    planSpecificContext = `
Current Family Config (${currentFamilyMembers.length} members, ${baselineCalc.bulkDiscountPct}% shared kitchen discount):
- Sourcing Mode: ${SOURCING_MODE_META[body.familySourcing].label} (${body.familySourcing})
- Shared Household Add-ons: ${currentFamilyAddons.join(", ") || "none"}
- Members:\n${membersDesc || "  * None yet"}`;
  } else {
    const groupsDesc = currentBatchSubgroups
      .map(
        (g) =>
          `  * ${g.label}: ${g.count} members (${LIFE_STAGE_META[g.lifeStage].label}, diet=${g.dietTier})`
      )
      .join("\n");
    planSpecificContext = `
Current Class / Batch Config (${body.batchMembersCount} members, ${baselineCalc.bulkDiscountPct}% volume discount):
- Batch Name: ${body.batchName}
- Category: ${BATCH_CATEGORY_META[body.batchCategory].label}
- Sourcing Mode: ${SOURCING_MODE_META[body.batchSourcing].label} (${body.batchSourcing})
- Default Diet Tier: ${body.batchDefaultDiet}
- Meals/Member/Day: ${body.batchMealsPerDay} (allowed values: 1, 2, 3, 4)
- Active Batch Add-ons: ${currentBatchAddons.join(", ") || "none"}
- Subgroups:\n${groupsDesc}`;
  }

  const promptInput = `Optimize the nutrition and grocery budget plan below based on the user's set monthly target cap.

Region & Currency: ${currencyCfg.countryName} (${currencyCfg.currencyCode})
Plan Base: ${planBase}
User's Set Monthly Target Budget Cap: ${formatBudgetMoney(monthlyCapInr, countryId)} (raw INR equivalent: ${Math.round(monthlyCapInr)})
Current Calculated Monthly Spend: ${formatBudgetMoney(baselineCalc.monthlyNetInr, countryId)} (raw INR equivalent: ${Math.round(baselineCalc.monthlyNetInr)})
Variance vs Set Cap: ${
    baselineCalc.monthlyNetInr <= monthlyCapInr
      ? `Under cap by ${formatBudgetMoney(monthlyCapInr - baselineCalc.monthlyNetInr, countryId)}`
      : `OVER CAP by ${formatBudgetMoney(baselineCalc.monthlyNetInr - monthlyCapInr, countryId)}`
  }
Current Daily Protein Output: ${baselineCalc.totalDailyProteinG}g across ${baselineCalc.headcount} member(s)
Current Daily Energy Output: ${baselineCalc.totalDailyKcal} kcal

Optimization Priority: ${AI_FOCUS_META[focus].label} — ${AI_FOCUS_META[focus].shortHint}
User Constraints / Preferences: ${userNote || "None specified; optimize naturally for clean nutrition, realistic local market staples, and staying within the set cap."}

${planSpecificContext}

Available Sourcing Modes (must pick one exact ID):
${sourcingSummary}

Available Diet Tiers (must pick one exact ID):
${dietSummary}

Available Add-On IDs for ${planBase} (only pick IDs from this list):
${addonCatalogSummary}`;

  const schema = {
    type: "object",
    properties: {
      strategyHeadline: {
        type: "string",
        description:
          "Crisp 6-11 word executive headline summarizing the optimized budget plan.",
      },
      strategySummary: {
        type: "string",
        description:
          "2-3 concise sentences explaining how this plan balances nutrition quality and the user's set monthly cap.",
      },
      projectedMonthlySavingsPct: {
        type: "integer",
        description:
          "Estimated percentage reduction (0 to 50) or optimization gain vs baseline.",
      },
      recommendedSourcingMode: {
        type: "string",
        enum: ["home_mandi", "hybrid_prep", "boxed_delivery"],
      },
      recommendedDietTier: {
        type: "string",
        enum: [
          "sattvic_veg",
          "high_protein_veg",
          "eggetarian",
          "nonveg_lean",
        ],
      },
      recommendedMealsPerDay: {
        type: "integer",
        description:
          planBase === "batch"
            ? "Recommended meals per member per day: must be 1, 2, 3, or 4."
            : "Recommended meals per day: for personal use 2, 3, 4, or 6; for family use 3.",
      },
      recommendedAddonIds: {
        type: "array",
        items: { type: "string" },
        description: `Subset of valid add-on IDs from: ${validScopedAddonIds.join(", ")}.`,
      },
      smartSwaps: {
        type: "array",
        items: {
          type: "object",
          properties: {
            replaceItem: { type: "string" },
            useInstead: { type: "string" },
            nutritionBenefit: { type: "string" },
            estimatedSavingsNote: { type: "string" },
          },
          required: [
            "replaceItem",
            "useInstead",
            "nutritionBenefit",
            "estimatedSavingsNote",
          ],
        },
        description:
          "3-4 concrete local food/ingredient/procurement swaps tailored to the user's country & currency.",
      },
      memberAdjustments: {
        type: "array",
        items: {
          type: "object",
          properties: {
            targetLabel: { type: "string" },
            changeSummary: { type: "string" },
            reason: { type: "string" },
          },
          required: ["targetLabel", "changeSummary", "reason"],
        },
        description:
          "2-3 targeted adjustments for the individual, specific family members, or batch subgroups.",
      },
      weeklyActionChecklist: {
        type: "array",
        items: { type: "string" },
        description:
          "3-5 concrete weekly procurement or prep steps to stay under budget.",
      },
    },
    required: [
      "strategyHeadline",
      "strategySummary",
      "projectedMonthlySavingsPct",
      "recommendedSourcingMode",
      "recommendedDietTier",
      "recommendedMealsPerDay",
      "recommendedAddonIds",
      "smartSwaps",
      "memberAdjustments",
      "weeklyActionChecklist",
    ],
  };

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });

    let interaction;
    let lastError: unknown;
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        interaction = await ai.interactions.create({
          model: "gemini-4-hydrogen",
          store: false,
          system_instruction:
            "You are an expert registered nutritionist and food procurement economist. Produce realistic, culturally appropriate grocery and meal-plan optimizations strictly calibrated to the user's set monthly budget cap, local currency, household/cohort structure, and dietary constraints. Only reference valid enum IDs provided in the prompt.",
          input: promptInput,
          generation_config: {
            thinking_level: "low",
          },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema,
          },
        });
        lastError = undefined;
        break;
      } catch (err) {
        lastError = err;
        const { status } = extractGeminiError(err);
        if ((status === 429 || status === 503) && attempt < maxAttempts) {
          await sleep(600 * attempt);
          continue;
        }
        throw err;
      }
    }

    if (!interaction && lastError) {
      throw lastError;
    }

    const rawText = interaction?.output_text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: "AI model returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as {
      strategyHeadline: string;
      strategySummary: string;
      projectedMonthlySavingsPct: number;
      recommendedSourcingMode: SourcingMode;
      recommendedDietTier: DietTier;
      recommendedMealsPerDay: number;
      recommendedAddonIds: string[];
      smartSwaps: AiBudgetOptimizationPlan["smartSwaps"];
      memberAdjustments: AiBudgetOptimizationPlan["memberAdjustments"];
      weeklyActionChecklist: string[];
    };

    const recSourcing: SourcingMode = VALID_SOURCING.has(
      parsed.recommendedSourcingMode
    )
      ? parsed.recommendedSourcingMode
      : "home_mandi";
    const recDiet: DietTier = VALID_DIETS.has(parsed.recommendedDietTier)
      ? parsed.recommendedDietTier
      : "sattvic_veg";
    const recMeals =
      planBase === "batch"
        ? normalizeBatchMeals(Number(parsed.recommendedMealsPerDay) || 2)
        : planBase === "personal"
          ? normalizePersonalMeals(Number(parsed.recommendedMealsPerDay) || 3)
          : 3;

    const validAddonSet = new Set(validScopedAddonIds);
    const recAddons = Array.isArray(parsed.recommendedAddonIds)
      ? Array.from(
          new Set(
            parsed.recommendedAddonIds.filter(
              (id) => typeof id === "string" && validAddonSet.has(id)
            )
          )
        )
      : [];

    // Compute exact deterministic calculator projection from recommended knobs
    let projectedCalc;
    if (planBase === "personal") {
      projectedCalc = calculatePersonalBudget(
        {
          ...currentPersonal,
          sourcingMode: recSourcing,
          dietTier: recDiet,
          mealsPerDay: recMeals as 2 | 3 | 4 | 6,
          addonIds: recAddons,
        },
        syncedDietTarget
      );
    } else if (planBase === "family") {
      const householdAllowed = new Set([
        "nuts_seeds",
        "electrolytes",
        "delivery_logistics",
      ]);
      const projectedHouseholdAddons = recAddons.filter((id) =>
        householdAllowed.has(id)
      );
      const projectedMembers = currentFamilyMembers.map((m) => ({
        ...m,
        dietTier: m.lifeStage === "adult" ? recDiet : m.dietTier,
        addonIds: m.addonIds.filter((id) => recAddons.includes(id)),
      }));
      projectedCalc = calculateFamilyBudget(
        projectedMembers,
        recSourcing,
        projectedHouseholdAddons,
        countryId
      );
    } else {
      const projectedSubgroups = currentBatchSubgroups.map((g, idx) =>
        idx === 0 ? { ...g, dietTier: recDiet } : g
      );
      projectedCalc = calculateBatchBudget({
        batchName: body.batchName || "Class / Batch Cohort",
        category: body.batchCategory,
        membersCount: body.batchMembersCount,
        mealsPerMemberPerDay: recMeals as 1 | 2 | 3 | 4,
        sourcingMode: recSourcing,
        defaultDietTier: recDiet,
        addonIds: recAddons,
        subgroups: projectedSubgroups,
      });
    }

    const actualSavingsPct =
      baselineCalc.monthlyNetInr > 0
        ? Math.max(
            0,
            Math.round(
              ((baselineCalc.monthlyNetInr - projectedCalc.monthlyNetInr) /
                baselineCalc.monthlyNetInr) *
                100
            )
          )
        : Math.max(
            0,
            Math.min(50, Math.round(parsed.projectedMonthlySavingsPct || 0))
          );

    const result: AiBudgetOptimizationPlan = {
      strategyHeadline:
        parsed.strategyHeadline || "Budget-Aligned Nutrition Optimization Plan",
      strategySummary:
        parsed.strategySummary ||
        "Adjusted sourcing mode, diet composition, and add-ons to align nutrition quality with your set monthly budget cap.",
      projectedMonthlySavingsPct: actualSavingsPct,
      fitsTargetCap: projectedCalc.monthlyNetInr <= monthlyCapInr,
      recommendedSourcingMode: recSourcing,
      recommendedDietTier: recDiet,
      recommendedMealsPerDay: recMeals,
      recommendedAddonIds: recAddons,
      smartSwaps: Array.isArray(parsed.smartSwaps)
        ? parsed.smartSwaps.slice(0, 5)
        : [],
      memberAdjustments: Array.isArray(parsed.memberAdjustments)
        ? parsed.memberAdjustments.slice(0, 5)
        : [],
      weeklyActionChecklist: Array.isArray(parsed.weeklyActionChecklist)
        ? parsed.weeklyActionChecklist.slice(0, 6)
        : [],
      baselineMonthlyInr: baselineCalc.monthlyNetInr,
      projectedMonthlyInr: projectedCalc.monthlyNetInr,
      projectedDailyProteinG: projectedCalc.totalDailyProteinG,
      projectedDailyKcal: projectedCalc.totalDailyKcal,
      projectedCalc,
    };

    return NextResponse.json(result, { status: 200 });
  } catch (err: unknown) {
    const { status } = extractGeminiError(err);
    const safeStatus = status === 429 ? 429 : status >= 500 ? 502 : 400;
    const publicMsg =
      safeStatus === 429
        ? "Optimization service is busy. Please retry shortly."
        : "Unable to generate an optimized budget plan right now. Please try again.";
    return safeErrorResponse("ai-optimize", err, publicMsg, safeStatus);
  }
}

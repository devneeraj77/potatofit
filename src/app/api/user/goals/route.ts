import { NextRequest, NextResponse } from "next/server";
import { parseSafeJsonBody, requireSession, safeErrorResponse } from "@/lib/auth-guards";
import { getSupabaseProfile, saveDailyGoalsToSupabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const auth = await requireSession(request);
  if ("response" in auth) return auth.response;

  try {
    const profile = await getSupabaseProfile(auth.context.email);

    return NextResponse.json({
      success: true,
      target_calories: profile?.target_calories || 850,
      target_water_liters: profile?.target_water_liters || 3.0,
      source: "supabase",
    });
  } catch (err: unknown) {
    return safeErrorResponse("user-goals-get", err, "Failed to load goals.");
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireSession(request, { checkOrigin: true });
  if ("response" in auth) return auth.response;

  const parsed = await parseSafeJsonBody<{
    target_calories?: unknown;
    target_water_liters?: unknown;
  }>(request, { maxBytes: 8 * 1024, maxDepth: 3 });
  if ("response" in parsed) return parsed.response;

  try {
    const body = parsed.data;
    const targetCalories = Number(body.target_calories);
    const targetWater = Number(body.target_water_liters);

    if (
      !Number.isFinite(targetCalories) ||
      !Number.isFinite(targetWater) ||
      targetCalories < 100 ||
      targetCalories > 8000 ||
      targetWater < 0.5 ||
      targetWater > 12
    ) {
      return NextResponse.json(
        {
          error:
            "Target calories must be between 100 and 8,000 kcal, and water between 0.5 and 12 liters.",
        },
        { status: 400 }
      );
    }

    const updatedProfile = await saveDailyGoalsToSupabase(auth.context.email, {
      target_calories: targetCalories,
      target_water_liters: targetWater,
    });

    return NextResponse.json({
      success: true,
      message: "Daily goals saved.",
      target_calories: updatedProfile.target_calories,
      target_water_liters: updatedProfile.target_water_liters,
      source: "supabase",
    });
  } catch (err: unknown) {
    return safeErrorResponse("user-goals-post", err, "Failed to save goals.");
  }
}

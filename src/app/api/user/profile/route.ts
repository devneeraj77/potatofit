import { NextRequest, NextResponse } from "next/server";
import { parseSafeJsonBody, requireSession, safeErrorResponse } from "@/lib/auth-guards";
import { getSupabaseProfile, syncAuthUserToSupabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const auth = await requireSession(request);
  if ("response" in auth) return auth.response;

  try {
    const profile = await getSupabaseProfile(auth.context.email);

    return NextResponse.json({
      success: true,
      provider: "supabase",
      profile: profile || {
        id: auth.context.id,
        email: auth.context.email,
        full_name: auth.context.name,
        level: "Level 4 Mover",
        streak_days: 14,
      },
    });
  } catch (err: unknown) {
    return safeErrorResponse("user-profile-get", err, "Failed to load profile.");
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireSession(request, { checkOrigin: true });
  if ("response" in auth) return auth.response;

  const parsed = await parseSafeJsonBody<{ full_name?: unknown }>(request, {
    maxBytes: 8 * 1024,
    maxDepth: 3,
  });
  if ("response" in parsed) return parsed.response;

  try {
    const body = parsed.data;
    const cleanName =
      typeof body.full_name === "string" && body.full_name.trim().length >= 2
        ? body.full_name.trim().slice(0, 60)
        : auth.context.name;

    const updated = await syncAuthUserToSupabase({
      id: auth.context.id,
      email: auth.context.email,
      name: cleanName,
    });

    return NextResponse.json({
      success: true,
      provider: "supabase",
      profile: updated,
    });
  } catch (err: unknown) {
    return safeErrorResponse("user-profile-post", err, "Failed to update profile.");
  }
}

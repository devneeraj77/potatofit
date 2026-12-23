import { NextRequest, NextResponse } from "next/server";
import { registerAthleteUser } from "@/lib/user-store";
import { getAdminByEmailAsync } from "@/lib/admin-store";
import { checkRateLimit, getClientIp, parseSafeJsonBody, validateSameOrigin } from "@/lib/auth-guards";
import { validateEmailAddress } from "@/lib/password-crypto";

export async function POST(request: NextRequest) {
  if (!validateSameOrigin(request)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403 }
    );
  }

  const ip = getClientIp(request);
  const ipLimit = checkRateLimit(`signup:ip:${ip}`, 12, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Too many sign-up attempts. Please wait ${ipLimit.retryAfterSec} seconds and try again.`,
      },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
    );
  }

  const parsedBody = await parseSafeJsonBody<Record<string, unknown>>(request, {
    maxBytes: 8 * 1024,
    maxDepth: 3,
  });
  if ("response" in parsedBody) {
    return parsedBody.response;
  }
  const body = parsedBody.data;

  const emailCheck = validateEmailAddress(body.email);
  if (!emailCheck.valid) {
    return NextResponse.json(
      { success: false, error: emailCheck.error },
      { status: 400 }
    );
  }

  // Prevent registering an account with a reserved admin email (without leaking admin status)
  if (await getAdminByEmailAsync(emailCheck.normalized)) {
    return NextResponse.json(
      {
        success: false,
        error: "An account with this email already exists. Please log in instead.",
      },
      { status: 409 }
    );
  }

  // Never trust role or privilege flags from client payload
  const result = registerAthleteUser({
    name: body.name,
    email: emailCheck.normalized,
    password: body.password,
  });

  if (!result.success || !result.user) {
    return NextResponse.json(
      { success: false, error: result.error || "Unable to create account." },
      { status: result.status || 400 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      user: result.user,
    },
    { status: 201 }
  );
}

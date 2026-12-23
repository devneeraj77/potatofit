import { NextRequest, NextResponse } from "next/server";
import {
  claimInitialAdminPasswordAsync,
  isAdminBootstrapOpenAsync,
} from "@/lib/admin-store";
import { checkRateLimit, getClientIp, parseSafeJsonBody, validateSameOrigin } from "@/lib/auth-guards";

export async function GET() {
  return NextResponse.json({
    setupRequired: await isAdminBootstrapOpenAsync(),
  });
}

export async function POST(request: NextRequest) {
  if (!validateSameOrigin(request)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403 }
    );
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`admin-setup:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many attempts. Please try again later." },
      { status: 429 }
    );
  }

  if (!(await isAdminBootstrapOpenAsync())) {
    return NextResponse.json(
      { success: false, error: "Initial setup is already completed." },
      { status: 403 }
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

  const result = await claimInitialAdminPasswordAsync({
    email: body.email,
    password: body.password,
  });

  if (!result.success) {
    return NextResponse.json(
      { success: false, error: result.error || "Unable to complete setup." },
      { status: result.status || 400 }
    );
  }

  return NextResponse.json({
    success: true,
    neonSynced: result.neonSynced,
    message: "Administrator password configured. You may now sign in.",
  });
}

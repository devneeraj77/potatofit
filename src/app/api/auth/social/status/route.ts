import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  getProviderEnvStatus,
  getSocialRedirectUri,
  getSocialSession,
} from "@/lib/social-oauth";

export async function GET(request: NextRequest) {
  const sessionId = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = getSocialSession(sessionId);

  return NextResponse.json({
    connected: Boolean(session),
    provider: session?.provider ?? null,
    user: session?.user ?? null,
    configuredProviders: getProviderEnvStatus(),
    callbackUrl: getSocialRedirectUri(),
  });
}

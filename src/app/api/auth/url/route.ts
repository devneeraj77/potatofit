import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAppUrl } from "@/lib/social-oauth";
import { checkRateLimit, getClientIp } from "@/lib/auth-guards";

const ALLOWED_WEARABLES = new Set(["strava", "googlefit", "applehealth"]);

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`wearable-url:${ip}`, 20, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const provider = (new URL(req.url).searchParams.get("provider") || "").trim().toLowerCase();
  if (!ALLOWED_WEARABLES.has(provider)) {
    return NextResponse.json(
      { error: "Unsupported wearable provider." },
      { status: 400 }
    );
  }

  const canonicalOrigin = getAppUrl();
  const redirectUri = `${canonicalOrigin}/auth/callback`;
  const state = crypto.randomBytes(24).toString("hex");

  let authUrl = "";

  if (provider === "strava") {
    const clientId = process.env.STRAVA_CLIENT_ID?.trim();
    if (!clientId) {
      return NextResponse.json(
        { error: "Strava integration is not configured on this server." },
        { status: 503 }
      );
    }
    const params = new URLSearchParams({
      client_id: clientId,
      response_type: "code",
      redirect_uri: redirectUri,
      approval_prompt: "auto",
      scope: "read,activity:read_all",
      state,
    });
    authUrl = `https://www.strava.com/oauth/authorize?${params.toString()}`;
  } else if (provider === "googlefit") {
    const clientId = process.env.GOOGLE_FIT_CLIENT_ID?.trim();
    if (!clientId) {
      return NextResponse.json(
        { error: "Google Fit integration is not configured on this server." },
        { status: 503 }
      );
    }
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope:
        "https://www.googleapis.com/auth/fitness.activity.read https://www.googleapis.com/auth/fitness.heart_rate.read https://www.googleapis.com/auth/fitness.sleep.read",
      access_type: "offline",
      prompt: "consent",
      state,
    });
    authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  } else if (provider === "applehealth") {
    const clientId = process.env.APPLE_HEALTH_CLIENT_ID?.trim();
    if (!clientId) {
      return NextResponse.json(
        { error: "Apple Health integration is not configured on this server." },
        { status: 503 }
      );
    }
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "name email",
      response_mode: "form_post",
      state,
    });
    authUrl = `https://appleid.apple.com/auth/authorize?${params.toString()}`;
  }

  const response = NextResponse.json({ url: authUrl, redirectUri, provider });
  response.cookies.set("wearable_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/auth/callback",
    maxAge: 600,
  });
  return response;
}

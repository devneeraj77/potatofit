import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SOCIAL_CALLBACK_PATH,
  STATE_COOKIE_NAME,
  consumeSocialOAuthState,
  exchangeCodeAndFetchProfile,
  renderSocialOAuthCallbackHtml,
  saveSocialSession,
} from "@/lib/social-oauth";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code") ?? undefined;
  const state = request.nextUrl.searchParams.get("state") ?? undefined;
  const error =
    request.nextUrl.searchParams.get("error_description") ??
    request.nextUrl.searchParams.get("error") ??
    undefined;
  const stateNonce = request.cookies.get(STATE_COOKIE_NAME)?.value;

  const clearStateCookie = (resp: NextResponse) => {
    resp.cookies.set(STATE_COOKIE_NAME, "", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: SOCIAL_CALLBACK_PATH,
      maxAge: 0,
    });
    return resp;
  };

  const verifiedState = consumeSocialOAuthState(state, stateNonce);

  if (error || !code || !verifiedState) {
    const message = error || "Invalid or expired OAuth state. Please try again.";
    return clearStateCookie(
      new NextResponse(
        renderSocialOAuthCallbackHtml(false, verifiedState?.provider, message),
        {
          status: 400,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }
      )
    );
  }

  try {
    const { accessToken, user } = await exchangeCodeAndFetchProfile(
      verifiedState.provider,
      code,
      verifiedState.codeVerifier
    );

    const sessionId = crypto.randomBytes(32).toString("hex");
    saveSocialSession(sessionId, verifiedState.provider, accessToken, user);

    const response = new NextResponse(
      renderSocialOAuthCallbackHtml(true, verifiedState.provider),
      {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }
    );

    response.cookies.set(SESSION_COOKIE_NAME, sessionId, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return clearStateCookie(response);
  } catch (err) {
    console.error(`[Social OAuth ${verifiedState.provider}] callback error:`, err);
    const errMsg =
      err instanceof Error ? err.message : "Authentication could not be completed.";
    return clearStateCookie(
      new NextResponse(
        renderSocialOAuthCallbackHtml(false, verifiedState.provider, errMsg),
        {
          status: 500,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }
      )
    );
  }
}

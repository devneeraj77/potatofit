import { NextRequest, NextResponse } from "next/server";
import {
  SOCIAL_CALLBACK_PATH,
  STATE_COOKIE_NAME,
  buildProviderAuthorizeUrl,
  getSocialRedirectUri,
  isValidSocialProvider,
} from "@/lib/social-oauth";

export async function GET(request: NextRequest) {
  const provider = request.nextUrl.searchParams.get("provider");

  if (!isValidSocialProvider(provider)) {
    return NextResponse.json(
      { error: "Unsupported provider. Use google, facebook, or x." },
      { status: 400 }
    );
  }

  const result = buildProviderAuthorizeUrl(provider);

  if ("error" in result) {
    return NextResponse.json(
      {
        error: result.error,
        missingEnv: result.missingEnv,
        redirectUri: getSocialRedirectUri(),
      },
      { status: 400 }
    );
  }

  const response = NextResponse.json({
    url: result.url,
    provider,
  });

  response.cookies.set(STATE_COOKIE_NAME, result.nonce, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: SOCIAL_CALLBACK_PATH,
    maxAge: 600,
  });

  return response;
}

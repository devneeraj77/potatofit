import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  deleteSocialSession,
  isAllowedRequestOrigin,
} from "@/lib/social-oauth";

export async function POST(request: NextRequest) {
  const originHeader = request.headers.get("origin") ?? undefined;
  if (!isAllowedRequestOrigin(originHeader)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const sessionId = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  deleteSocialSession(sessionId);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    maxAge: 0,
  });

  return response;
}

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getAdminByEmailAsync, type AdminUser } from "./admin-store";

export interface AuthenticatedContext {
  id: string;
  email: string;
  name: string;
  role: string;
  isAdmin: boolean;
  adminRecord: AdminUser | null;
}

const globalRateStore = globalThis as typeof globalThis & {
  __uchitatvamRateLimits?: Map<string, number[]>;
};

const rateLimitMap = (globalRateStore.__uchitatvamRateLimits ??= new Map());

/**
 * Lightweight sliding-window rate limiter to mitigate brute-force login & signup spam.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - windowMs;
  const existing = rateLimitMap.get(key) || [];
  const active = existing.filter((ts: number) => ts > windowStart);

  if (active.length >= maxRequests) {
    const oldest = active[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateLimitMap.set(key, active);
    return { allowed: false, retryAfterSec };
  }

  active.push(now);
  rateLimitMap.set(key, active);

  // Prevent unbounded growth
  if (rateLimitMap.size > 5000) {
    const firstKey = rateLimitMap.keys().next().value;
    if (firstKey) rateLimitMap.delete(firstKey);
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "unknown";
}

/**
 * Same-origin CSRF check for cookie-authenticated mutating routes.
 */
export function validateSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const secFetchSite = request.headers.get("sec-fetch-site");
  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0].trim() ||
    request.headers.get("host")?.split(",")[0].trim();

  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (host && originHost === host) return true;

      if (process.env.APP_URL) {
        const appHost = new URL(process.env.APP_URL).host;
        if (originHost === appHost) return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  return true;
}

/**
 * Prevents open redirects by allowing only relative same-site paths.
 */
export function safeRedirectPath(raw: string | null | undefined, fallback = "/dashboard"): string {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  // Never bounce users into API endpoints
  if (trimmed.startsWith("/api/")) {
    return fallback;
  }
  return trimmed;
}

function getJsonDepth(value: unknown, currentDepth = 0, maxDepth = 8): number {
  if (currentDepth > maxDepth) return currentDepth;
  if (value === null || typeof value !== "object") return currentDepth;
  if (Array.isArray(value)) {
    let deepest = currentDepth + 1;
    for (const item of value) {
      deepest = Math.max(deepest, getJsonDepth(item, currentDepth + 1, maxDepth));
      if (deepest > maxDepth) return deepest;
    }
    return deepest;
  }
  let deepest = currentDepth + 1;
  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") {
      return maxDepth + 1;
    }
    deepest = Math.max(
      deepest,
      getJsonDepth((value as Record<string, unknown>)[key], currentDepth + 1, maxDepth)
    );
    if (deepest > maxDepth) return deepest;
  }
  return deepest;
}

/**
 * Parses JSON request bodies fail-closed with byte-size limit, UTF-8 check,
 * prototype-pollution key rejection, and maximum nesting depth enforcement.
 */
export async function parseSafeJsonBody<T = Record<string, unknown>>(
  request: NextRequest,
  options?: { maxBytes?: number; maxDepth?: number; requireObject?: boolean }
): Promise<{ data: T } | { response: NextResponse }> {
  const maxBytes = options?.maxBytes ?? 64 * 1024;
  const maxDepth = options?.maxDepth ?? 8;
  const requireObject = options?.requireObject ?? true;

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > maxBytes) {
      return {
        response: NextResponse.json(
          { success: false, error: "Request payload exceeds maximum allowed size." },
          { status: 413 }
        ),
      };
    }
  }

  let rawBuffer: ArrayBuffer;
  try {
    rawBuffer = await request.arrayBuffer();
  } catch {
    return {
      response: NextResponse.json(
        { success: false, error: "Unable to read request body." },
        { status: 400 }
      ),
    };
  }

  if (rawBuffer.byteLength > maxBytes) {
    return {
      response: NextResponse.json(
        { success: false, error: "Request payload exceeds maximum allowed size." },
        { status: 413 }
      ),
    };
  }

  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(rawBuffer);
  } catch {
    return {
      response: NextResponse.json(
        { success: false, error: "Request body must be valid UTF-8." },
        { status: 400 }
      ),
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return {
      response: NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      ),
    };
  }

  if (requireObject && (parsed === null || typeof parsed !== "object" || Array.isArray(parsed))) {
    return {
      response: NextResponse.json(
        { success: false, error: "Request body must be a JSON object." },
        { status: 400 }
      ),
    };
  }

  if (getJsonDepth(parsed, 0, maxDepth) > maxDepth) {
    return {
      response: NextResponse.json(
        { success: false, error: "Invalid or overly nested JSON payload." },
        { status: 400 }
      ),
    };
  }

  return { data: parsed as T };
}

/**
 * Picks only explicitly allowlisted keys from an untrusted object (prevents mass assignment).
 */
export function pickAllowedKeys<T extends Record<string, unknown>>(
  source: unknown,
  allowedKeys: readonly string[]
): Partial<T> {
  if (!source || typeof source !== "object" || Array.isArray(source)) {
    return {};
  }
  const src = source as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(src, key) && src[key] !== undefined) {
      out[key] = src[key];
    }
  }
  return out as Partial<T>;
}

/**
 * Checks that an external URL uses safe http/https protocols and blocks loopback/private IPv4 targets.
 */
export function isSafeHttpUrl(raw: unknown): boolean {
  if (typeof raw !== "string" || !raw.trim() || raw.length > 2048) return false;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    const host = u.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.endsWith(".local") ||
      host === "::1" ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      /^0\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function safeErrorResponse(
  logTag: string,
  error: unknown,
  publicMessage = "An unexpected error occurred.",
  status = 500
): NextResponse {
  console.error(`[${logTag}]`, error instanceof Error ? error.message : "Unknown error");
  return NextResponse.json({ success: false, error: publicMessage }, { status });
}

export async function getAuthenticatedContext(): Promise<AuthenticatedContext | null> {
  const session = await auth();
  if (!session?.user?.email) {
    return null;
  }

  const email = session.user.email.trim().toLowerCase();
  const adminRecord = await getAdminByEmailAsync(email);
  const activeAdmin = adminRecord && adminRecord.status === "active" ? adminRecord : null;

  return {
    id: session.user.id || `usr_${email}`,
    email,
    name: session.user.name || email.split("@")[0],
    role: activeAdmin ? activeAdmin.role : "athlete",
    isAdmin: Boolean(activeAdmin),
    adminRecord: activeAdmin,
  };
}

export async function requireSession(
  request?: NextRequest,
  options?: { checkOrigin?: boolean }
): Promise<{ context: AuthenticatedContext } | { response: NextResponse }> {
  if (request && options?.checkOrigin && !validateSameOrigin(request)) {
    return {
      response: NextResponse.json(
        { success: false, error: "Invalid request origin." },
        { status: 403 }
      ),
    };
  }

  const context = await getAuthenticatedContext();
  if (!context) {
    return {
      response: NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  return { context };
}

export async function requireAdmin(
  request?: NextRequest,
  options?: { superAdminOnly?: boolean; checkOrigin?: boolean }
): Promise<{ context: AuthenticatedContext } | { response: NextResponse }> {
  const authResult = await requireSession(request, { checkOrigin: options?.checkOrigin });
  if ("response" in authResult) {
    return authResult;
  }

  if (!authResult.context.isAdmin) {
    return {
      response: NextResponse.json(
        { success: false, error: "Forbidden." },
        { status: 403 }
      ),
    };
  }

  if (options?.superAdminOnly && authResult.context.role !== "super_admin") {
    return {
      response: NextResponse.json(
        { success: false, error: "Super admin privileges required." },
        { status: 403 }
      ),
    };
  }

  return authResult;
}

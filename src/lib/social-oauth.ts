import crypto from "node:crypto";

export type SocialOAuthProvider = "google" | "facebook" | "x";

export interface SocialAuthUser {
  id: string;
  name: string;
  email: string;
  image?: string;
  handle?: string;
  provider: SocialOAuthProvider;
}

interface PendingStateEntry {
  provider: SocialOAuthProvider;
  nonceHash: string;
  codeVerifier?: string;
  expiresAt: number;
}

interface SessionEntry {
  provider: SocialOAuthProvider;
  accessToken: string;
  user: SocialAuthUser;
  expiresAt: number;
}

const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PENDING_STATES = 1000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_SESSIONS = 5000;

export const SOCIAL_CALLBACK_PATH = "/auth/social-callback";
export const STATE_COOKIE_NAME = "oauth_state_nonce";
export const SESSION_COOKIE_NAME = "oauth_session";

const globalStore = globalThis as typeof globalThis & {
  __socialOAuthPendingStates?: Map<string, PendingStateEntry>;
  __socialOAuthSessions?: Map<string, SessionEntry>;
};

const pendingStates = (globalStore.__socialOAuthPendingStates ??= new Map());
const sessions = (globalStore.__socialOAuthSessions ??= new Map());

export function isValidSocialProvider(value: string | null | undefined): value is SocialOAuthProvider {
  return value === "google" || value === "facebook" || value === "x";
}

export function getAppUrl(): string {
  const raw = process.env["APP_URL"] || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export function getExpectedOrigin(): string {
  return new URL(getAppUrl()).origin;
}

export function isAllowedRequestOrigin(originHeader: string | undefined): boolean {
  return Boolean(originHeader && originHeader === getExpectedOrigin());
}

export function getSocialRedirectUri(): string {
  return `${getAppUrl()}${SOCIAL_CALLBACK_PATH}`;
}

export function getProviderEnvStatus(): Record<SocialOAuthProvider, boolean> {
  return {
    google: Boolean(process.env["GOOGLE_CLIENT_ID"] && process.env["GOOGLE_CLIENT_SECRET"]),
    facebook: Boolean(process.env["FACEBOOK_CLIENT_ID"] && process.env["FACEBOOK_CLIENT_SECRET"]),
    // X supports both confidential (client_id + client_secret) and public PKCE (client_id) OAuth 2.0 apps
    x: Boolean(process.env["X_CLIENT_ID"]),
  };
}

export function getProviderEnvVars(provider: SocialOAuthProvider): {
  clientIdEnv: string;
  clientSecretEnv: string;
  clientId: string;
  clientSecret: string;
  label: string;
} {
  switch (provider) {
    case "google":
      return {
        clientIdEnv: "GOOGLE_CLIENT_ID",
        clientSecretEnv: "GOOGLE_CLIENT_SECRET",
        clientId: (process.env["GOOGLE_CLIENT_ID"] || "").trim(),
        clientSecret: (process.env["GOOGLE_CLIENT_SECRET"] || "").trim(),
        label: "Google",
      };
    case "facebook":
      return {
        clientIdEnv: "FACEBOOK_CLIENT_ID",
        clientSecretEnv: "FACEBOOK_CLIENT_SECRET",
        clientId: (process.env["FACEBOOK_CLIENT_ID"] || "").trim(),
        clientSecret: (process.env["FACEBOOK_CLIENT_SECRET"] || "").trim(),
        label: "Facebook",
      };
    case "x":
      return {
        clientIdEnv: "X_CLIENT_ID",
        clientSecretEnv: "X_CLIENT_SECRET",
        clientId: (process.env["X_CLIENT_ID"] || "").trim(),
        clientSecret: (process.env["X_CLIENT_SECRET"] || "").trim(),
        label: "X",
      };
  }
}

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

function sha256Base64Url(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("base64url");
}

function sanitizeImageUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string" || !raw.trim()) return undefined;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function createSocialOAuthState(
  provider: SocialOAuthProvider,
  usePkce: boolean
): {
  state: string;
  nonce: string;
  codeChallenge?: string;
} {
  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (entry.expiresAt <= now) pendingStates.delete(key);
  }
  while (pendingStates.size >= MAX_PENDING_STATES) {
    const oldestKey = pendingStates.keys().next().value;
    if (!oldestKey) break;
    pendingStates.delete(oldestKey);
  }

  const state = crypto.randomBytes(32).toString("hex");
  const nonce = crypto.randomBytes(32).toString("hex");
  const codeVerifier = usePkce ? crypto.randomBytes(32).toString("base64url") : undefined;
  const codeChallenge = codeVerifier ? sha256Base64Url(codeVerifier) : undefined;

  pendingStates.set(state, {
    provider,
    nonceHash: sha256Hex(nonce),
    codeVerifier,
    expiresAt: now + STATE_TTL_MS,
  });

  return { state, nonce, codeChallenge };
}

export function consumeSocialOAuthState(
  incomingState: string | undefined,
  cookieNonce: string | undefined
): { provider: SocialOAuthProvider; codeVerifier?: string } | null {
  if (!incomingState || !cookieNonce) return null;
  const entry = pendingStates.get(incomingState);
  if (!entry) return null;
  pendingStates.delete(incomingState); // Single-use
  if (entry.expiresAt <= Date.now()) return null;

  const expectedBuf = Buffer.from(entry.nonceHash, "utf8");
  const actualBuf = Buffer.from(sha256Hex(cookieNonce), "utf8");
  if (
    expectedBuf.length !== actualBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, actualBuf)
  ) {
    return null;
  }

  return {
    provider: entry.provider,
    codeVerifier: entry.codeVerifier,
  };
}

export function buildProviderAuthorizeUrl(provider: SocialOAuthProvider): {
  url: string;
  nonce: string;
} | { error: string; missingEnv: string[] } {
  const cfg = getProviderEnvVars(provider);
  const missingEnv: string[] = [];

  if (!cfg.clientId) missingEnv.push(cfg.clientIdEnv);
  // Google and Facebook always require client_secret for server-side code exchange
  if (provider !== "x" && !cfg.clientSecret) {
    missingEnv.push(cfg.clientSecretEnv);
  }

  if (missingEnv.length > 0) {
    return {
      error: `${cfg.label} login is not configured yet. Add ${missingEnv.join(" and ")} in Settings > Secrets.`,
      missingEnv,
    };
  }

  const redirectUri = getSocialRedirectUri();

  if (provider === "google") {
    const { state, nonce, codeChallenge } = createSocialOAuthState("google", true);
    const params = new URLSearchParams({
      client_id: cfg.clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      code_challenge: codeChallenge || "",
      code_challenge_method: "S256",
      access_type: "online",
      prompt: "select_account",
    });
    return {
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
      nonce,
    };
  }

  if (provider === "facebook") {
    const { state, nonce } = createSocialOAuthState("facebook", false);
    const params = new URLSearchParams({
      client_id: cfg.clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "public_profile,email",
      state,
    });
    return {
      url: `https://www.facebook.com/v20.0/dialog/oauth?${params.toString()}`,
      nonce,
    };
  }

  // X (OAuth 2.0 with PKCE S256 required)
  const { state, nonce, codeChallenge } = createSocialOAuthState("x", true);
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "users.read tweet.read",
    state,
    code_challenge: codeChallenge || "",
    code_challenge_method: "S256",
  });
  return {
    url: `https://x.com/i/oauth2/authorize?${params.toString()}`,
    nonce,
  };
}

export async function exchangeCodeAndFetchProfile(
  provider: SocialOAuthProvider,
  code: string,
  codeVerifier?: string
): Promise<{ accessToken: string; user: SocialAuthUser }> {
  const cfg = getProviderEnvVars(provider);
  const redirectUri = getSocialRedirectUri();

  if (provider === "google") {
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      code,
      redirect_uri: redirectUri,
    });
    if (codeVerifier) body.set("code_verifier", codeVerifier);

    const tokenResp = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });

    const tokenData = (await tokenResp.json().catch(() => ({}))) as {
      access_token?: string;
      error?: string;
      error_description?: string;
    };

    if (!tokenResp.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || tokenData.error || "Google token exchange failed");
    }

    const profileResp = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = (await profileResp.json().catch(() => ({}))) as {
      sub?: string;
      name?: string;
      email?: string;
      picture?: string;
    };

    if (!profileResp.ok || !profile.sub) {
      throw new Error("Could not load Google user profile");
    }

    return {
      accessToken: tokenData.access_token,
      user: {
        id: `google-${profile.sub}`,
        name: profile.name || profile.email?.split("@")[0] || "Google Athlete",
        email: (profile.email || `google-${profile.sub}@users.uchitatvam.app`).toLowerCase(),
        image: sanitizeImageUrl(profile.picture),
        provider: "google",
      },
    };
  }

  if (provider === "facebook") {
    const body = new URLSearchParams({
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      code,
      redirect_uri: redirectUri,
    });

    const tokenResp = await fetch("https://graph.facebook.com/v20.0/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });

    const tokenData = (await tokenResp.json().catch(() => ({}))) as {
      access_token?: string;
      error?: { message?: string };
    };

    if (!tokenResp.ok || !tokenData.access_token) {
      throw new Error(tokenData.error?.message || "Facebook token exchange failed");
    }

    const profileResp = await fetch(
      "https://graph.facebook.com/v20.0/me?fields=id,name,email,picture.type(large)",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );
    const profile = (await profileResp.json().catch(() => ({}))) as {
      id?: string;
      name?: string;
      email?: string;
      picture?: { data?: { url?: string } };
    };

    if (!profileResp.ok || !profile.id) {
      throw new Error("Could not load Facebook user profile");
    }

    return {
      accessToken: tokenData.access_token,
      user: {
        id: `facebook-${profile.id}`,
        name: profile.name || "Facebook Athlete",
        email: (profile.email || `fb-${profile.id}@users.uchitatvam.app`).toLowerCase(),
        image: sanitizeImageUrl(profile.picture?.data?.url),
        provider: "facebook",
      },
    };
  }

  // X (OAuth 2.0)
  const xHeaders: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/x-www-form-urlencoded",
  };
  const xBody = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier || "",
  });

  if (cfg.clientSecret) {
    const basic = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`, "utf8").toString("base64");
    xHeaders["Authorization"] = `Basic ${basic}`;
  } else {
    xBody.set("client_id", cfg.clientId);
  }

  const tokenResp = await fetch("https://api.x.com/2/oauth2/token", {
    method: "POST",
    headers: xHeaders,
    body: xBody,
  });

  const tokenData = (await tokenResp.json().catch(() => ({}))) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  if (!tokenResp.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || tokenData.error || "X token exchange failed");
  }

  const profileResp = await fetch(
    "https://api.x.com/2/users/me?user.fields=profile_image_url,username,name",
    {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    }
  );
  const profileJson = (await profileResp.json().catch(() => ({}))) as {
    data?: {
      id?: string;
      name?: string;
      username?: string;
      profile_image_url?: string;
    };
  };

  const xUser = profileJson.data;
  if (!profileResp.ok || !xUser?.id) {
    throw new Error("Could not load X user profile");
  }

  const handle = xUser.username ? `@${xUser.username}` : undefined;
  return {
    accessToken: tokenData.access_token,
    user: {
      id: `x-${xUser.id}`,
      name: xUser.name || handle || "X Athlete",
      email: `${(xUser.username || xUser.id).toLowerCase()}@x.uchitatvam.app`,
      image: sanitizeImageUrl(xUser.profile_image_url),
      handle,
      provider: "x",
    },
  };
}

export function saveSocialSession(
  sessionId: string,
  provider: SocialOAuthProvider,
  accessToken: string,
  user: SocialAuthUser
): void {
  const now = Date.now();
  for (const [key, entry] of sessions.entries()) {
    if (entry.expiresAt <= now) sessions.delete(key);
  }
  while (sessions.size >= MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (!oldestKey) break;
    sessions.delete(oldestKey);
  }
  sessions.set(sessionId, {
    provider,
    accessToken,
    user,
    expiresAt: now + SESSION_TTL_MS,
  });
}

export function getSocialSession(sessionId: string | undefined): {
  provider: SocialOAuthProvider;
  user: SocialAuthUser;
} | null {
  if (!sessionId) return null;
  const entry = sessions.get(sessionId);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return null;
  }
  return {
    provider: entry.provider,
    user: entry.user,
  };
}

export function deleteSocialSession(sessionId: string | undefined): void {
  if (sessionId) sessions.delete(sessionId);
}

export function parseCookieValue(
  cookieHeader: string | null | undefined,
  cookieName: string
): string | undefined {
  if (!cookieHeader) return undefined;
  const pairs = cookieHeader.split(";");
  for (const part of pairs) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === cookieName) {
      const val = part.slice(idx + 1).trim();
      try {
        return decodeURIComponent(val);
      } catch {
        return val;
      }
    }
  }
  return undefined;
}

export function renderSocialOAuthCallbackHtml(
  success: boolean,
  provider?: SocialOAuthProvider,
  errorMessage?: string
): string {
  const payload = success
    ? { type: "OAUTH_AUTH_SUCCESS", provider: provider || "google" }
    : {
        type: "OAUTH_AUTH_ERROR",
        provider: provider || null,
        error: errorMessage || "Authentication failed",
      };
  const safeJson = JSON.stringify(payload).replace(/</g, "\\u003c");
  const statusText = success
    ? "Sign-in complete. This window will close automatically."
    : "Sign-in could not be completed. You can close this window and try again.";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Uchitatvam Authentication</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #090C0A;
        color: #F8FAFC;
        font-family: system-ui, -apple-system, sans-serif;
        text-align: center;
        padding: 24px;
      }
      .card {
        max-width: 360px;
        background: #111613;
        border: 1px solid #1E2923;
        padding: 24px;
      }
      .status {
        color: ${success ? "#10B981" : "#FACC15"};
        font-family: ui-monospace, monospace;
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        margin-bottom: 8px;
      }
      p { margin: 0; color: #CBD5E1; font-size: 14px; line-height: 1.5; }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="status">${success ? "Verified" : "Auth Notice"}</div>
      <p>${statusText}</p>
    </div>
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = '/';
        }
      })();
    </script>
  </body>
</html>`;
}

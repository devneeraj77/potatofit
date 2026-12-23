// Sanitize invalid or corrupted environment URLs to prevent NextAuth ERR_INVALID_URL crashes
if (process.env.NEXTAUTH_URL && !process.env.NEXTAUTH_URL.startsWith("http")) {
  delete process.env.NEXTAUTH_URL;
}
if (process.env.AUTH_URL && !process.env.AUTH_URL.startsWith("http")) {
  delete process.env.AUTH_URL;
}
process.env.AUTH_TRUST_HOST = "true";

import crypto from "node:crypto";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { syncAuthUserToSupabase } from "@/lib/supabase";
import {
  getAdminByEmailAsync,
  recordAdminLogin,
  verifyAdminPassword,
} from "@/lib/admin-store";
import { verifyAthleteCredentials } from "@/lib/user-store";
import {
  SESSION_COOKIE_NAME,
  getSocialSession,
  parseCookieValue,
} from "@/lib/social-oauth";
import { validateEmailAddress } from "@/lib/password-crypto";

const globalAuthStore = globalThis as typeof globalThis & {
  __uchitatvamAuthFallbackSecret?: string;
  __uchitatvamLoginRateLimits?: Map<string, number[]>;
};

const resolvedAuthSecret =
  process.env.AUTH_SECRET ||
  (globalAuthStore.__uchitatvamAuthFallbackSecret ??= crypto
    .randomBytes(32)
    .toString("hex"));

const isHttpsDeployment = Boolean(process.env.APP_URL?.startsWith("https://"));

function allowLoginAttempt(emailKey: string): boolean {
  const store = (globalAuthStore.__uchitatvamLoginRateLimits ??= new Map());
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxAttempts = 12;
  const recent = (store.get(emailKey) || []).filter((ts: number) => ts > now - windowMs);
  if (recent.length >= maxAttempts) {
    store.set(emailKey, recent);
    return false;
  }
  recent.push(now);
  store.set(emailKey, recent);
  return true;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  providers: [
    Credentials({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const emailCheck = validateEmailAddress(credentials?.email);
        const password = typeof credentials?.password === "string" ? credentials.password : "";

        if (!emailCheck.valid || !password || password.length > 128) {
          return null;
        }

        const email = emailCheck.normalized;

        if (!allowLoginAttempt(`login:${email}`)) {
          return null;
        }

        // 1. Registered admin account: verify active status + salted scrypt hash (Neon or local)
        const adminProfile = await getAdminByEmailAsync(email);
        if (adminProfile) {
          if (adminProfile.status !== "active") {
            return null;
          }
          if (!verifyAdminPassword(adminProfile, password)) {
            return null;
          }
          recordAdminLogin(email);
          return {
            id: adminProfile.id,
            name: adminProfile.name,
            email: adminProfile.email,
            role: adminProfile.role,
            provider: "credentials",
          };
        }

        // 2. Registered athlete account: strictly verify scrypt password hash
        const athlete = verifyAthleteCredentials(email, password);
        if (!athlete) {
          return null;
        }

        syncAuthUserToSupabase({
          id: athlete.id,
          name: athlete.name,
          email: athlete.email,
        }).catch((err) => {
          console.warn("[Auth] Supabase sync caught:", err);
        });

        return {
          id: athlete.id,
          name: athlete.name,
          email: athlete.email,
          role: "athlete",
          provider: "credentials",
        };
      },
    }),
    Credentials({
      id: "social-oauth",
      name: "Social OAuth",
      credentials: {},
      authorize: async (_credentials, request) => {
        // Strictly trust only the server-side HttpOnly oauth_session cookie minted by /auth/social-callback
        const cookieHeader = request?.headers?.get("cookie");
        const sessionId = parseCookieValue(cookieHeader, SESSION_COOKIE_NAME);
        const socialSession = getSocialSession(sessionId);

        if (!socialSession) {
          return null;
        }

        const { user, provider } = socialSession;
        const adminProfile = await getAdminByEmailAsync(user.email);
        const isActiveAdmin = Boolean(adminProfile && adminProfile.status === "active");

        const userObj = {
          id: isActiveAdmin && adminProfile ? adminProfile.id : user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: isActiveAdmin && adminProfile ? adminProfile.role : "athlete",
          provider,
        };

        if (!isActiveAdmin) {
          syncAuthUserToSupabase({
            id: userObj.id,
            name: userObj.name,
            email: userObj.email,
            image: userObj.image,
          }).catch((err) => {
            console.warn("[Auth] Supabase social sync caught:", err);
          });
        } else {
          recordAdminLogin(user.email);
        }

        return userObj;
      },
    }),
  ],
  pages: {
    signIn: "/signin",
  },
  cookies: isHttpsDeployment
    ? {
        sessionToken: {
          name: "__Secure-authjs.session-token",
          options: {
            httpOnly: true,
            sameSite: "none",
            path: "/",
            secure: true,
          },
        },
        csrfToken: {
          name: "__Secure-authjs.csrf-token",
          options: {
            httpOnly: true,
            sameSite: "none",
            path: "/",
            secure: true,
          },
        },
      }
    : undefined,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        const u = user as { role?: string; provider?: string; image?: string | null };
        token.role = u.role || "athlete";
        if (u.provider) {
          token.provider = u.provider;
        }
        if (u.image) {
          token.picture = u.image;
        }
      }

      // Always re-evaluate admin status from server store so suspended/removed admins lose access immediately
      if (token.email) {
        const adminRecord = await getAdminByEmailAsync(token.email as string);
        if (adminRecord && adminRecord.status === "active") {
          token.role = adminRecord.role;
        } else if (token.role && token.role !== "athlete") {
          token.role = "athlete";
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (token.id) {
          session.user.id = token.id as string;
        }
        if (typeof token.picture === "string") {
          session.user.image = token.picture;
        }
        const userWithMeta = session.user as typeof session.user & {
          role?: string;
          isAdmin?: boolean;
          provider?: string;
        };
        const adminRecord = session.user.email
          ? await getAdminByEmailAsync(session.user.email)
          : null;
        const activeAdmin = Boolean(adminRecord && adminRecord.status === "active");
        userWithMeta.role = activeAdmin && adminRecord ? adminRecord.role : "athlete";
        userWithMeta.isAdmin = activeAdmin;
        userWithMeta.provider = (token.provider as string) || "credentials";
      }
      return session;
    },
  },
  secret: resolvedAuthSecret,
  trustHost: true,
});

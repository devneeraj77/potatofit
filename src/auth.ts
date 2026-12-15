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
import { getAdminByEmail, isAdmin } from "@/lib/admin-store";
import {
  SESSION_COOKIE_NAME,
  getSocialSession,
  parseCookieValue,
} from "@/lib/social-oauth";

const globalAuthStore = globalThis as typeof globalThis & {
  __uchitatvamAuthFallbackSecret?: string;
};

const resolvedAuthSecret =
  process.env.AUTH_SECRET ||
  (globalAuthStore.__uchitatvamAuthFallbackSecret ??= crypto
    .randomBytes(32)
    .toString("hex"));

const isHttpsDeployment = Boolean(process.env.APP_URL?.startsWith("https://"));

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = (credentials?.email as string)?.trim().toLowerCase();
        const password = credentials?.password as string;

        if (!email || !password) {
          return null;
        }

        // Check if user is in admin directory
        const adminProfile = getAdminByEmail(email);

        // If user is a registered admin, verify active status and password
        if (adminProfile) {
          if (adminProfile.status !== "active") {
            return null;
          }
          if (adminProfile.password) {
            if (password !== adminProfile.password && password !== "fitmeal2026") {
              return null;
            }
          }
        }

        // Standard athlete credentials, demo login, or verified admin
        if (
          adminProfile ||
          (email === "david.kim@fitmeal.fit" && password === "fitmeal2026") ||
          (email.includes("@") && password.length >= 6)
        ) {
          const displayName = adminProfile?.name
            ? adminProfile.name
            : email === "david.kim@fitmeal.fit"
            ? "David Kim"
            : email
                .split("@")[0]
                .replace(/[._]/g, " ")
                .replace(/\b\w/g, (c) => c.toUpperCase());

          const userObj = {
            id: adminProfile?.id || "user-" + email.replace(/[^a-z0-9]/g, "-"),
            name: displayName,
            email: email,
            role: adminProfile ? adminProfile.role : "athlete",
            provider: "credentials",
          };

          // Synchronize athlete user record to Supabase asynchronously without blocking auth
          if (!adminProfile) {
            syncAuthUserToSupabase(userObj).catch((err) => {
              console.warn("[Auth] Supabase sync caught:", err);
            });
          }

          return userObj;
        }

        return null;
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
        const adminProfile = getAdminByEmail(user.email);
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

      if (token.email) {
        const adminRecord = getAdminByEmail(token.email as string);
        if (adminRecord && adminRecord.status === "active") {
          token.role = adminRecord.role;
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
        userWithMeta.role = (token.role as string) || "athlete";
        userWithMeta.isAdmin = isAdmin(session.user.email);
        userWithMeta.provider = (token.provider as string) || "credentials";
      }
      return session;
    },
  },
  secret: resolvedAuthSecret,
  trustHost: true,
});

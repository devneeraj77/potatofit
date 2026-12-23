"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  AlertCircle,
  ArrowLeft,
  Loader2,
  Eye,
  EyeOff,
  Check,
} from "lucide-react";
import UchitatvamLogo from "@/components/UchitatvamLogo";
import SocialAuthButtons from "@/components/SocialAuthButtons";

function sanitizeCallbackUrl(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return "/dashboard";
  }
  if (raw.startsWith("/admin") || raw.startsWith("/api/")) {
    return "/dashboard";
  }
  return raw;
}

function getPasswordChecks(pw: string) {
  return {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /\d/.test(pw),
  };
}

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallbackUrl(searchParams.get("callbackUrl"));
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const pwChecks = getPasswordChecks(password);
  const isPasswordStrong =
    pwChecks.length && pwChecks.upper && pwChecks.lower && pwChecks.number;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!emailRegex.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (mode === "signup") {
      if (fullName.trim().length < 2) {
        setErrorMessage("Full name must be at least 2 characters.");
        return;
      }
      if (!isPasswordStrong) {
        setErrorMessage(
          "Password must be at least 8 characters and include uppercase, lowercase, and a number."
        );
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Passwords do not match.");
        return;
      }

      setIsLoading(true);
      try {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: fullName.trim(),
            email: trimmedEmail,
            password,
          }),
        });
        const data = (await res.json()) as { success?: boolean; error?: string };

        if (!res.ok || !data.success) {
          setErrorMessage(data.error || "Unable to create your account.");
          setIsLoading(false);
          return;
        }

        const loginRes = await signIn("credentials", {
          redirect: false,
          email: trimmedEmail,
          password,
        });

        if (loginRes?.error) {
          setMode("login");
          setErrorMessage("Account created. Please log in with your email and password.");
          setIsLoading(false);
          return;
        }

        router.push(callbackUrl);
        router.refresh();
      } catch {
        setErrorMessage("A network error occurred. Please try again.");
        setIsLoading(false);
      }
      return;
    }

    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: trimmedEmail,
        password,
      });

      if (res?.error) {
        setErrorMessage("Invalid email or password.");
        setIsLoading(false);
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setErrorMessage("An unexpected network error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] text-[var(--text-primary)] p-4 sm:p-6 lg:p-8">
      {/* Top Bar */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
        <span className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--text-secondary)]">
          Member Access
        </span>
      </div>

      {/* Main Card */}
      <div className="max-w-md w-full mx-auto my-8">
        <div className="p-6 sm:p-8 rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-5">
          <div className="text-center space-y-2">
            <div className="flex justify-center mb-3">
              <UchitatvamLogo size="md" variant="dark" />
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {mode === "signup" ? "Create your account" : "Log in to your account"}
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              {mode === "signup"
                ? "Sign up to unlock your personal dashboard, meal plans, and targets."
                : "Log in to access your dashboard, meal box, and saved budgets."}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMessage("");
              }}
              className={`h-10 text-xs font-medium transition-colors cursor-pointer ${
                mode === "login"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border-b-2 border-[var(--accent-brand)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setErrorMessage("");
              }}
              className={`h-10 text-xs font-medium transition-colors cursor-pointer border-l border-[var(--border-hairline)] ${
                mode === "signup"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border-b-2 border-[var(--accent-brand)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Sign up
            </button>
          </div>

          <SocialAuthButtons
            disabled={isLoading}
            onSuccess={() => {
              router.push(callbackUrl);
              router.refresh();
            }}
          />

          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-[var(--border-hairline)]" />
            <span className="shrink-0 mx-3 font-mono text-[11px] uppercase text-[var(--text-secondary)]">
              or email
            </span>
            <div className="flex-grow border-t border-[var(--border-hairline)]" />
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-none bg-[var(--accent-brand-subtle)] border border-[var(--accent-brand-border)] text-[var(--accent-brand)] text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
            {mode === "signup" && (
              <div>
                <label htmlFor="page-name" className="block text-[12px] text-[var(--text-secondary)] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="page-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Aarav Sharma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full h-11 pl-9 pr-3 rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="page-email" className="block text-[12px] text-[var(--text-secondary)] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="page-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full h-11 pl-9 pr-3 rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="page-password" className="block text-[12px] text-[var(--text-secondary)] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="page-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full h-11 pl-9 pr-10 rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {mode === "signup" && (
                <div className="grid grid-cols-2 gap-1.5 pt-2 text-[11px] font-mono">
                  {[
                    { ok: pwChecks.length, label: "8+ characters" },
                    { ok: pwChecks.upper, label: "Uppercase letter" },
                    { ok: pwChecks.lower, label: "Lowercase letter" },
                    { ok: pwChecks.number, label: "One number" },
                  ].map((rule) => (
                    <span
                      key={rule.label}
                      className={`inline-flex items-center gap-1 ${
                        rule.ok ? "text-[var(--accent-positive)]" : "text-[var(--text-secondary)]"
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      {rule.label}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {mode === "signup" && (
              <div>
                <label htmlFor="page-confirm-password" className="block text-[12px] text-[var(--text-secondary)] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="page-confirm-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full h-11 pl-9 pr-3 rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 px-4 rounded-none text-xs font-medium text-[var(--accent-action-fg)] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{mode === "signup" ? "Creating account..." : "Verifying..."}</span>
                </>
              ) : (
                <>
                  <span>{mode === "signup" ? "Create account" : "Log in"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-md w-full mx-auto text-center text-xs text-[var(--text-secondary)] font-mono">
        © 2026 Uchitatvam. All rights reserved.
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--accent-brand)]" />
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  );
}

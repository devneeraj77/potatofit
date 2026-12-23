"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import UchitatvamLogo from "@/components/UchitatvamLogo";

function sanitizeAdminCallback(raw: string | null): string {
  if (!raw || !raw.startsWith("/admin") || raw.startsWith("//") || raw.includes("\\")) {
    return "/admin";
  }
  return raw;
}

function AdminLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeAdminCallback(searchParams.get("callbackUrl"));

  const [setupRequired, setSetupRequired] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/setup", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { setupRequired?: boolean }) => {
        if (active) setSetupRequired(Boolean(data.setupRequired));
      })
      .catch(() => {
        if (active) setSetupRequired(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (setupRequired) {
      if (password.length < 8 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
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
        const res = await fetch("/api/admin/setup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: trimmedEmail, password }),
        });
        const data = (await res.json()) as { success?: boolean; error?: string };
        if (!res.ok || !data.success) {
          setErrorMessage(data.error || "Unable to complete initial setup.");
          setIsLoading(false);
          return;
        }
        setSetupRequired(false);
        setConfirmPassword("");
        setSuccessMessage("Password saved. Signing you in...");

        const signRes = await signIn("credentials", {
          redirect: false,
          email: trimmedEmail,
          password,
        });
        if (signRes?.error) {
          setSuccessMessage("Password saved. Please sign in below.");
          setIsLoading(false);
          return;
        }
        router.push(callbackUrl);
        router.refresh();
      } catch {
        setErrorMessage("Unable to complete setup. Please try again.");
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
        setErrorMessage("Invalid credentials.");
        setIsLoading(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setErrorMessage("Authentication error. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] text-[var(--text-primary)] p-4 sm:p-6 lg:p-8">
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </Link>
        <span className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--text-secondary)]">
          Restricted Access
        </span>
      </div>

      <div className="max-w-md w-full mx-auto my-8">
        <div className="p-6 sm:p-8 rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-5">
          <div className="text-center space-y-2">
            <div className="flex justify-center mb-3">
              <UchitatvamLogo size="md" variant="dark" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              {setupRequired ? "Initial Access Setup" : "Restricted Sign In"}
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              {setupRequired
                ? "Set a strong password for your authorized account to lock this setup form."
                : "Enter your authorized credentials to continue."}
            </p>
          </div>

          {successMessage && (
            <div className="p-3 rounded-none bg-[var(--accent-positive-subtle)] border border-[var(--border-hairline)] text-[var(--accent-positive)] text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="p-3 rounded-none bg-[var(--accent-brand-subtle)] border border-[var(--accent-brand-border)] text-[var(--accent-brand)] text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
            <div>
              <label htmlFor="admin-email" className="block text-[12px] text-[var(--text-secondary)] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full h-11 pl-9 pr-3 rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-brand)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-[12px] text-[var(--text-secondary)] mb-1.5">
                {setupRequired ? "Create Password" : "Password"}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={setupRequired ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full h-11 pl-9 pr-10 rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-brand)]"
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
            </div>

            {setupRequired && (
              <div>
                <label htmlFor="admin-confirm-password" className="block text-[12px] text-[var(--text-secondary)] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-confirm-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full h-11 pl-9 pr-3 rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-brand)]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || setupRequired === null}
              className="w-full h-11 px-4 rounded-none text-xs font-medium text-[var(--accent-action-fg)] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{setupRequired ? "Saving..." : "Verifying..."}</span>
                </>
              ) : (
                <>
                  <span>{setupRequired ? "Save & Continue" : "Sign In"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-md w-full mx-auto text-center text-xs text-[var(--text-secondary)] font-mono">
        © 2026 Uchitatvam
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--accent-brand)]" />
        </div>
      }
    >
      <AdminLoginContent />
    </Suspense>
  );
}

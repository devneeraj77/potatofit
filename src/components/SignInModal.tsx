"use client";

import React, { useState, useEffect } from "react";
import { X, Loader2, Eye, EyeOff, Check, AlertCircle } from "lucide-react";
import { signIn } from "next-auth/react";
import SocialAuthButtons, {
  type SocialAuthenticatedProfile,
} from "@/components/SocialAuthButtons";

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDashboard?: () => void;
  initialMode?: "login" | "signup";
}

function getPasswordChecks(pw: string) {
  return {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /\d/.test(pw),
  };
}

export default function SignInModal({
  isOpen,
  onClose,
  onOpenDashboard,
  initialMode = "login",
}: SignInModalProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [authenticatedUser, setAuthenticatedUser] = useState<string | null>(null);
  const [authProviderLabel, setAuthProviderLabel] = useState<string>("Email & password");

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setMode(initialMode);
      setError("");
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pwChecks = getPasswordChecks(password);
  const isPasswordStrong =
    pwChecks.length && pwChecks.upper && pwChecks.lower && pwChecks.number;

  const switchMode = (nextMode: "login" | "signup") => {
    setMode(nextMode);
    setError("");
    setConfirmPassword("");
  };

  const handleClose = () => {
    setLoggedIn(false);
    setFullName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setError("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (mode === "signup") {
      if (fullName.trim().length < 2) {
        setError("Please enter your full name (at least 2 characters).");
        return;
      }
      if (!isPasswordStrong) {
        setError(
          "Password must be at least 8 characters and include uppercase, lowercase, and a number."
        );
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      setIsLoading(true);
      try {
        const signupRes = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: fullName.trim(),
            email: trimmedEmail,
            password,
          }),
        });
        const signupData = (await signupRes.json()) as {
          success?: boolean;
          error?: string;
        };

        if (!signupRes.ok || !signupData.success) {
          setError(signupData.error || "Could not create account.");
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
          setError("Account created. Please log in with your email and password.");
          setIsLoading(false);
          return;
        }

        setAuthenticatedUser(trimmedEmail);
        setAuthProviderLabel("New account");
        setLoggedIn(true);
      } catch {
        setError("Unable to reach the server. Please try again.");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (!password) {
      setError("Please enter your password.");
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
        setError("Invalid email or password.");
      } else {
        setAuthenticatedUser(trimmedEmail);
        setAuthProviderLabel("Email & password");
        setLoggedIn(true);
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialSuccess = (profile: SocialAuthenticatedProfile) => {
    setError("");
    setAuthenticatedUser(profile.email || profile.name);
    setAuthProviderLabel(
      profile.provider === "google"
        ? "Google"
        : profile.provider === "facebook"
          ? "Facebook"
          : "X"
    );
    setLoggedIn(true);
  };

  const handleGoToDashboard = () => {
    handleClose();
    if (onOpenDashboard) {
      onOpenDashboard();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1E1C]/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="signin-dialog-title"
        className="relative w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-none text-[var(--text-primary)] max-h-[92vh] overflow-y-auto"
      >
        <div className="px-6 py-5 border-b border-[var(--border-hairline)] flex items-start justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--text-secondary)]">
              Account Access
            </p>
            <h3 id="signin-dialog-title" className="font-heading text-xl font-semibold">
              {loggedIn
                ? "Signed in"
                : mode === "signup"
                  ? "Create your account"
                  : "Log in to Uchitatvam"}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close dialog"
            className="w-8 h-8 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-none cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {!loggedIn ? (
            <div className="space-y-5">
              {/* Mode Switcher */}
              <div className="grid grid-cols-2 border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className={`h-9 text-[12px] font-medium transition-colors cursor-pointer ${
                    mode === "login"
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border-b-2 border-[var(--accent-brand)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className={`h-9 text-[12px] font-medium transition-colors cursor-pointer border-l border-[var(--border-hairline)] ${
                    mode === "signup"
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border-b-2 border-[var(--accent-brand)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Sign up
                </button>
              </div>

              <SocialAuthButtons onSuccess={handleSocialSuccess} disabled={isLoading} />

              <div className="relative flex items-center py-0.5">
                <div className="flex-grow border-t border-[var(--border-hairline)]" />
                <span className="shrink-0 mx-3 text-[11px] text-[var(--text-secondary)]">
                  or continue with email
                </span>
                <div className="flex-grow border-t border-[var(--border-hairline)]" />
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3 border border-[var(--accent-brand-border)] bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] text-[12px] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {mode === "signup" && (
                  <div className="space-y-1.5">
                    <label htmlFor="modal-fullname" className="block text-[12px] text-[var(--text-secondary)]">
                      Full name
                    </label>
                    <input
                      id="modal-fullname"
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full h-11 px-3.5 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="signin-email" className="block text-[12px] text-[var(--text-secondary)]">
                    Email address
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full h-11 px-3.5 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="signin-password" className="block text-[12px] text-[var(--text-secondary)]">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signin-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-11 pl-3.5 pr-10 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {mode === "signup" && (
                    <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px] font-mono">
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
                  <div className="space-y-1.5">
                    <label htmlFor="modal-confirm-password" className="block text-[12px] text-[var(--text-secondary)]">
                      Confirm password
                    </label>
                    <input
                      id="modal-confirm-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full h-11 px-3.5 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] disabled:opacity-60 text-[var(--accent-action-fg)] text-[13px] font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {isLoading
                      ? mode === "signup"
                        ? "Creating account..."
                        : "Signing in..."
                      : mode === "signup"
                        ? "Create account"
                        : "Log in"}
                  </span>
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-5 py-2">
              <div className="p-4 border border-[var(--border-hairline)] bg-[var(--accent-positive-subtle)] text-[13px] space-y-1">
                <p className="font-medium text-[var(--accent-positive)]">
                  Verified via {authProviderLabel}
                </p>
                <p className="font-mono text-[12px] text-[var(--text-primary)] break-all">
                  {authenticatedUser}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleGoToDashboard}
                  className="w-full h-11 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-[13px] font-medium cursor-pointer"
                >
                  Open dashboard
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full h-10 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] text-[13px] font-medium cursor-pointer"
                >
                  Continue browsing
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

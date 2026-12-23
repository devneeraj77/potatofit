"use client";

import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";
import SocialAuthButtons, {
  type SocialAuthenticatedProfile,
} from "@/components/SocialAuthButtons";

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDashboard?: () => void;
}

export default function SignInModal({
  isOpen,
  onClose,
  onOpenDashboard,
}: SignInModalProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [authenticatedUser, setAuthenticatedUser] = useState<string | null>(null);
  const [authProviderLabel, setAuthProviderLabel] = useState<string>("Credentials");

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError(
          "Invalid credentials. Enter a password (min 6 chars) or continue with Google, Facebook, or X."
        );
      } else {
        setAuthenticatedUser(email);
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

  const handleDemoLogin = async () => {
    setIsLoading(true);
    setError("");
    const demoEmail = "david.kim@fitmeal.fit";
    const demoPassword = "fitmeal2026";
    setEmail(demoEmail);
    setPassword(demoPassword);

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: demoEmail,
        password: demoPassword,
      });

      if (res?.error) {
        setError("Demo sign in failed. Please try again.");
      } else {
        setAuthenticatedUser(demoEmail);
        setAuthProviderLabel("Demo account");
        setLoggedIn(true);
      }
    } catch {
      setError("An error occurred during demo sign in.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setLoggedIn(false);
    setEmail("");
    setPassword("");
    setError("");
    onClose();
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
        className="relative w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-none text-[var(--text-primary)] max-h-[92vh] overflow-y-auto shadow-[0_16px_48px_rgba(31,30,28,0.14)]"
      >
        <div className="px-6 py-5 border-b border-[var(--border-hairline)] flex items-start justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-[12px] text-[var(--text-secondary)]">Account access</p>
            <h3 id="signin-dialog-title" className="font-heading text-xl font-semibold">
              {loggedIn ? "Signed in" : "Sign in to Uchitatvam"}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close sign in dialog"
            className="w-8 h-8 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-none cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {!loggedIn ? (
            <div className="space-y-5">
              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                Sign in to save your meal box, wearable preferences, and budget targets.
              </p>

              <SocialAuthButtons onSuccess={handleSocialSuccess} disabled={isLoading} />

              <div className="relative flex items-center py-0.5">
                <div className="flex-grow border-t border-[var(--border-hairline)]" />
                <span className="shrink-0 mx-3 text-[11px] text-[var(--text-secondary)]">
                  or email
                </span>
                <div className="flex-grow border-t border-[var(--border-hairline)]" />
              </div>

              {error && (
                <div role="alert" className="p-3 border border-[var(--accent-brand-border)] bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] text-[12px]">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="signin-email" className="block text-[12px] text-[var(--text-secondary)]">
                    Email address
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="athlete@domain.com"
                    className="w-full h-11 px-3.5 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[12px]">
                    <label htmlFor="signin-password" className="text-[var(--text-secondary)]">
                      Password
                    </label>
                    <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                      Demo: fitmeal2026
                    </span>
                  </div>
                  <input
                    id="signin-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 px-3.5 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] disabled:opacity-60 text-[var(--accent-action-fg)] text-[13px] font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isLoading ? "Signing in..." : "Sign in with email"}</span>
                </button>
              </form>

              <div className="pt-4 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleDemoLogin}
                  className="w-full h-10 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] text-[12px] font-medium transition-colors cursor-pointer"
                >
                  Continue with demo account
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5 py-2">
              <div className="p-4 border border-[var(--accent-positive)]/40 bg-[var(--accent-positive-subtle)] text-[13px] space-y-1">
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

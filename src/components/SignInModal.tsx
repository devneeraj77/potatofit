"use client";

import React, { useState } from "react";
import {
  X,
  Lock,
  Mail,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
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
          "Invalid credentials. Enter a password (min 6 chars) or sign in with Google, Facebook, or X."
        );
      } else {
        setAuthenticatedUser(email);
        setAuthProviderLabel("Email & Password");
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
        setAuthProviderLabel("Demo Athlete");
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="relative w-full max-w-md bg-[#111613] border border-[#1E2923] rounded-sm p-6 sm:p-7 shadow-2xl text-[#F8FAFC] max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 p-2 rounded-sm text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#19221C] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {!loggedIn ? (
          <div className="space-y-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#10B981]">
                [AUTH // ATHLETE ACCESS]
              </p>
              <h3 className="text-2xl font-bold text-[#F8FAFC] tracking-tight mt-1">
                Sign In to Uchitatvam
              </h3>
              <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                Sign in with Google, Facebook, X, or email to sync your meal box
                and wearable telemetry.
              </p>
            </div>

            {/* Social OAuth Providers: Google, Facebook, X */}
            <SocialAuthButtons
              onSuccess={handleSocialSuccess}
              disabled={isLoading}
            />

            {/* Divider */}
            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-[#1E2923]" />
              <span className="shrink-0 mx-3 font-mono text-[11px] uppercase text-[#64748B]">
                or email login
              </span>
              <div className="flex-grow border-t border-[#1E2923]" />
            </div>

            {error && (
              <div className="p-3 rounded-sm bg-red-950/40 border border-red-500/40 text-red-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="block font-mono text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="athlete@uchitatvam.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-sm border border-[#1E2923] bg-[#090C0A] text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#FACC15]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block font-mono text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                    Password
                  </label>
                  <span className="text-[11px] text-[#94A3B8] font-mono">
                    Demo: fitmeal2026
                  </span>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-sm border border-[#1E2923] bg-[#090C0A] text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#FACC15]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-sm bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-70 text-[#090C0A] font-bold text-xs tracking-wide transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#090C0A]" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In with Email</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Option */}
            <div className="pt-3 border-t border-[#1E2923]">
              <button
                type="button"
                disabled={isLoading}
                onClick={handleDemoLogin}
                className="w-full py-2.5 rounded-sm border border-[#1E2923] bg-[#090C0A] hover:bg-[#17201B] text-[#10B981] text-xs font-mono font-semibold transition-colors cursor-pointer"
              >
                Instant Demo Athlete Login (David Kim)
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-4 space-y-4">
            <div className="w-12 h-12 rounded-sm bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#10B981]">
                VERIFIED VIA {authProviderLabel.toUpperCase()}
              </p>
              <h3 className="text-2xl font-bold text-[#F8FAFC] mt-1">
                Signed In Successfully
              </h3>
              <p className="text-xs text-[#94A3B8] mt-1.5 max-w-xs mx-auto leading-relaxed">
                Active session created for{" "}
                <strong className="text-[#F8FAFC] font-mono">
                  {authenticatedUser}
                </strong>
                . Your meal box and biometrics are synchronized.
              </p>
            </div>
            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleGoToDashboard}
                className="w-full py-3 rounded-sm bg-[#FACC15] hover:bg-[#EAB308] text-[#090C0A] text-xs font-bold cursor-pointer flex items-center justify-center gap-2 transition-colors"
              >
                <span>Open Athlete Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 rounded-sm bg-[#090C0A] border border-[#1E2923] hover:bg-[#17201B] text-[#CBD5E1] text-xs font-semibold cursor-pointer transition-colors"
              >
                Continue on Landing Page
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { signIn } from "next-auth/react";
import { AlertCircle, Loader2 } from "lucide-react";

export type SocialProviderId = "google" | "facebook" | "x";

export interface SocialAuthenticatedProfile {
  name: string;
  email: string;
  provider: SocialProviderId;
}

interface SocialAuthButtonsProps {
  onSuccess: (profile: SocialAuthenticatedProfile) => void;
  disabled?: boolean;
}

function isTrustedOAuthOrigin(origin: string): boolean {
  return typeof window !== "undefined" && origin === window.location.origin;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.29v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#1877F2"
        d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.514c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0 fill-current" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const PROVIDERS: {
  id: SocialProviderId;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "google",
    label: "Continue with Google",
    shortLabel: "Google",
    icon: <GoogleIcon />,
  },
  {
    id: "facebook",
    label: "Continue with Facebook",
    shortLabel: "Facebook",
    icon: <FacebookIcon />,
  },
  {
    id: "x",
    label: "Continue with X",
    shortLabel: "X",
    icon: <XIcon />,
  },
];

export default function SocialAuthButtons({
  onSuccess,
  disabled = false,
}: SocialAuthButtonsProps) {
  const [activeProvider, setActiveProvider] = useState<SocialProviderId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [callbackHint, setCallbackHint] = useState<string | null>(null);
  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const finalizeSocialSession = useCallback(async () => {
    const statusRes = await fetch("/api/auth/social/status", {
      credentials: "include",
    });

    if (!statusRes.ok) {
      throw new Error("Could not verify sign-in status.");
    }

    const statusData = (await statusRes.json()) as {
      connected: boolean;
      provider: SocialProviderId | null;
      user: { name: string; email: string; provider: SocialProviderId } | null;
    };

    if (!statusData.connected || !statusData.user) {
      return false;
    }

    const authRes = await signIn("social-oauth", {
      redirect: false,
    });

    if (authRes?.error) {
      throw new Error("Could not create application session. Please try again.");
    }

    onSuccess({
      name: statusData.user.name,
      email: statusData.user.email,
      provider: statusData.user.provider,
    });
    return true;
  }, [onSuccess]);

  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      if (!isTrustedOAuthOrigin(event.origin)) return;
      if (!popupRef.current || event.source !== popupRef.current) return;

      if (event.data?.type === "OAUTH_AUTH_SUCCESS") {
        stopPolling();
        popupRef.current = null;
        try {
          const ok = await finalizeSocialSession();
          if (!ok) {
            setError("Session could not be verified. Ensure third-party cookies are enabled.");
          } else {
            setError(null);
            setCallbackHint(null);
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : "Authentication failed.");
        } finally {
          setActiveProvider(null);
        }
      } else if (event.data?.type === "OAUTH_AUTH_ERROR") {
        stopPolling();
        popupRef.current = null;
        setActiveProvider(null);
        setError(
          typeof event.data.error === "string"
            ? event.data.error
            : "Social sign-in was cancelled or failed."
        );
      }
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
      stopPolling();
    };
  }, [finalizeSocialSession, stopPolling]);

  const handleSocialConnect = async (provider: SocialProviderId) => {
    setError(null);
    setCallbackHint(null);
    setActiveProvider(provider);

    try {
      const response = await fetch(`/api/auth/social/url?provider=${provider}`, {
        credentials: "include",
      });
      const data = (await response.json()) as {
        url?: string;
        error?: string;
        redirectUri?: string;
      };

      if (!response.ok || !data.url) {
        setActiveProvider(null);
        setError(data.error || `Could not start ${provider} sign-in.`);
        if (typeof window !== "undefined") {
          setCallbackHint(`${window.location.origin}/auth/social-callback`);
        }
        return;
      }

      // Open the OAuth provider's authorization URL directly in a popup (never a container route)
      const popup = window.open(data.url, "oauth_popup", "width=600,height=700");
      if (!popup) {
        setActiveProvider(null);
        setError("Popups are blocked. Please allow popups for this site and try again.");
        return;
      }

      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(async () => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;

        // Re-check status in case a COOP header severed window.opener
        try {
          await finalizeSocialSession();
        } catch {
          // Ignore transient errors on manual popup dismissal
        } finally {
          setActiveProvider(null);
        }
      }, 500);
    } catch (err) {
      setActiveProvider(null);
      setError(err instanceof Error ? err.message : "Unable to reach authentication server.");
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2">
        {PROVIDERS.map((item) => {
          const isBusy = activeProvider === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled || activeProvider !== null}
              onClick={() => handleSocialConnect(item.id)}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-[#090C0A] hover:bg-[#17201B] disabled:opacity-60 border border-[#1E2923] hover:border-[#FACC15]/50 rounded-sm text-xs font-semibold text-[#F8FAFC] transition-colors cursor-pointer"
            >
              {isBusy ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#FACC15]" />
              ) : (
                item.icon
              )}
              <span>{isBusy ? `Connecting to ${item.shortLabel}...` : item.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 bg-[#1A140B] border border-amber-500/40 rounded-sm text-xs text-amber-200 space-y-1.5"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
          {callbackHint && (
            <p className="font-mono text-[11px] text-[#94A3B8] break-all pl-6">
              Callback URL: <span className="text-[#FACC15]">{callbackHint}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

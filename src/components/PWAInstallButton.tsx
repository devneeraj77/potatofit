"use client";

import React, { useState } from "react";
import { Download, X } from "lucide-react";
import { usePWA } from "@/hooks/usePWA";

interface PWAInstallButtonProps {
  className?: string;
  variant?: "pill" | "banner" | "icon";
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = "",
  variant = "pill",
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    install,
    notificationPermission,
    triggerBothNotifications,
    openMobilePermissionDialog,
  } = usePWA();

  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [isNotifLoading, setIsNotifLoading] = useState(false);
  const [testSentMsg, setTestSentMsg] = useState<string | null>(null);

  const handleTestBothAlerts = async () => {
    setIsNotifLoading(true);
    if (notificationPermission !== "granted") {
      openMobilePermissionDialog();
      setIsNotifLoading(false);
      return;
    }
    const success = await triggerBothNotifications();
    setIsNotifLoading(false);
    if (success) {
      setTestSentMsg("Alerts sent");
      setTimeout(() => setTestSentMsg(null), 3000);
    }
  };

  const iosModal = showIOSGuide && (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1E1C]/45 backdrop-blur-[2px] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setShowIOSGuide(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-sm rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] shadow-[0_16px_48px_rgba(31,30,28,0.14)]"
      >
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2">
          <h3 className="text-[15px] font-semibold">Install on iOS</h3>
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            aria-label="Close iOS install guide"
            className="w-8 h-8 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-none cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ol className="divide-y divide-[var(--border-hairline)] text-[13px] text-[var(--text-secondary)]">
          <li className="px-5 py-3.5">
            <span className="font-mono text-[var(--text-primary)] mr-2">01.</span>
            Tap <strong className="text-[var(--text-primary)]">Share</strong> at the bottom of Safari.
          </li>
          <li className="px-5 py-3.5">
            <span className="font-mono text-[var(--text-primary)] mr-2">02.</span>
            Select <strong className="text-[var(--text-primary)]">Add to Home Screen</strong>.
          </li>
          <li className="px-5 py-3.5">
            <span className="font-mono text-[var(--text-primary)] mr-2">03.</span>
            Tap <strong className="text-[var(--text-primary)]">Add</strong> to enable offline access and alerts.
          </li>
        </ol>

        <div className="p-5 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            className="w-full h-10 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-[13px] font-medium cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );

  if (variant === "banner" && isInstalled) {
    if (bannerDismissed) return null;

    return (
      <>
        {iosModal}
        <aside
          role="region"
          aria-label="Standalone app status"
          className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-4"
        >
          <div className="bento-grid grid-cols-1">
            <div className="bento-cell px-5 sm:px-7 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 text-[13px]">
                  <span className="font-medium text-[var(--text-primary)]">
                    App installed
                  </span>
                  <span aria-hidden="true" className="text-[var(--text-secondary)]">·</span>
                  <span
                    className={`font-mono text-[11px] ${
                      notificationPermission === "granted"
                        ? "text-[var(--accent-positive)]"
                        : "text-[var(--accent-brand)]"
                    }`}
                  >
                    {notificationPermission === "granted" ? "Alerts active" : "Alerts pending"}
                  </span>
                </div>
                <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                  Offline caching and morning mandi reminders are available.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {notificationPermission === "granted" ? (
                  <button
                    type="button"
                    onClick={handleTestBothAlerts}
                    disabled={isNotifLoading}
                    className="h-9 px-3.5 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[12px] font-medium text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                  >
                    {testSentMsg || (isNotifLoading ? "Sending..." : "Test alerts")}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={openMobilePermissionDialog}
                    className="h-9 px-4 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-[12px] font-medium cursor-pointer whitespace-nowrap"
                  >
                    Allow alerts
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setBannerDismissed(true)}
                  className="w-9 h-9 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-none cursor-pointer"
                  aria-label="Dismiss banner"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </aside>
      </>
    );
  }

  if (variant === "banner" && !bannerDismissed && (isInstallable || isIOS || !isInstalled)) {
    return (
      <>
        {iosModal}
        <aside
          role="region"
          aria-label="Install web application"
          className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-4"
        >
          <div className="bento-grid grid-cols-1">
            <div className="bento-cell px-5 sm:px-7 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[var(--text-primary)]">
                  Install Uchitatvam web app
                </p>
                <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                  Offline protocol caching, quick access, and optional alerts.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={openMobilePermissionDialog}
                  className="h-9 px-3.5 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[12px] font-medium text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                >
                  {notificationPermission === "granted" ? "Alerts active" : "Allow alerts"}
                </button>
                {isInstallable ? (
                  <button
                    type="button"
                    onClick={install}
                    className="h-9 px-4 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-[12px] font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Install app</span>
                  </button>
                ) : isIOS ? (
                  <button
                    type="button"
                    onClick={() => setShowIOSGuide(true)}
                    className="h-9 px-4 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-[12px] font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Install on iOS</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setBannerDismissed(true)}
                  className="w-9 h-9 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-none cursor-pointer"
                  aria-label="Dismiss install banner"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </aside>
      </>
    );
  }

  return (
    <>
      {iosModal}
      <div className={`inline-flex items-center gap-2 ${className}`}>
        <button
          type="button"
          onClick={notificationPermission === "granted" ? handleTestBothAlerts : openMobilePermissionDialog}
          className={`h-9 px-3 rounded-none border text-[12px] font-medium cursor-pointer whitespace-nowrap ${
            notificationPermission === "granted"
              ? "border-[var(--accent-positive)]/40 bg-[var(--accent-positive-subtle)] text-[var(--accent-positive)]"
              : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          {notificationPermission === "granted" ? "Alerts active" : "Allow alerts"}
        </button>

        {isInstallable ? (
          <button
            type="button"
            onClick={install}
            className="h-9 px-3.5 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-[12px] font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
        ) : isIOS && !isInstalled ? (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="h-9 px-3.5 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[12px] font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install PWA</span>
          </button>
        ) : isInstalled ? (
          <span className="font-mono text-[11px] text-[var(--text-secondary)]">
            Installed
          </span>
        ) : null}
      </div>
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const { isOnline } = usePWA();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 border border-[var(--accent-brand-border)] bg-[var(--bg-surface)] px-4 py-2.5 text-[12px] font-medium text-[var(--accent-brand)] shadow-[0_8px_24px_rgba(31,30,28,0.08)]">
      Offline mode · Cached protocols active
    </div>
  );
};

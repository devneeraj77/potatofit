"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { usePWA } from "@/hooks/usePWA";

export default function MobileNotificationPermissionDialog() {
  const {
    isMobileDialogOpen,
    dismissMobilePermissionDialog,
    notificationPermission,
    requestNotificationPermission,
    checkMobileReallow,
    triggerBiometricNotification,
    triggerQuestNotification,
    triggerBothNotifications,
    isInstalled,
    isIOS,
  } = usePWA();

  const [policyAccepted, setPolicyAccepted] = useState(true);
  const [isRequesting, setIsRequesting] = useState(false);
  const [testSent, setTestSent] = useState<string | null>(null);
  const [showFullPolicy, setShowFullPolicy] = useState(false);

  if (!isMobileDialogOpen) {
    return null;
  }

  const handleAcceptAndAllow = async () => {
    setIsRequesting(true);
    const permission = await requestNotificationPermission(policyAccepted);
    setIsRequesting(false);

    if (permission === "granted") {
      setTestSent("both");
      await triggerBothNotifications();
      setTimeout(() => {
        dismissMobilePermissionDialog();
      }, 2500);
    }
  };

  const handleTestAlert1 = async () => {
    setTestSent("biometrics");
    await triggerBiometricNotification();
    setTimeout(() => setTestSent(null), 3000);
  };

  const handleTestAlert2 = async () => {
    setTestSent("quests");
    await triggerQuestNotification();
    setTimeout(() => setTestSent(null), 3000);
  };

  const handleRecheckStatus = () => {
    const updated = checkMobileReallow();
    if (updated === "granted") {
      setTestSent("reallowed");
      setTimeout(() => {
        dismissMobilePermissionDialog();
      }, 1500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-5 bg-[#1F1E1C]/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) dismissMobilePermissionDialog();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notif-dialog-title"
        className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-none text-[var(--text-primary)] max-h-[90vh] overflow-y-auto shadow-[0_16px_48px_rgba(31,30,28,0.14)]"
      >
        {/* Header */}
        <div className="px-5 sm:px-7 py-5 border-b border-[var(--border-hairline)] flex items-start justify-between gap-4">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-[var(--text-secondary)]">
              <span>Notifications</span>
              {isInstalled && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--accent-brand)] font-medium">Standalone app</span>
                </>
              )}
            </div>
            <h3 id="notif-dialog-title" className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              Allow essential athlete alerts
            </h3>
            <p className="text-[12px] text-[var(--text-secondary)]">
              Quiet circadian pacing under our privacy policy.
            </p>
          </div>
          <button
            type="button"
            onClick={dismissMobilePermissionDialog}
            className="w-8 h-8 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-none cursor-pointer shrink-0"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Streams List */}
        <div className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
          <div className="px-5 sm:px-7 py-4 flex items-start justify-between gap-4">
            <div className="space-y-0.5">
              <span className="text-[13px] font-medium text-[var(--text-primary)] block">
                01. Biometric recovery &amp; hydration cues
              </span>
              <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                HRV readiness reminders, post-session refueling windows, and breathing resets.
              </p>
            </div>
            {notificationPermission === "granted" && (
              <button
                type="button"
                onClick={handleTestAlert1}
                className="h-8 px-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-[11px] font-mono text-[var(--text-primary)] rounded-none shrink-0 cursor-pointer"
              >
                Test
              </button>
            )}
          </div>

          <div className="px-5 sm:px-7 py-4 flex items-start justify-between gap-4">
            <div className="space-y-0.5">
              <span className="text-[13px] font-medium text-[var(--text-primary)] block">
                02. Daily quests &amp; local mandi fuel
              </span>
              <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                Morning produce notes and streak reminders without promotional noise.
              </p>
            </div>
            {notificationPermission === "granted" && (
              <button
                type="button"
                onClick={handleTestAlert2}
                className="h-8 px-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-[11px] font-mono text-[var(--text-primary)] rounded-none shrink-0 cursor-pointer"
              >
                Test
              </button>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-5">
          {notificationPermission === "denied" && (
            <div className="p-4 border border-[var(--accent-brand-border)] bg-[var(--accent-brand-subtle)] space-y-3 text-[12px]">
              <p className="font-medium text-[var(--accent-brand)]">
                Browser notifications are currently blocked
              </p>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                Enable notifications in your device or browser settings, then re-check below.
              </p>
              {isIOS ? (
                <ol className="list-decimal list-inside space-y-1 text-[var(--text-primary)]">
                  <li>Open Settings → Uchitatvam (or Safari).</li>
                  <li>Tap Notifications and turn Allow Notifications on.</li>
                  <li>Return here and select Check status.</li>
                </ol>
              ) : (
                <ol className="list-decimal list-inside space-y-1 text-[var(--text-primary)]">
                  <li>Open site permissions from the browser address bar.</li>
                  <li>Set Notifications to Allow.</li>
                  <li>Return here and select Check status.</li>
                </ol>
              )}
              <button
                type="button"
                onClick={handleRecheckStatus}
                className="w-full h-9 px-4 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none text-[12px] font-medium cursor-pointer"
              >
                Check status
              </button>
            </div>
          )}

          {/* Policy summary */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium text-[var(--text-primary)]">Notification policy</span>
              <button
                type="button"
                onClick={() => setShowFullPolicy((v) => !v)}
                className="text-[var(--accent-brand)] hover:underline underline-offset-4 cursor-pointer"
              >
                {showFullPolicy ? "Hide details" : "Read details"}
              </button>
            </div>

            <div className="bento-grid grid-cols-1 sm:grid-cols-3 text-[12px]">
              <div className="bento-cell p-3">
                <span className="block font-medium text-[var(--text-primary)]">No ads</span>
                <span className="text-[11px] text-[var(--text-secondary)]">Zero affiliate spam</span>
              </div>
              <div className="bento-cell p-3">
                <span className="block font-medium text-[var(--text-primary)]">Quiet hours</span>
                <span className="text-[11px] text-[var(--text-secondary)]">Silent 10PM–7AM</span>
              </div>
              <div className="bento-cell p-3">
                <span className="block font-medium text-[var(--text-primary)]">Full control</span>
                <span className="text-[11px] text-[var(--text-secondary)]">Revoke anytime</span>
              </div>
            </div>

            {showFullPolicy && (
              <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[12px] text-[var(--text-secondary)] space-y-1.5 leading-relaxed">
                <p>
                  All readiness and quest calculations stay local or inside your encrypted session.
                </p>
                <p>
                  Delivery uses W3C Web Push through the Uchitatvam service worker (
                  <code className="font-mono text-[var(--text-primary)]">sw.js</code>).
                </p>
              </div>
            )}

            <label className="flex items-start gap-2.5 pt-1 text-[12px] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={policyAccepted}
                onChange={(e) => setPolicyAccepted(e.target.checked)}
                className="mt-0.5 rounded-none accent-[var(--accent-brand)] cursor-pointer"
              />
              <span className="text-[var(--text-secondary)] leading-snug">
                I accept the Uchitatvam notification and biometric privacy policy.
              </span>
            </label>
          </div>

          {testSent && (
            <div className="p-3 border border-[var(--accent-positive)]/40 bg-[var(--accent-positive-subtle)] text-[var(--accent-positive)] text-[12px] font-medium">
              {testSent === "both"
                ? "Both notification channels are enabled."
                : testSent === "reallowed"
                  ? "Notification permission verified."
                  : `Test alert sent for ${testSent}.`}
            </div>
          )}

          {/* Actions */}
          <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={dismissMobilePermissionDialog}
              className="w-full sm:w-auto h-10 px-4 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Not now
            </button>

            {notificationPermission === "granted" ? (
              <button
                type="button"
                onClick={triggerBothNotifications}
                className="w-full sm:w-auto h-10 px-5 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none text-[13px] font-medium cursor-pointer"
              >
                Send test alerts
              </button>
            ) : (
              <button
                type="button"
                disabled={!policyAccepted || isRequesting}
                onClick={handleAcceptAndAllow}
                className="w-full sm:w-auto h-10 px-5 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] disabled:opacity-50 text-[var(--accent-action-fg)] rounded-none text-[13px] font-medium cursor-pointer whitespace-nowrap"
              >
                {isRequesting ? "Requesting..." : "Allow notifications"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

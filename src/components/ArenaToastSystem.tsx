"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import {
  Bell,
  X,
  Sparkles,
  Trophy,
  Dumbbell,
  Award,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import CanvasBadge, { BadgeTier } from "./CanvasBadge";
import { fireBadgeEquipGlint } from "@/lib/confetti";

export type ArenaToastType = "tier_proximity" | "rank_surpassed" | "tier_unlocked" | "karma_bump";

export interface ArenaToast {
  id: string;
  type: ArenaToastType;
  title: string;
  message: string;
  timestamp: string;
  tierId?: BadgeTier;
  targetTierName?: string;
  xpRemaining?: number;
  rivalName?: string;
  rivalRank?: number;
  userOldRank?: number;
  userNewRank?: number;
  actionLabel?: string;
  actionType?: "open_tiers" | "retake_rank" | "claim_perk";
  duration?: number;
}

interface ArenaToastContextValue {
  toasts: ArenaToast[];
  history: ArenaToast[];
  addToast: (toast: Omit<ArenaToast, "id" | "timestamp">) => void;
  removeToast: (id: string) => void;
  clearAll: () => void;
  unreadCount: number;
  isHistoryOpen: boolean;
  setIsHistoryOpen: (open: boolean) => void;
  simulateRivalOvertake: () => void;
  simulateTierProximity: () => void;
  simulateTierUnlocked: () => void;
}

const ArenaToastContext = createContext<ArenaToastContextValue | null>(null);

export function useArenaToast() {
  const ctx = useContext(ArenaToastContext);
  if (!ctx) {
    throw new Error("useArenaToast must be used within an ArenaToastProvider");
  }
  return ctx;
}

interface ArenaToastProviderProps {
  children: ReactNode;
  userXp: number;
  userRank: number;
  onOpenTiersModal?: () => void;
  onLogWorkout?: () => void;
  onUserClimb?: (newRank: number) => void;
  onUserRankDrop?: (newRank: number) => void;
}

export function ArenaToastProvider({
  children,
  userXp,
  userRank,
  onOpenTiersModal,
  onLogWorkout,
  onUserClimb,
  onUserRankDrop,
}: ArenaToastProviderProps) {
  const [toasts, setToasts] = useState<ArenaToast[]>([]);
  const [history, setHistory] = useState<ArenaToast[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [hasShownInitialProximity, setHasShownInitialProximity] = useState(false);

  const addToast = useCallback((toastData: Omit<ArenaToast, "id" | "timestamp">) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newToast: ArenaToast = { ...toastData, id, timestamp };

    setToasts((prev) => [newToast, ...prev.slice(0, 3)]);
    setHistory((prev) => [newToast, ...prev.slice(0, 19)]);
    setUnreadCount((prev) => prev + 1);

    if (typeof window !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(50);
      } catch {
        // Ignore devices that block vibration
      }
    }
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setToasts([]);
    setUnreadCount(0);
  }, []);

  const simulateRivalOvertake = useCallback(() => {
    const rivals = [
      { name: "Kabir Mehta", handle: "@kabir_lift", location: "Greater Kailash", volume: "3,800kg" },
      { name: "Vikram Malhotra", handle: "@vikram_iron", location: "Saket", volume: "4,200kg" },
      { name: "Ananya Iyer", handle: "@ananya_run", location: "South Delhi", volume: "2,950kg" },
    ];
    const rival = rivals[Math.floor(Math.random() * rivals.length)];
    const droppedRank = userRank + 1;

    if (onUserRankDrop) {
      onUserRankDrop(droppedRank);
    }

    addToast({
      type: "rank_surpassed",
      title: "Rival passed you on the leaderboard",
      message: `${rival.name} logged a session (+180 XP) and claimed Rank #${userRank}. You moved to #${droppedRank}.`,
      rivalName: rival.name,
      rivalRank: userRank,
      userOldRank: userRank,
      userNewRank: droppedRank,
      actionLabel: "Counter Lift (+150 XP)",
      actionType: "retake_rank",
      duration: 8000,
    });
  }, [addToast, onUserRankDrop, userRank]);

  const simulateTierProximity = useCallback(() => {
    const xpLeft = Math.max(80, 10000 - userXp);

    addToast({
      type: "tier_proximity",
      title: "Approaching Emerald Titan Tier",
      message: `You are ${xpLeft.toLocaleString()} XP away from unlocking Emerald Titan. Next perk: ₹500 Organic Farm Direct credit.`,
      tierId: "emerald",
      targetTierName: "Emerald Titan",
      xpRemaining: xpLeft,
      actionLabel: "Inspect Reward Tiers",
      actionType: "open_tiers",
      duration: 8000,
    });
  }, [addToast, userXp]);

  const simulateTierUnlocked = useCallback(() => {
    addToast({
      type: "tier_unlocked",
      title: "New Reward Tier Unlocked",
      message: "You reached the qualification threshold for Emerald Titan. Your digital voucher is ready to claim.",
      tierId: "emerald",
      targetTierName: "Emerald Titan",
      actionLabel: "Claim Digital Voucher",
      actionType: "claim_perk",
      duration: 9000,
    });
    fireBadgeEquipGlint();
  }, [addToast]);

  useEffect(() => {
    if (hasShownInitialProximity) return;
    const timer = setTimeout(() => {
      if (userXp >= 8000 && userXp < 10000) {
        addToast({
          type: "tier_proximity",
          title: "Tier milestone within reach",
          message: `You are within ${(10000 - userXp).toLocaleString()} XP of Emerald Titan. Keep up your meal logs and compound sets.`,
          tierId: "emerald",
          targetTierName: "Emerald Titan",
          xpRemaining: 10000 - userXp,
          actionLabel: "View Reward Tiers",
          actionType: "open_tiers",
          duration: 7000,
        });
        setHasShownInitialProximity(true);
      }
    }, 3800);

    return () => clearTimeout(timer);
  }, [addToast, hasShownInitialProximity, userXp]);

  const handleAction = (toast: ArenaToast) => {
    removeToast(toast.id);
    if (toast.actionType === "open_tiers" || toast.actionType === "claim_perk") {
      if (onOpenTiersModal) onOpenTiersModal();
    } else if (toast.actionType === "retake_rank") {
      if (onLogWorkout) onLogWorkout();
      if (onUserClimb) {
        onUserClimb(Math.max(1, (toast.userOldRank || userRank) - 1));
      }
    }
  };

  return (
    <ArenaToastContext.Provider
      value={{
        toasts,
        history,
        addToast,
        removeToast,
        clearAll,
        unreadCount,
        isHistoryOpen,
        setIsHistoryOpen,
        simulateRivalOvertake,
        simulateTierProximity,
        simulateTierUnlocked,
      }}
    >
      {children}

      {/* Floating Active Toast Stack */}
      <aside
        aria-label="Arena Notifications"
        aria-live="polite"
        className="fixed top-20 right-3 sm:right-6 z-50 flex flex-col gap-2.5 w-[calc(100vw-1.5rem)] sm:w-[390px] max-w-full pointer-events-none"
      >
        {toasts.map((toast) => (
          <ToastCard
            key={toast.id}
            toast={toast}
            onDismiss={() => removeToast(toast.id)}
            onAction={() => handleAction(toast)}
          />
        ))}
      </aside>

      {/* Notification Center Slide-over Drawer */}
      {isHistoryOpen && (
        <NotificationHistoryDrawer
          history={history}
          onClose={() => {
            setIsHistoryOpen(false);
            setUnreadCount(0);
          }}
          onOpenTiersModal={onOpenTiersModal}
          onSimulateRival={simulateRivalOvertake}
          onSimulateProximity={simulateTierProximity}
        />
      )}
    </ArenaToastContext.Provider>
  );
}

interface ToastCardProps {
  toast: ArenaToast;
  onDismiss: () => void;
  onAction: () => void;
}

function ToastCard({ toast, onDismiss, onAction }: ToastCardProps) {
  const [progress, setProgress] = useState(100);
  const [isPaused, setIsPaused] = useState(false);
  const duration = toast.duration || 6500;

  useEffect(() => {
    if (progress <= 0) {
      onDismiss();
    }
  }, [progress, onDismiss]);

  useEffect(() => {
    if (isPaused) return;
    const interval = 50;
    const step = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => Math.max(0, prev - step));
    }, interval);

    return () => clearInterval(timer);
  }, [duration, isPaused]);

  const isRival = toast.type === "rank_surpassed";
  const isTierProximity = toast.type === "tier_proximity";
  const isTierUnlock = toast.type === "tier_unlocked";

  return (
    <article
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={`pointer-events-auto relative w-full rounded-none p-4 sm:p-5 bg-[var(--bg-surface)] text-[var(--text-primary)] border overflow-hidden transition-colors ${
        isRival
          ? "border-[var(--accent-brand-border)]"
          : "border-[var(--border-hairline)]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left Icon Badge */}
        <div className="shrink-0 pt-0.5">
          {isRival ? (
            <div className="w-9 h-9 rounded-[2px] bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] border border-[var(--accent-brand-border)] flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          ) : isTierUnlock ? (
            <CanvasBadge tier="emerald" emblem="trophy" size={38} interactive={false} />
          ) : isTierProximity && toast.tierId ? (
            <CanvasBadge tier={toast.tierId} emblem="shield" size={38} interactive={false} />
          ) : (
            <div className="w-9 h-9 rounded-[2px] bg-[var(--bg-subtle)] text-[var(--accent-brand)] border border-[var(--border-hairline)] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Content body */}
        <div className="flex-1 min-w-0 pr-1">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`text-[10px] font-mono uppercase tracking-[0.1em] px-1.5 py-0.5 rounded-[2px] border ${
                isRival
                  ? "bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] border-[var(--accent-brand-border)]"
                  : isTierUnlock
                  ? "bg-[var(--accent-positive-subtle)] text-[var(--accent-positive)] border-[var(--border-hairline)]"
                  : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-hairline)]"
              }`}
            >
              {isRival ? "Rival Alert" : isTierUnlock ? "Tier Promotion" : "Tier Proximity"}
            </span>
            <span className="text-[10px] text-[var(--text-secondary)] font-mono tabular-nums">
              {toast.timestamp}
            </span>
          </div>

          <h4 className="text-[13px] font-semibold text-[var(--text-primary)] tracking-tight leading-snug">
            {toast.title}
          </h4>

          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
            {toast.message}
          </p>

          {isTierProximity && toast.xpRemaining !== undefined && (
            <div className="mt-2.5 p-2.5 rounded-[2px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                <span className="text-[var(--text-secondary)]">Distance to {toast.targetTierName}</span>
                <span className="text-[var(--accent-brand)] font-medium">{toast.xpRemaining.toLocaleString()} XP</span>
              </div>
              <div className="w-full h-1 bg-[var(--bg-subtle)] overflow-hidden">
                <div className="h-full bg-[var(--accent-brand)]" style={{ width: "85%" }} />
              </div>
            </div>
          )}

          {toast.actionLabel && (
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={onAction}
                className="px-3 py-1.5 rounded-[2px] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {isRival ? (
                  <Dumbbell className="w-3.5 h-3.5" />
                ) : (
                  <Award className="w-3.5 h-3.5" />
                )}
                <span>{toast.actionLabel}</span>
                <ChevronRight className="w-3 h-3" />
              </button>

              <button
                type="button"
                onClick={onDismiss}
                className="px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-[2px] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded-[2px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer shrink-0"
          aria-label="Dismiss toast"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Auto-dismiss countdown hairline */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--bg-subtle)]">
        <div
          className="h-full bg-[var(--accent-brand)] transition-all linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </article>
  );
}

interface NotificationHistoryDrawerProps {
  history: ArenaToast[];
  onClose: () => void;
  onOpenTiersModal?: () => void;
  onSimulateRival: () => void;
  onSimulateProximity: () => void;
}

function NotificationHistoryDrawer({
  history,
  onClose,
  onOpenTiersModal,
  onSimulateRival,
  onSimulateProximity,
}: NotificationHistoryDrawerProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Notification Center"
      className="fixed inset-0 z-50 flex justify-end bg-[#1F1E1C]/50 backdrop-blur-[2px] animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md h-full bg-[var(--bg-surface)] text-[var(--text-primary)] border-l border-[var(--border-hairline)] flex flex-col">
        {/* Drawer Header */}
        <div className="p-5 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-[2px] bg-[var(--bg-canvas)] text-[var(--accent-brand)] flex items-center justify-center border border-[var(--border-hairline)]">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-[var(--text-primary)]">Notification Center</h3>
              <p className="text-[11px] text-[var(--text-secondary)]">Rival alerts &amp; tier qualification log</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="p-1.5 rounded-[2px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Simulation Controls */}
        <div className="p-4 bg-[var(--bg-canvas)] border-b border-[var(--border-hairline)] space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-[0.1em] text-[var(--text-secondary)] block">
            Test Notifications
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onSimulateRival}
              className="px-3 py-2 rounded-[2px] bg-[var(--bg-surface)] hover:bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] border border-[var(--border-hairline)] hover:border-[var(--accent-brand-border)] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Rival Overtake</span>
            </button>

            <button
              type="button"
              onClick={onSimulateProximity}
              className="px-3 py-2 rounded-[2px] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-hairline)] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-brand)]" />
              <span>Tier Proximity</span>
            </button>
          </div>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {history.length === 0 ? (
            <div className="text-center py-12 text-[var(--text-secondary)] space-y-2">
              <Bell className="w-6 h-6 mx-auto opacity-50" />
              <p className="text-xs">No notifications yet. You are holding your ground.</p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-none border text-xs space-y-1 ${
                  item.type === "rank_surpassed"
                    ? "bg-[var(--accent-brand-subtle)] border-[var(--accent-brand-border)]"
                    : "bg-[var(--bg-canvas)] border-[var(--border-hairline)]"
                }`}
              >
                <div className="flex items-center justify-between text-[10px] text-[var(--text-secondary)] font-mono tabular-nums">
                  <span className="uppercase text-[var(--accent-brand)]">
                    {item.type.replace("_", " ")}
                  </span>
                  <span>{item.timestamp}</span>
                </div>
                <h5 className="font-medium text-[var(--text-primary)] text-[13px]">{item.title}</h5>
                <p className="text-[var(--text-secondary)] leading-relaxed">{item.message}</p>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[var(--bg-canvas)] border-t border-[var(--border-hairline)] flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (onOpenTiersModal) onOpenTiersModal();
              onClose();
            }}
            className="text-xs font-medium text-[var(--accent-brand)] hover:underline flex items-center gap-1.5 cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Open Reward Tiers</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

interface ArenaNotificationBellProps {
  className?: string;
}

export function ArenaNotificationBell({ className = "" }: ArenaNotificationBellProps) {
  const { unreadCount, setIsHistoryOpen } = useArenaToast();

  return (
    <button
      type="button"
      onClick={() => setIsHistoryOpen(true)}
      className={`relative p-2 rounded-[2px] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer ${className}`}
      title="Open Arena Notifications"
      aria-label="Open notifications"
    >
      <Bell className="w-4 h-4" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-[2px] bg-[var(--accent-brand)] text-white font-mono font-medium text-[10px] tabular-nums flex items-center justify-center">
          {unreadCount}
        </span>
      )}
    </button>
  );
}

export function ArenaRivalWatchWidget() {
  const { simulateRivalOvertake, simulateTierProximity, simulateTierUnlocked } = useArenaToast();
  const [autoSimulate, setAutoSimulate] = useState(false);

  useEffect(() => {
    if (!autoSimulate) return;
    const interval = setInterval(() => {
      const actions = [simulateRivalOvertake, simulateTierProximity];
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      randomAction();
    }, 45000);

    return () => clearInterval(interval);
  }, [autoSimulate, simulateRivalOvertake, simulateTierProximity]);

  return (
    <div className="p-5 rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-[var(--accent-brand)]" />
          <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--text-primary)]">
            Live Rival Watch &amp; Notification Simulator
          </span>
        </div>

        <button
          type="button"
          onClick={() => setAutoSimulate(!autoSimulate)}
          className={`px-2.5 py-1 rounded-[2px] text-[10px] font-mono uppercase tracking-[0.06em] transition-colors cursor-pointer flex items-center gap-1.5 w-fit border ${
            autoSimulate
              ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] border-[var(--accent-action)]"
              : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:text-[var(--text-primary)]"
          }`}
        >
          <RotateCcw className={`w-3 h-3 ${autoSimulate ? "animate-spin" : ""}`} />
          <span>{autoSimulate ? "Auto-Alerts On (45s)" : "Auto-Simulate Off"}</span>
        </button>
      </div>

      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
        Preview instant toast notifications for reward tier milestones and leaderboard rank changes.
      </p>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={simulateRivalOvertake}
          className="px-3 py-1.5 rounded-[2px] bg-[var(--accent-brand-subtle)] hover:opacity-90 border border-[var(--accent-brand-border)] text-[var(--accent-brand)] text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Trigger &ldquo;Rival Passed You&rdquo;</span>
        </button>

        <button
          type="button"
          onClick={simulateTierProximity}
          className="px-3 py-1.5 rounded-[2px] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent-brand)]" />
          <span>Trigger &ldquo;Tier Proximity&rdquo;</span>
        </button>

        <button
          type="button"
          onClick={simulateTierUnlocked}
          className="px-3 py-1.5 rounded-[2px] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-positive)]" />
          <span>Trigger &ldquo;Tier Unlocked&rdquo;</span>
        </button>
      </div>
    </div>
  );
}

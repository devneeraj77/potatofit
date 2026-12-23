"use client";

import React, { useEffect } from "react";
import { X, Flame, Award, Check } from "lucide-react";

interface StreakModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function StreakModal({ isOpen, onClose }: StreakModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const daysOfWeek = [
    { day: "Mon", status: "completed", date: "Oct 16" },
    { day: "Tue", status: "completed", date: "Oct 17" },
    { day: "Wed", status: "completed", date: "Oct 18" },
    { day: "Thu", status: "completed", date: "Oct 19" },
    { day: "Fri", status: "completed", date: "Oct 20" },
    { day: "Sat", status: "completed", date: "Oct 21" },
    { day: "Sun", status: "today", date: "Oct 22" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1E1C]/50 backdrop-blur-[2px] animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="streak-modal-title"
        className="relative w-full max-w-md bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-none border border-[var(--border-hairline)] overflow-hidden"
      >
        <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[2px] bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] flex items-center justify-center border border-[var(--accent-brand-border)] shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--accent-brand)]">
                Active Habit Streak
              </p>
              <h3 id="streak-modal-title" className="text-xl font-semibold tracking-tight text-[var(--text-primary)] leading-tight mt-0.5">
                12 Consecutive Days
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close streak modal"
            className="p-1.5 rounded-[2px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
            You have recorded at least one biometric session, workout, or guided breathwork flow every day since October 11.
          </p>

          {/* Weekly Adherence Strip */}
          <div className="p-4 rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
            <div className="flex items-center justify-between text-xs mb-3">
              <span className="text-[var(--text-secondary)]">This week&#39;s protocol adherence</span>
              <span className="text-[var(--accent-positive)] font-mono font-medium tabular-nums">100% Target</span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {daysOfWeek.map((d) => (
                <div
                  key={d.day}
                  className={`py-2 px-1 rounded-[2px] flex flex-col items-center gap-1 border ${
                    d.status === "completed"
                      ? "bg-[var(--accent-positive-subtle)] text-[var(--accent-positive)] border-[var(--border-hairline)]"
                      : "bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] border-[var(--accent-brand-border)]"
                  }`}
                >
                  <span className="text-[10px] font-mono uppercase">{d.day}</span>
                  <div className="w-4 h-4 flex items-center justify-center">
                    {d.status === "completed" ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Flame className="w-3.5 h-3.5" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Milestone Card */}
          <div className="p-3.5 rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-center gap-3">
            <div className="w-9 h-9 rounded-[2px] bg-[var(--bg-surface)] text-[var(--accent-brand)] border border-[var(--border-hairline)] flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-[var(--text-primary)]">Next milestone: 14-Day Vanguard</p>
              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                2 days remaining to unlock the mobility masterclass.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-[2px] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] font-medium text-xs tracking-wide cursor-pointer transition-colors"
          >
            Continue Today
          </button>
        </div>
      </div>
    </div>
  );
}

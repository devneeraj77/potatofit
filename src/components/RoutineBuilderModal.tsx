"use client";

import React, { useState, useEffect } from "react";
import { X, Check, ChevronRight, ArrowLeft, ShieldCheck } from "lucide-react";

interface RoutineBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RoutineBuilderModal({ isOpen, onClose }: RoutineBuilderModalProps) {
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState("hypertrophy");
  const [days, setDays] = useState("4");
  const [equipment, setEquipment] = useState("gym");
  const [saved, setSaved] = useState(false);

  const resetAll = React.useCallback(() => {
    setStep(1);
    setSaved(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") resetAll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, resetAll]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1E1C]/50 backdrop-blur-[2px] animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAll();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="routine-builder-title"
        className="relative w-full max-w-2xl bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-none border border-[var(--border-hairline)] overflow-hidden"
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-5 border-b border-[var(--border-hairline)]">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--accent-brand)]">
              {saved ? "Protocol Ready" : `Routine Architect · Step ${step} of 3`}
            </p>
            <h3 id="routine-builder-title" className="text-xl font-semibold tracking-tight text-[var(--text-primary)] mt-1">
              {saved
                ? "Protocol generated"
                : step === 1
                ? "What is your primary physical objective?"
                : step === 2
                ? "How many training days fit your schedule?"
                : "What equipment do you have access to?"}
            </h3>
          </div>

          <button
            type="button"
            onClick={resetAll}
            aria-label="Close routine builder"
            className="p-1.5 rounded-[2px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hairline progress bar */}
        {!saved && (
          <div className="grid grid-cols-3 h-[2px] bg-[var(--bg-subtle)]">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`transition-colors ${idx <= step ? "bg-[var(--accent-brand)]" : "bg-transparent"}`}
              />
            ))}
          </div>
        )}

        <div className="p-5 sm:p-7">
          {!saved ? (
            <div>
              <p className="text-[13px] text-[var(--text-secondary)] mb-5">
                {step === 1 && "We calibrate load distribution and periodization to match your biological adaptation."}
                {step === 2 && "Consistent recovery days are just as important as high-intensity training days."}
                {step === 3 && "Every movement has biomechanical equivalents regardless of gym setup."}
              </p>

              {/* Step 1 */}
              {step === 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                  {[
                    { id: "hypertrophy", title: "Strength & Hypertrophy", desc: "Build lean muscle mass, maximize force output & bone density." },
                    { id: "longevity", title: "Longevity & Healthspan", desc: "VO2 max conditioning, joint preservation & metabolic flexibility." },
                    { id: "mobility", title: "Movement & Mobility", desc: "Postural balance, thoracic decompression & athletic agility." },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGoal(opt.id)}
                      className={`p-4 text-left transition-colors cursor-pointer ${
                        goal === opt.id
                          ? "bg-[var(--accent-brand-subtle)]"
                          : "bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-xs font-medium text-[var(--text-primary)]">{opt.title}</span>
                        {goal === opt.id && <Check className="w-3.5 h-3.5 text-[var(--accent-brand)] shrink-0 mt-0.5" />}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              )}

              {/* Step 2 */}
              {step === 2 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                  {[
                    { id: "3", title: "3 Days / Week", desc: "Full Body Density splits (Mon / Wed / Fri)" },
                    { id: "4", title: "4 Days / Week", desc: "Upper / Lower Hybrid splits (Mon / Tue / Thu / Fri)" },
                    { id: "5", title: "5 Days / Week", desc: "Push / Pull / Legs + Aerobic Capacity" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDays(opt.id)}
                      className={`p-4 text-left transition-colors cursor-pointer ${
                        days === opt.id
                          ? "bg-[var(--accent-brand-subtle)]"
                          : "bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-xs font-medium text-[var(--text-primary)]">{opt.title}</span>
                        {days === opt.id && <Check className="w-3.5 h-3.5 text-[var(--accent-brand)] shrink-0 mt-0.5" />}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              )}

              {/* Step 3 */}
              {step === 3 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                  {[
                    { id: "gym", title: "Commercial Gym", desc: "Barbells, cables, racks, machines, and kettlebells." },
                    { id: "dumbbells", title: "Home Dumbbells", desc: "Adjustable DB pair, pull-up bar, and resistance bands." },
                    { id: "bodyweight", title: "Minimalist / Calisthenics", desc: "Bodyweight leverage, gymnastics rings, and floor mobility." },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setEquipment(opt.id)}
                      className={`p-4 text-left transition-colors cursor-pointer ${
                        equipment === opt.id
                          ? "bg-[var(--accent-brand-subtle)]"
                          : "bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-xs font-medium text-[var(--text-primary)]">{opt.title}</span>
                        {equipment === opt.id && <Check className="w-3.5 h-3.5 text-[var(--accent-brand)] shrink-0 mt-0.5" />}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between pt-6 border-t border-[var(--border-hairline)] mt-6">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-[2px] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>
                ) : (
                  <div />
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step + 1)}
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-[2px] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-xs font-medium cursor-pointer transition-colors"
                  >
                    <span>Continue</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSaved(true)}
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-[2px] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-xs font-medium cursor-pointer transition-colors"
                  >
                    <span>Generate Protocol</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[2px] bg-[var(--accent-positive-subtle)] border border-[var(--border-hairline)] text-[var(--accent-positive)] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                  Your <strong className="text-[var(--text-primary)] font-medium">{days}-Day {goal.toUpperCase()}</strong> routine for <strong className="text-[var(--text-primary)] font-medium">{equipment}</strong> is loaded into your dashboard.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                <div className="bg-[var(--bg-canvas)] p-3.5">
                  <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[var(--text-secondary)]">Weekly Volume</p>
                  <p className="text-xs font-mono font-medium tabular-nums text-[var(--text-primary)] mt-1">16–20 Work Sets</p>
                </div>
                <div className="bg-[var(--bg-canvas)] p-3.5">
                  <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[var(--text-secondary)]">Recovery Cadence</p>
                  <p className="text-xs font-mono font-medium tabular-nums text-[var(--text-primary)] mt-1">{7 - parseInt(days, 10)} Rest &amp; Mob Days</p>
                </div>
                <div className="bg-[var(--bg-canvas)] p-3.5">
                  <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[var(--text-secondary)]">Overload Scheme</p>
                  <p className="text-xs font-mono font-medium tabular-nums text-[var(--accent-positive)] mt-1">+2.5% / 10-day block</p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={resetAll}
                  className="px-6 py-2.5 rounded-[2px] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-xs font-medium cursor-pointer transition-colors"
                >
                  Start First Workout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

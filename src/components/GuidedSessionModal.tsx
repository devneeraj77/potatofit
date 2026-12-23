"use client";

import React, { useState, useEffect } from "react";
import { X, Play, Pause, RotateCcw, SkipForward } from "lucide-react";

interface GuidedSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const steps = [
  {
    title: "Diaphragmatic ribcage breathing",
    duration: 60,
    target: "Vagal reset",
    cue: "Place one hand on your belly and one on your lower ribs. Inhale for 4 seconds allowing lateral expansion, then exhale gently through pursed lips.",
  },
  {
    title: "Lunge with thoracic twist",
    duration: 90,
    target: "Hips & thoracic spine",
    cue: "Step your right leg into a deep lunge. Place both hands inside your foot, open your right arm upward, then switch sides at 45 seconds.",
  },
  {
    title: "Cat-cow spinal articulation",
    duration: 60,
    target: "Spine mobility",
    cue: "On hands and knees, move slowly vertebra by vertebra from tailbone to neck into extension, then reverse cleanly on a full exhale.",
  },
  {
    title: "90/90 hip rotation flow",
    duration: 90,
    target: "Hip capsule",
    cue: "Sit with both knees at 90 degrees. Hinge forward with a neutral spine, pause, then rotate smoothly to the opposite side.",
  },
];

export default function GuidedSessionModal({ isOpen, onClose }: GuidedSessionModalProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(60);

  const currentStep = steps[currentStepIdx];

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen && isPlaying) {
      timer = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev > 1) return prev - 1;
          if (currentStepIdx < steps.length - 1) {
            setCurrentStepIdx((s) => s + 1);
            return steps[currentStepIdx + 1].duration;
          }
          setIsPlaying(false);
          return 0;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isOpen, isPlaying, currentStepIdx]);

  const handleNextStep = () => {
    if (currentStepIdx < steps.length - 1) {
      const nextIdx = currentStepIdx + 1;
      setCurrentStepIdx(nextIdx);
      setSecondsRemaining(steps[nextIdx].duration);
    }
  };

  const resetSession = () => {
    setIsPlaying(false);
    setCurrentStepIdx(0);
    setSecondsRemaining(steps[0].duration);
  };

  if (!isOpen) return null;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1E1C]/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setIsPlaying(false);
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-none text-[var(--text-primary)] shadow-[0_16px_48px_rgba(31,30,28,0.14)]"
      >
        <div className="px-6 py-5 border-b border-[var(--border-hairline)] flex items-start justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-[12px] text-[var(--text-secondary)]">
              5-minute guided recovery · Step {currentStepIdx + 1} of {steps.length}
            </p>
            <h3 className="font-heading text-xl font-semibold">
              Mobility &amp; breath reset
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onClose();
            }}
            aria-label="Close guided session"
            className="w-8 h-8 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-none cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Hairline progress segments */}
          <div className="grid grid-cols-4 gap-1">
            {steps.map((_, idx) => (
              <div
                key={idx}
                className={`h-1 transition-colors ${
                  idx < currentStepIdx
                    ? "bg-[var(--text-primary)]"
                    : idx === currentStepIdx
                      ? "bg-[var(--accent-brand)]"
                      : "bg-[var(--bg-subtle)]"
                }`}
              />
            ))}
          </div>

          <div className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[12px] text-[var(--accent-brand)]">{currentStep.target}</p>
                <h4 className="text-[17px] font-semibold mt-0.5">{currentStep.title}</h4>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono text-3xl font-medium text-[var(--text-primary)] tabular-nums">
                  {formatTime(secondsRemaining)}
                </span>
                <p className="text-[11px] text-[var(--text-secondary)]">remaining</p>
              </div>
            </div>

            <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed pt-3 border-t border-[var(--border-hairline)]">
              {currentStep.cue}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={resetSession}
              aria-label="Reset session"
              className="w-11 h-11 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-none cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((v) => !v)}
              className="h-11 px-7 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? "Pause" : secondsRemaining === 0 ? "Restart" : "Start session"}</span>
            </button>

            <button
              type="button"
              onClick={handleNextStep}
              disabled={currentStepIdx >= steps.length - 1}
              aria-label="Next step"
              className="w-11 h-11 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-35 rounded-none cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

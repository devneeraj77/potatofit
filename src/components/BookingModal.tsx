"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { Coach } from "./CoachesGrid";

interface BookingModalProps {
  coach: Coach | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingModal({ coach, isOpen, onClose }: BookingModalProps) {
  const [selectedDate, setSelectedDate] = useState("Tomorrow, Oct 23");
  const [selectedTime, setSelectedTime] = useState("11:30 AM");
  const [note, setNote] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);

  if (!isOpen || !coach) return null;

  const dates = [
    { label: "Tomorrow, Oct 23", slots: "4 slots" },
    { label: "Thursday, Oct 24", slots: "2 slots" },
    { label: "Friday, Oct 25", slots: "3 slots" },
    { label: "Monday, Oct 28", slots: "5 slots" },
  ];

  const times = ["09:00 AM", "11:30 AM", "02:00 PM", "04:30 PM"];

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    setIsConfirmed(true);
  };

  const handleClose = () => {
    setIsConfirmed(false);
    onClose();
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
        className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-none text-[var(--text-primary)] max-h-[92vh] overflow-y-auto shadow-[0_16px_48px_rgba(31,30,28,0.14)]"
      >
        <div className="px-6 py-5 border-b border-[var(--border-hairline)] flex items-start justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-[12px] text-[var(--text-secondary)]">
              1-on-1 consultation
            </p>
            <h3 className="font-heading text-xl font-semibold">
              {isConfirmed ? "Consultation confirmed" : `Book with ${coach.name}`}
            </h3>
            <p className="text-[12px] text-[var(--text-secondary)]">
              {coach.credentials} · {coach.role}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close booking dialog"
            className="w-8 h-8 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-none cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {!isConfirmed ? (
            <form onSubmit={handleBook} className="space-y-5">
              <div className="space-y-2">
                <span className="block text-[12px] text-[var(--text-secondary)]">
                  Select date
                </span>
                <div className="bento-grid grid-cols-2">
                  {dates.map((d) => {
                    const active = selectedDate === d.label;
                    return (
                      <button
                        type="button"
                        key={d.label}
                        onClick={() => setSelectedDate(d.label)}
                        className={`p-3 text-left transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)]"
                            : "bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/60"
                        }`}
                      >
                        <span className="block text-[13px] font-medium">{d.label}</span>
                        <span className="block font-mono text-[11px] opacity-75 mt-0.5">
                          {d.slots}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-[12px] text-[var(--text-secondary)]">
                  Select time (45-min video call)
                </span>
                <div className="bento-grid grid-cols-2 sm:grid-cols-4">
                  {times.map((t) => {
                    const active = selectedTime === t;
                    return (
                      <button
                        type="button"
                        key={t}
                        onClick={() => setSelectedTime(t)}
                        className={`h-10 font-mono text-[12px] transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-medium"
                            : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="booking-note" className="block text-[12px] text-[var(--text-secondary)]">
                  Focus or concern (optional)
                </label>
                <textarea
                  id="booking-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="e.g. Marathon fueling plan, protein recovery targets..."
                  className="w-full p-3 rounded-none border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-brand)]"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-[13px] font-medium transition-colors cursor-pointer"
              >
                Confirm consultation
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="p-4 border border-[var(--accent-positive)]/40 bg-[var(--accent-positive-subtle)] text-[13px] space-y-1">
                <p className="font-medium text-[var(--accent-positive)]">
                  Reserved with {coach.name}
                </p>
                <p className="font-mono text-[12px] text-[var(--text-primary)]">
                  {selectedDate} · {selectedTime}
                </p>
              </div>
              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                A private video link and brief intake checklist have been prepared for your
                session.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="w-full h-11 rounded-none bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-[13px] font-medium cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

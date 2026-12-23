"use client";

import React, { useState } from "react";
import { Mail, Sparkles, ArrowRight, Shield, Lock, CheckCircle2 } from "lucide-react";

export default function ConversionAnchor() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setSubmitted(true);
  };

  return (
    <section className="py-16 sm:py-24 bg-[#F4F6F5] dark:bg-[var(--bg-canvas)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Wide, rounded-none container card in deep obsidian with vibrant cyber lime lighting accents */}
        <div className="relative overflow-hidden rounded-none bg-[var(--bg-surface)] text-[var(--text-primary)] dark:text-white p-8 sm:p-12 lg:p-16 shadow-2xl border border-[var(--border-hairline)] dark:border-[var(--border-hairline)]">
          
          {/* Subtle Ambient Lighting Accents */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-[var(--bg-subtle)] dark:bg-[var(--bg-subtle)] rounded-full hidden pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#7A5A00]/10 dark:bg-[var(--accent-brand-subtle)] rounded-full hidden pointer-events-none" />
          <div className="absolute top-1/2 left-1/3 -translate-y-1/2 w-64 h-64 bg-[var(--bg-canvas)] dark:bg-[var(--accent-brand-subtle)] rounded-full hidden pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto text-center">
            
            {/* Top Micro-Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-canvas)] dark:bg-[var(--bg-subtle)] backdrop-blur-md border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-[#505445] dark:text-[var(--accent-brand)] text-xs font-bold tracking-wider uppercase mb-6">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
              <span>LIMITED FOUNDING MEMBER COHORT</span>
            </div>

            {/* Headline */}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[var(--text-primary)] dark:text-white leading-tight">
              Ready to Reset Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#505445] to-[#7A5A00] dark:from-[#FFFFFF] dark:via-[var(--accent-brand)] dark:to-[#B44C3B]">Daily Rhythm?</span>
            </h2>

            {/* Description */}
            <p className="mt-4 text-base sm:text-lg text-[#505445] dark:text-[var(--text-secondary)] leading-relaxed max-w-2xl mx-auto font-normal">
              Unlock adaptive resistance training splits, metabolic nutrition fuel blueprints, and restorative sleep hygiene protocols tailored specifically to your body.
            </p>

            {/* Quick Onboarding Email Input */}
            <div className="mt-8 max-w-xl mx-auto">
              {!submitted ? (
                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="relative w-full">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#505445] dark:text-[var(--text-secondary)]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                      }}
                      placeholder="Enter your primary email..."
                      className="w-full pl-11 pr-4 py-4 rounded-none bg-white dark:bg-[var(--bg-canvas)] text-[var(--text-primary)] dark:text-white placeholder:text-[#505445] dark:placeholder:text-[var(--text-secondary)] border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#757761] dark:focus:ring-[var(--accent-brand)] shadow-lg"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-4 rounded-none bg-[var(--accent-action)] hover:brightness-110 text-[var(--accent-action-fg)] text-sm font-black tracking-wide shadow-lg shadow-none hover:shadow-xl transition-all duration-200 active:scale-95 whitespace-nowrap cursor-pointer flex items-center justify-center gap-2 shrink-0"
                  >
                    <span>Start 7-Day Free Trial</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </form>
              ) : (
                <div className="p-6 rounded-none bg-[var(--bg-canvas)] dark:bg-[var(--bg-subtle)] backdrop-blur-md border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] text-[var(--text-primary)] dark:text-white animate-in zoom-in-95 duration-300">
                  <div className="w-12 h-12 rounded-full bg-[var(--accent-action)] text-[var(--accent-action-fg)] flex items-center justify-center mx-auto mb-3 shadow-md">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold">Welcome to Uchitatvam!</h3>
                  <p className="text-sm text-[#505445] dark:text-[var(--text-secondary)] mt-1">
                    Your 7-day full access pass and onboarding assessment link have been dispatched to{" "}
                    <strong className="text-[var(--text-primary)] dark:text-white underline font-mono">{email}</strong>.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setEmail("");
                    }}
                    className="mt-4 text-xs text-[var(--text-primary)] dark:text-[var(--accent-brand)] hover:underline font-semibold"
                  >
                    Register another email
                  </button>
                </div>
              )}

              {error && <p className="text-[var(--text-primary)] dark:text-[var(--accent-brand)] bg-[var(--bg-subtle)] dark:bg-[var(--bg-canvas)] border border-[var(--border-hairline)] dark:border-[var(--accent-brand-border)] px-3 py-1.5 rounded-lg text-xs font-semibold mt-2 text-left">{error}</p>}
            </div>

            {/* Guarantee and Zero Credit Card Notice */}
            <div className="mt-8 pt-6 border-t border-[var(--border-hairline)] dark:border-[var(--border-hairline)] flex flex-wrap items-center justify-center gap-6 text-xs text-[#505445] dark:text-[var(--text-secondary)] font-medium">
              <span className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                <span>7-day free trial guarantee</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                <span>Zero credit card required</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                <span>Cancel anytime in 1 tap</span>
              </span>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

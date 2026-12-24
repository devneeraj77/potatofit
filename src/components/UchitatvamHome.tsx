"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FuelTelemetryProvider } from "@/components/FuelTelemetryContext";
import PrecisionNavbar from "@/components/PrecisionNavbar";
import BiometricFuelStudio from "@/components/BiometricFuelStudio";
import BiometricTelemetryGrid from "@/components/BiometricTelemetryGrid";
import Footer from "@/components/Footer";
import SignInModal from "@/components/SignInModal";
import BookingModal from "@/components/BookingModal";
import type { PrecisionCoach } from "@/lib/precision-fuel-data";

const PLANNER_LINKS = [
  {
    index: "01",
    title: "Budget Planner",
    desc: "Personal, family & batch grocery plans with member body nutrition.",
    href: "/budget-planner",
  },
  {
    index: "02",
    title: "Balanced Diet (1–120)",
    desc: "Full-day Indian meal plans with downloadable PDF reports.",
    href: "/balanced-diet",
  },
  {
    index: "03",
    title: "BMI Meter",
    desc: "Interactive health index gauge and macro calibration.",
    href: "/bmi-meter",
  },
  {
    index: "04",
    title: "Weight & Ideal Ages",
    desc: "Height, age & lifespan weight reference charts in kg.",
    href: "/weight-guide",
  },
];

function UchitatvamHomeContent() {
  const router = useRouter();
  const { data: session } = useSession();
  const isAuthenticated = Boolean(session?.user?.email);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "signup">("login");
  const [selectedCoach, setSelectedCoach] = useState<PrecisionCoach | null>(null);

  const openAuth = (mode: "login" | "signup") => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const openDashboard = () => {
    if (!isAuthenticated) {
      openAuth("login");
      return;
    }
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PrecisionNavbar
        onOpenSignIn={() => openAuth("login")}
        onStartFuelPlan={() => {
          document.getElementById("fuel-engine")?.scrollIntoView({ behavior: "smooth" });
        }}
        onOpenDashboard={openDashboard}
      />

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16 sm:space-y-20">
        {/* Refined Japanese Bento Hero */}
        <section className="space-y-8 border-b border-[var(--border-hairline)] pb-12 sm:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-8 space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent-brand)]">
                Uchitatvam · Appropriateness
              </p>
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-[-0.03em] leading-[1.06] text-[var(--text-primary)]">
                Precision nutrition mapped to local Indian kitchens.
              </h1>
              <p className="text-[15px] sm:text-[17px] text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                Calibrate daily macros from your body fixtures and wearable activity, build affordable mandi-based meal plans for individuals or families, and track biometric readiness with zero clutter.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Link
                href="/budget-planner"
                className="inline-flex items-center justify-center gap-2 h-11 px-6 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-none text-[13.5px] font-medium transition-colors whitespace-nowrap"
              >
                <span>Open Budget Planner</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => openAuth("signup")}
                className="inline-flex items-center justify-center gap-2 h-11 px-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] rounded-none text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Create free account</span>
              </button>
            </div>
          </div>

          {/* 4-cell Hairline Bento Quick Tools Strip */}
          <div className="bento-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {PLANNER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="bento-cell group p-5 flex flex-col justify-between gap-4 hover:bg-[var(--bg-subtle)]/60 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                      {item.index}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--accent-brand)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h2>
                  <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Section 01: Wearable Streams & Meal Box Studio */}
        <BiometricFuelStudio
          onOpenDashboard={openDashboard}
          isAuthenticated={isAuthenticated}
        />

        {/* Section 02 & 03: Biometrics Telemetry & Specialists */}
        <BiometricTelemetryGrid onBookCoach={(coach) => setSelectedCoach(coach)} />
      </main>

      <Footer />

      <SignInModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onOpenDashboard={openDashboard}
        initialMode={authModalMode}
      />

      <BookingModal
        coach={selectedCoach}
        isOpen={Boolean(selectedCoach)}
        onClose={() => setSelectedCoach(null)}
      />
    </div>
  );
}

export default function UchitatvamHome() {
  return (
    <FuelTelemetryProvider>
      <UchitatvamHomeContent />
    </FuelTelemetryProvider>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Trophy,
  Crown,
  Lock,
  Sparkles,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  Store,
} from "lucide-react";
import CanvasBadge, { BadgeTier, BadgeRarity, EmblemType } from "./CanvasBadge";
import { fireTierUnlockConfetti, fireBadgeEquipGlint } from "@/lib/confetti";

export interface RewardBadgeItem {
  id: string;
  name: string;
  tier: BadgeTier;
  rarity: BadgeRarity;
  emblem: EmblemType;
  requirement: string;
  lore: string;
  isUnlocked: boolean;
}

export interface DigitalPerkItem {
  id: string;
  title: string;
  type: "voucher" | "aura" | "feature" | "perk";
  valueDescription: string;
  voucherCode?: string;
  isUnlocked: boolean;
  isClaimed: boolean;
}

export interface TierData {
  id: BadgeTier;
  tierNumber: number;
  name: string;
  title: string;
  xpThreshold: number;
  rankThreshold: string;
  accentGlow: string;
  gradientText: string;
  tagline: string;
  badges: RewardBadgeItem[];
  perks: DigitalPerkItem[];
}

interface RewardTiersModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentXp: number;
  currentRank: number;
  equippedBadgeId?: string;
  onEquipBadge?: (badgeId: string, badgeName: string) => void;
  onTriggerConfetti?: () => void;
}

export default function RewardTiersModal({
  isOpen,
  onClose,
  currentXp,
  currentRank,
  equippedBadgeId = "apex_contender",
  onEquipBadge,
  onTriggerConfetti,
}: RewardTiersModalProps) {
  // Selected tier for inspection
  const [selectedTierId, setSelectedTierId] = useState<BadgeTier>("gold");

  // Selected badge for deep inspection within tier
  const [selectedBadgeId, setSelectedBadgeId] = useState<string>("apex_contender");

  // Active equipped badge
  const [activeBadge, setActiveBadge] = useState<string>(equippedBadgeId);

  // Claimed Rewards state tracking with simulated persistence
  const [claimedCodes, setClaimedCodes] = useState<Record<string, string>>({
    rew_kirana_50: "KIRANA-BRONZE-50",
    rew_avatar_ring: "ACTIVATED",
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Keyboard shortcut (Escape to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Master Tier Data Structure
  const tiers: TierData[] = [
    {
      id: "bronze",
      tierNumber: 1,
      name: "Bronze Pioneer",
      title: "Foundational Vitality",
      xpThreshold: 0,
      rankThreshold: "Open to All Contenders",
      accentGlow: "rgba(217, 119, 6, 0.25)",
      gradientText: "from-amber-400 via-amber-200 to-amber-500",
      tagline: "Foundational mastery of hyper-local nutrition & introductory mobility habits.",
      badges: [
        {
          id: "kirana_scout",
          name: "Kirana Scout",
          tier: "bronze",
          rarity: "Common",
          emblem: "leaf",
          requirement: "Log 3 meals sourced directly from neighborhood vendors or street markets.",
          lore: "Recognizes athletes who uncover pure local power in roasted sattu, seasonal mustard greens, and market paneer.",
          isUnlocked: true,
        },
        {
          id: "pacer_novice",
          name: "Pacer Novice",
          tier: "bronze",
          rarity: "Common",
          emblem: "compass",
          requirement: "Complete first 3 verified hypertrophy or mobility routines in FitMeal.",
          lore: "Neuromuscular adaptation begins here. The initial sessions forge the motor patterns of a champion.",
          isUnlocked: true,
        },
      ],
      perks: [
        {
          id: "rew_radar_basic",
          title: "FitMeal Hyper-Local Macro Radar",
          type: "feature",
          valueDescription: "Unlocks live ingredient swap matrix & radius pricing within 5km.",
          isUnlocked: true,
          isClaimed: true,
        },
        {
          id: "rew_kirana_50",
          title: "₹50 Kirana Fuel Grocery Voucher",
          type: "voucher",
          valueDescription: "Redeemable at South Delhi grain merchants & fresh street vendors.",
          voucherCode: "KIRANA-BRONZE-50",
          isUnlocked: true,
          isClaimed: true,
        },
      ],
    },
    {
      id: "silver",
      tierNumber: 2,
      name: "Silver Vanguard",
      title: "Progressive Overload",
      xpThreshold: 2500,
      rankThreshold: "Top 200 Contenders",
      accentGlow: "rgba(226, 231, 222, 0.25)",
      gradientText: "from-[#E2E7DE] via-[#CBD2C7] to-[#A0A594]",
      tagline: "Demonstrated discipline, compound mechanical tension, and strict hydration adherence.",
      badges: [
        {
          id: "hypertrophy_grinder",
          name: "Hypertrophy Grinder",
          tier: "silver",
          rarity: "Rare",
          emblem: "dumbbell",
          requirement: "Accumulate 15,000kg of cumulative mechanical work across squat, deadlift, and press.",
          lore: "Forged in compound iron. Every rep verified through progressive overload logs.",
          isUnlocked: currentXp >= 2500,
        },
        {
          id: "hydration_disciplined",
          name: "Hydration Disciplined",
          tier: "silver",
          rarity: "Rare",
          emblem: "lightning",
          requirement: "Hit 3.0L daily water intake for 10 consecutive logged days.",
          lore: "Cellular hydration drives protein synthesis, cognitive latency, and muscular recovery.",
          isUnlocked: currentXp >= 2500,
        },
      ],
      perks: [
        {
          id: "rew_avatar_ring",
          title: "Silver Vanguard Avatar Ring",
          type: "aura",
          valueDescription: "Brushed platinum and silver contour surrounding your arena nameplate.",
          isUnlocked: currentXp >= 2500,
          isClaimed: true,
        },
        {
          id: "rew_audio_breath",
          title: "Box Breathing Guided Frequencies",
          type: "perk",
          valueDescription: "Unlocks 4 binaural recovery frequencies inside the 5-minute parasympathetic visualizer.",
          isUnlocked: currentXp >= 2500,
          isClaimed: !!claimedCodes["rew_audio_breath"],
        },
      ],
    },
    {
      id: "gold",
      tierNumber: 3,
      name: "Gold Champion",
      title: "Apex Contender",
      xpThreshold: 5000,
      rankThreshold: "Top 50 Global (Active Tier)",
      accentGlow: "rgba(245, 158, 11, 0.3)",
      gradientText: "from-amber-200 via-yellow-400 to-amber-500",
      tagline: "Elite contenders dominating South Delhi regional and global competitive boards.",
      badges: [
        {
          id: "apex_contender",
          name: "Apex Contender",
          tier: "gold",
          rarity: "Epic",
          emblem: "trophy",
          requirement: "Breach the Global Top 50 (#42 active) with 5,000+ verified Arena XP.",
          lore: "Reserved for the upper 1% of athletes who master kitchen precision and floor discipline in synergy.",
          isUnlocked: currentXp >= 5000,
        },
        {
          id: "sourcing_maestro",
          name: "Sourcing Maestro",
          tier: "gold",
          rarity: "Epic",
          emblem: "leaf",
          requirement: "Prepare 15 high-protein meals under ₹120 using seasonal greens and street pulses.",
          lore: "Proving world-class hypertrophy does not demand imported synthetic isolates.",
          isUnlocked: currentXp >= 5000,
        },
        {
          id: "unbroken_steel",
          name: "Unbroken Steel",
          tier: "gold",
          rarity: "Epic",
          emblem: "flame",
          requirement: "Maintain a 14-day unbroken vitality streak with daily mobility & sleep logs.",
          lore: "Consistency triumphs over circumstance. The streak burns unwavering.",
          isUnlocked: currentXp >= 5000,
        },
      ],
      perks: [
        {
          id: "rew_kirana_250",
          title: "₹250 Local Kirana Fuel Voucher",
          type: "voucher",
          valueDescription: "Direct grocery balance for sattu, paneer, sprouts, and nuts at verified Delhi merchants.",
          voucherCode: "KIRANA-APEX-8420",
          isUnlocked: currentXp >= 5000,
          isClaimed: !!claimedCodes["rew_kirana_250"],
        },
        {
          id: "rew_arena_glow",
          title: "Gold Shimmer Arena Row Glow",
          type: "aura",
          valueDescription: "Illuminates your position on live leaderboards with an animated golden shimmer halo.",
          isUnlocked: currentXp >= 5000,
          isClaimed: !!claimedCodes["rew_arena_glow"],
        },
        {
          id: "rew_coach_priority",
          title: "Coach Priority Video Queue",
          type: "perk",
          valueDescription: "Guaranteed same-day booking window with Coach Sarah Jenkins & Dr. Marcus Vance.",
          isUnlocked: currentXp >= 5000,
          isClaimed: !!claimedCodes["rew_coach_priority"],
        },
      ],
    },
    {
      id: "emerald",
      tierNumber: 4,
      name: "Emerald Titan",
      title: "Biomechanical Vanguard",
      xpThreshold: 10000,
      rankThreshold: "Top 25 Contenders",
      accentGlow: "rgba(180, 76, 59, 0.14)",
      gradientText: "from-[var(--accent-brand)] via-[var(--text-primary)] to-[var(--accent-brand)]",
      tagline: "Masters of physical resilience, sustainable clean fueling, and local community leadership.",
      badges: [
        {
          id: "sub_25_elite",
          name: "Sub-25 Elite",
          tier: "emerald",
          rarity: "Epic",
          emblem: "shield",
          requirement: "Reach and defend a Top 25 ranking globally for at least 7 consecutive days.",
          lore: "Dictating the tournament pace. You inspire the entire South Delhi cohort.",
          isUnlocked: currentXp >= 10000,
        },
        {
          id: "centurion_lifter",
          name: "Centurion Lifter",
          tier: "emerald",
          rarity: "Legendary",
          emblem: "dumbbell",
          requirement: "Log over 50,000kg cumulative volume in compound movements.",
          lore: "Fifty tons moved with textbook precision, zero ego lifting, and perfect cadence.",
          isUnlocked: currentXp >= 10000,
        },
      ],
      perks: [
        {
          id: "rew_emerald_particles",
          title: "Emerald Particle Profile Halo",
          type: "aura",
          valueDescription: "Continuous floating jade embers orbiting your profile badge across the entire platform.",
          isUnlocked: currentXp >= 10000,
          isClaimed: !!claimedCodes["rew_emerald_particles"],
        },
        {
          id: "rew_farm_box",
          title: "₹500 Organic Farm Direct Credit",
          type: "voucher",
          valueDescription: "Covers cold-pressed oils, unpolished farm lentils, and artisanal tofu deliveries.",
          voucherCode: "FARM-DIRECT-TITAN",
          isUnlocked: currentXp >= 10000,
          isClaimed: !!claimedCodes["rew_farm_box"],
        },
      ],
    },
    {
      id: "apex",
      tierNumber: 5,
      name: "Apex Legend",
      title: "Immortal Pantheon",
      xpThreshold: 20000,
      rankThreshold: "Top 10 Grandmasters",
      accentGlow: "rgba(180, 76, 59, 0.18)",
      gradientText: "from-[var(--accent-brand)] via-[var(--text-primary)] to-[var(--accent-positive)]",
      tagline: "The immortal pantheon of FitMeal athletes. Absolute perfection of nutrition & power output.",
      badges: [
        {
          id: "crown_of_olympus",
          name: "Crown of Olympus",
          tier: "apex",
          rarity: "Legendary",
          emblem: "crown",
          requirement: "Finish in the Top 3 of an official 30-day global tournament season.",
          lore: "Permanent inscription in the FitMeal Hall of Champions for all future seasons.",
          isUnlocked: currentXp >= 20000,
        },
        {
          id: "omni_master",
          name: "Omni-Discipline Master",
          tier: "apex",
          rarity: "Legendary",
          emblem: "star",
          requirement: "Score 95%+ simultaneously in Sleep Readiness, Nutrition Adherence, and Volume.",
          lore: "A bio-harmonized athlete functioning at the peak of human capability.",
          isUnlocked: currentXp >= 20000,
        },
      ],
      perks: [
        {
          id: "rew_physical_trophy",
          title: "Custom Cast-Iron Apex Trophy",
          type: "perk",
          valueDescription: "Laser-engraved steel crest with your name and season rank shipped to your home.",
          isUnlocked: currentXp >= 20000,
          isClaimed: !!claimedCodes["rew_physical_trophy"],
        },
        {
          id: "rew_grocery_stipend",
          title: "₹2,000 Monthly Kirana Stipend",
          type: "voucher",
          valueDescription: "Sponsored recurring monthly grocery credit for your optimal high-protein meal prep.",
          voucherCode: "APEX-STIPEND-LEGEND",
          isUnlocked: currentXp >= 20000,
          isClaimed: !!claimedCodes["rew_grocery_stipend"],
        },
      ],
    },
  ];

  // Current active tier (for David Kim: Gold Champion with 8,420 XP)
  const activeTier = tiers.find((t) => currentXp >= t.xpThreshold && (t.id === "apex" || currentXp < 10000)) || tiers[2];
  const inspectedTier = tiers.find((t) => t.id === selectedTierId) || activeTier;

  // Find inspected badge object
  const allBadges = tiers.flatMap((t) => t.badges);
  const activeInspectedBadge =
    allBadges.find((b) => b.id === selectedBadgeId) || inspectedTier.badges[0];

  // Milestone progression mathematics
  const nextTierIndex = tiers.findIndex((t) => t.id === activeTier.id) + 1;
  const nextTier = nextTierIndex < tiers.length ? tiers[nextTierIndex] : null;
  const xpNeeded = nextTier ? Math.max(0, nextTier.xpThreshold - currentXp) : 0;
  const tierSpan = nextTier ? nextTier.xpThreshold - activeTier.xpThreshold : 10000;
  const tierProgressPercent = nextTier
    ? Math.min(100, Math.max(0, ((currentXp - activeTier.xpThreshold) / tierSpan) * 100))
    : 100;

  // Claim digital reward handler
  const handleClaim = (perk: DigitalPerkItem) => {
    if (!perk.isUnlocked) return;
    const code = perk.voucherCode || `KIRANA-${perk.id.replace("rew_", "").toUpperCase()}`;
    setClaimedCodes((prev) => ({ ...prev, [perk.id]: code }));
    setToastMessage(`🎁 Claimed ${perk.title}!`);
    fireTierUnlockConfetti();
    if (onTriggerConfetti) onTriggerConfetti();
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Equip badge handler
  const handleEquip = (badge: RewardBadgeItem) => {
    if (!badge.isUnlocked) return;
    setActiveBadge(badge.id);
    if (onEquipBadge) {
      onEquipBadge(badge.id, badge.name);
    }
    setToastMessage(`🛡️ Equipped "${badge.name}" to your athlete profile!`);
    fireBadgeEquipGlint();
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Copy code handler
  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <dialog
      open
      aria-modal="true"
      aria-labelledby="reward-tiers-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 m-0 w-screen h-screen max-w-none max-h-none p-2 sm:p-4 md:p-6 lg:p-8 bg-[#1F1E1C]/50 backdrop-blur-[2px] flex items-center justify-center animate-in fade-in duration-150 border-none overflow-hidden"
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 z-60 bg-[var(--accent-action)] text-[var(--accent-action-fg)] px-4 sm:px-5 py-2 rounded-[2px] border border-[var(--border-hairline)] text-xs font-medium flex items-center gap-2 animate-in slide-in-from-top-4 duration-200">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent-brand)]" />
          <span className="text-[11px] sm:text-xs">{toastMessage}</span>
        </div>
      )}

      {/* Main Semantic Card Container */}
      <div className="relative w-full max-w-5xl max-h-[96vh] sm:max-h-[92vh] rounded-none bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)] flex flex-col overflow-hidden">
        {/* 1. Header */}
        <header className="relative z-10 px-4 sm:px-6 md:px-7 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[2px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-center justify-center shrink-0">
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--accent-brand)]" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--accent-brand)] truncate">
                  Global Arena · Season 4
                </span>
                <span className="text-[var(--border-hairline)] text-xs hidden sm:inline">/</span>
                <span className="text-[11px] text-[var(--text-secondary)] hidden sm:inline">Prestige Progression</span>
              </div>
              <h2
                id="reward-tiers-modal-title"
                className="text-base sm:text-xl font-semibold tracking-tight text-[var(--text-primary)] mt-0.5 truncate"
              >
                Reward Tiers &amp; Badges
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-[2px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs font-mono tabular-nums">
              <span className="text-[var(--text-secondary)] font-sans">David Kim</span>
              <span className="text-[var(--border-hairline)]">|</span>
              <span className="font-medium text-[var(--text-primary)]">#{currentRank}</span>
              <span className="text-[var(--border-hairline)]">|</span>
              <span className="font-medium text-[var(--accent-brand)]">{currentXp.toLocaleString()} XP</span>
            </div>

            <div className="sm:hidden flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[10px] font-mono tabular-nums">
              <span className="font-medium text-[var(--text-primary)]">#{currentRank}</span>
              <span className="text-[var(--border-hairline)]">·</span>
              <span className="font-medium text-[var(--accent-brand)]">{currentXp.toLocaleString()} XP</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-[2px] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* 2. Milestone Track */}
        <nav aria-label="Reward Tiers Progression" className="relative z-10 px-3 sm:px-6 md:px-7 py-3 sm:py-4 bg-[var(--bg-canvas)] border-b border-[var(--border-hairline)] shrink-0">
          <div className="grid grid-cols-5 gap-1 sm:gap-2 relative">
            <div className="absolute top-5 sm:top-6 left-6 right-6 h-px bg-[var(--border-hairline)] -z-0" />
            <div
              className="absolute top-5 sm:top-6 left-6 h-[2px] bg-[var(--accent-brand)] -z-0 transition-all duration-500"
              style={{ width: `${Math.min(90, Math.max(8, ((activeTier.tierNumber - 0.5) / 5) * 90))}%` }}
            />

            {tiers.map((tier) => {
              const isSelected = selectedTierId === tier.id;
              const isUserCurrent = activeTier.id === tier.id;
              const isUnlocked = currentXp >= tier.xpThreshold;

              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => {
                    setSelectedTierId(tier.id);
                    setSelectedBadgeId(tier.badges[0].id);
                  }}
                  className={`relative z-10 group flex flex-col items-center gap-1 p-1.5 sm:p-2 rounded-[2px] transition-colors cursor-pointer text-center border ${
                    isSelected
                      ? "bg-[var(--bg-surface)] border-[var(--accent-brand-border)]"
                      : "bg-transparent border-transparent hover:bg-[var(--bg-surface)]/70"
                  }`}
                >
                  <div className="relative">
                    <CanvasBadge
                      tier={tier.id}
                      emblem={tier.badges[0].emblem}
                      size={36}
                      isUnlocked={isUnlocked}
                      interactive={false}
                    />

                    {isUserCurrent && (
                      <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[var(--accent-brand)] ring-2 ring-[var(--bg-surface)]" />
                    )}
                  </div>

                  <div className="space-y-0.5 w-full">
                    <span
                      className={`text-[10px] sm:text-xs font-medium block truncate ${
                        isSelected ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {tier.name.split(" ")[0]} <span className="hidden sm:inline">{tier.name.split(" ")[1]}</span>
                    </span>

                    <span className="text-[9px] sm:text-[10px] font-mono tabular-nums text-[var(--text-secondary)] block truncate">
                      {tier.xpThreshold >= 1000 ? `${tier.xpThreshold / 1000}k` : tier.xpThreshold} XP
                    </span>
                  </div>

                  {isUserCurrent && (
                    <span className="text-[9px] font-mono uppercase tracking-[0.06em] px-1.5 py-0.5 rounded-[2px] bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] border border-[var(--accent-brand-border)]">
                      Active
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {nextTier && (
            <div className="mt-3 pt-3 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-[var(--text-secondary)] truncate">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent-brand)] shrink-0" />
                <span className="truncate">
                  Target: <strong className="text-[var(--text-primary)] font-medium">{nextTier.name}</strong> ({nextTier.xpThreshold.toLocaleString()} XP)
                </span>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5">
                <span className="font-mono tabular-nums text-[var(--accent-brand)] font-medium text-[11px]">
                  {xpNeeded.toLocaleString()} XP left ({Math.round(tierProgressPercent)}%)
                </span>
                <div className="w-24 sm:w-36 h-1.5 bg-[var(--bg-subtle)] overflow-hidden shrink-0">
                  <div
                    className="h-full bg-[var(--accent-brand)] transition-all duration-500"
                    style={{ width: `${tierProgressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </nav>

        {/* 3. Main Split View */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Left Column: Medal Showcase */}
          <section
            aria-labelledby="medal-showcase-heading"
            className="lg:col-span-5 rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-5 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[var(--accent-brand)] block truncate">
                    Tier {inspectedTier.tierNumber} Emblem
                  </span>
                  <h3 id="medal-showcase-heading" className="text-lg font-semibold text-[var(--text-primary)] mt-0.5 truncate">
                    {inspectedTier.name}
                  </h3>
                </div>

                <div className="px-2 py-1 rounded-[2px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[10px] font-mono text-[var(--text-secondary)] shrink-0">
                  {inspectedTier.rankThreshold}
                </div>
              </div>

              <div className="flex flex-col items-center justify-center py-3 bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                <CanvasBadge
                  tier={activeInspectedBadge.tier}
                  rarity={activeInspectedBadge.rarity}
                  emblem={activeInspectedBadge.emblem}
                  size={112}
                  isUnlocked={activeInspectedBadge.isUnlocked}
                  className="z-10"
                />

                <div className="text-center mt-3">
                  <div className="flex items-center justify-center gap-1.5">
                    <h4 className="text-base font-semibold text-[var(--text-primary)]">{activeInspectedBadge.name}</h4>
                    {activeBadge === activeInspectedBadge.id && (
                      <span className="text-[10px] bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] border border-[var(--accent-brand-border)] px-1.5 py-0.5 rounded-[2px] font-mono">
                        EQUIPPED
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                    {activeInspectedBadge.rarity} Medal
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-[0.1em] text-[var(--text-secondary)] block">
                  Badges in this Tier ({inspectedTier.badges.length})
                </span>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {inspectedTier.badges.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBadgeId(b.id)}
                      className={`flex items-center gap-2 p-2 rounded-[2px] border transition-colors cursor-pointer text-left shrink-0 ${
                        selectedBadgeId === b.id
                          ? "bg-[var(--bg-surface)] border-[var(--accent-brand-border)]"
                          : "bg-[var(--bg-surface)]/50 border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] opacity-80"
                      }`}
                    >
                      <CanvasBadge
                        tier={b.tier}
                        emblem={b.emblem}
                        size={28}
                        isUnlocked={b.isUnlocked}
                        interactive={false}
                      />
                      <div className="text-[11px]">
                        <span className="font-medium text-[var(--text-primary)] block truncate max-w-[96px]">{b.name}</span>
                        <span className="text-[10px] text-[var(--text-secondary)]">{b.rarity}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                  <span className="text-[10px] font-mono uppercase tracking-[0.08em] text-[var(--text-secondary)] block mb-1">
                    Unlock Requirement
                  </span>
                  <p className="text-[var(--text-primary)] leading-relaxed">
                    {activeInspectedBadge.requirement}
                  </p>
                </div>

                <div className="p-3 rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                  <span className="text-[10px] font-mono uppercase tracking-[0.08em] text-[var(--text-secondary)] block mb-1">
                    Prestige Note
                  </span>
                  <p className="text-[var(--text-secondary)] italic leading-relaxed">
                    &ldquo;{activeInspectedBadge.lore}&rdquo;
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-[var(--border-hairline)]">
              {activeInspectedBadge.isUnlocked ? (
                <button
                  type="button"
                  onClick={() => handleEquip(activeInspectedBadge)}
                  className={`w-full py-2.5 rounded-[2px] font-medium text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 border ${
                    activeBadge === activeInspectedBadge.id
                      ? "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]"
                      : "bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] border-[var(--accent-action)]"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {activeBadge === activeInspectedBadge.id ? "Currently Equipped on Profile" : "Equip Badge to Profile"}
                  </span>
                </button>
              ) : (
                <div className="w-full py-2.5 rounded-[2px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-secondary)] text-xs font-medium flex items-center justify-center gap-2">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Locked — Reach {inspectedTier.xpThreshold.toLocaleString()} XP</span>
                </div>
              )}
            </div>
          </section>

          {/* Right Column: Perks & Vouchers */}
          <section aria-labelledby="tier-perks-heading" className="lg:col-span-7 space-y-4">
            <div className="p-5 rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-1.5">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.12em]">
                <span className="text-[var(--accent-brand)]">Tier {inspectedTier.tierNumber} Privileges</span>
                <span className="text-[var(--border-hairline)]">·</span>
                <span className="text-[var(--text-secondary)] truncate">{inspectedTier.title}</span>
              </div>
              <h3 id="tier-perks-heading" className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                Unlockable Perks &amp; Fuel Credits
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {inspectedTier.tagline}
              </p>
            </div>

            <div className="space-y-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
              {inspectedTier.perks.map((perk) => {
                const isClaimed = !!claimedCodes[perk.id] || perk.isClaimed;
                const code = claimedCodes[perk.id] || perk.voucherCode;
                const isUnlocked = perk.isUnlocked;

                return (
                  <article
                    key={perk.id}
                    className={`p-4 sm:p-5 bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 ${
                      !isUnlocked ? "opacity-65" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-[2px] bg-[var(--bg-canvas)] text-[var(--accent-brand)] border border-[var(--border-hairline)] flex items-center justify-center shrink-0">
                        {perk.type === "voucher" ? (
                          <Store className="w-4 h-4" />
                        ) : perk.type === "aura" ? (
                          <Sparkles className="w-4 h-4" />
                        ) : (
                          <ShieldCheck className="w-4 h-4" />
                        )}
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-xs sm:text-[13px] text-[var(--text-primary)] truncate">{perk.title}</h4>
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded-[2px] bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-hairline)] shrink-0">
                            {perk.type}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-md">
                          {perk.valueDescription}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      {isClaimed && code ? (
                        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-[2px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[11px] font-mono font-medium text-[var(--accent-positive)]">
                          <span>{code}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(perk.id, code)}
                            className="p-0.5 hover:bg-[var(--bg-subtle)] rounded-[2px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                            title="Copy code"
                          >
                            {copiedId === perk.id ? (
                              <Check className="w-3.5 h-3.5 text-[var(--accent-positive)]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      ) : isUnlocked ? (
                        <button
                          type="button"
                          onClick={() => handleClaim(perk)}
                          className="px-3.5 py-2 rounded-[2px] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] font-medium text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Claim Reward</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[11px] font-medium text-[var(--text-secondary)]">
                          <Lock className="w-3 h-3" />
                          <span>Locked</span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Season Guarantee */}
            <aside aria-label="End of season reward" className="p-4 sm:p-5 rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3">
                <Crown className="w-5 h-5 text-[var(--accent-brand)] shrink-0 mt-0.5 sm:mt-0" />
                <div>
                  <div className="text-xs sm:text-[13px] font-medium text-[var(--text-primary)]">
                    Season 4 Apex Ring Guarantee
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                    Athletes maintaining Gold Champion tier through season conclusion receive the commemorative brass ring.
                  </div>
                </div>
              </div>

              <div className="shrink-0 self-end sm:self-auto text-right">
                <span className="text-[10px] font-mono uppercase tracking-[0.08em] text-[var(--text-secondary)] block">Status</span>
                <span className="text-[11px] font-mono font-medium text-[var(--accent-positive)] flex items-center gap-1 justify-end mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> QUALIFIED
                </span>
              </div>
            </aside>
          </section>
        </main>

        {/* 4. Footer */}
        <footer className="px-4 sm:px-6 md:px-7 py-3.5 bg-[var(--bg-canvas)] border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span className="w-1.5 h-1.5 bg-[var(--accent-positive)] shrink-0" />
            <span className="truncate">
              Synchronized with <strong className="text-[var(--text-primary)] font-medium">Uchitatvam</strong> athlete ledger.
            </span>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}

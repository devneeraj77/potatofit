"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { Tabs, Dropdown, Button, Label, Description } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Trophy,
  Flame,
  Award,
  Zap,
  ArrowUp,
  ArrowDown,
  Minus,
  Search,
  CheckCircle2,
  Sparkles,
  MapPin,
  Utensils,
  Dumbbell,
  ArrowLeft,
  Clock,
  LayoutDashboard,
  Crown,
  Medal,
  ChevronDown,
  TrendingUp,
  Users,
  Check,
  Compass,
} from "lucide-react";
import CanvasBadge from "@/components/CanvasBadge";
import PotatoFitLogo from "@/components/PotatoFitLogo";
import {
  ArenaToastProvider,
} from "@/components/ArenaToastSystem";
import {
  Contender,
  generateGlobalBaseContenders,
  normalizeHandleSlug,
} from "@/lib/leaderboard-data";

// Self-contained high-performance confetti particle burst harmonized with 60-30-10 palette
function triggerArenaConfetti(canvas: HTMLCanvasElement | null) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    rotation: number;
    rotationSpeed: number;
    alpha: number;
  }> = [];

  // Strict 3-color palette: Electric Lime #B44C3B, Terracotta #B44C3B, Smoked Olive #757761, White #ffffff
  const colors = ["#B44C3B", "#B44C3B", "#757761", "#ffffff"];
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight * 0.45;

  for (let i = 0; i < 90; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 11 + 4;
    particles.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3.5,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 14,
      alpha: 1,
    });
  }

  const startTime = Date.now();

  function render() {
    if (!ctx || !canvas) return;
    const elapsed = Date.now() - startTime;
    if (elapsed > 2400) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.985;
      p.rotation += p.rotationSpeed;
      p.alpha = Math.max(0, 1 - elapsed / 2200);

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      ctx.restore();
    }

    requestAnimationFrame(render);
  }

  render();
}

export type { Contender };

export default function LeaderboardsPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const isAuthenticated = Boolean(session?.user?.email);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Filter & View States
  const [scope, setScope] = useState<"global" | "squad" | "regional" | "local">("global");
  const [metric, setMetric] = useState<"xp" | "volume" | "nutrition" | "streak">("xp");
  const [timeframe, setTimeframe] = useState<"weekly" | "season" | "alltime">("weekly");
  const [searchQuery, setSearchQuery] = useState("");

  // Mode: Top 10 + Slot 11 vs Continuous Infinite Stream of 100+ Contenders
  const [viewMode, setViewMode] = useState<"top10_and_user" | "continuous">("top10_and_user");
  const [visibleCount, setVisibleCount] = useState<number>(30);

  // User Interactive Progress State
  const [userXp, setUserXp] = useState(8420);
  const [userRank, setUserRank] = useState(42);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [equippedBadge] = useState<{ id: string; name: string }>({
    id: "apex_contender",
    name: "Apex Contender",
  });

  // Active Quests
  const [quests, setQuests] = useState([
    {
      id: "hypertrophy",
      title: "7-Day Hypertrophy Sprint",
      subtitle: "Complete 5 heavy compound sessions with volume tracking",
      current: 4,
      target: 5,
      unit: "sessions",
      rewardXp: 250,
      claimed: false,
    },
    {
      id: "kirana",
      title: "FitMeal Kirana Clean Fuel Gauntlet",
      subtitle: "Log 7 hyper-local meals sourced via street vendors & kiranas",
      current: 6,
      target: 7,
      unit: "days",
      rewardXp: 200,
      claimed: false,
    },
    {
      id: "cold_reset",
      title: "Box Breathing & Parasympathetic Reset",
      subtitle: "Complete 5 guided recovery breathing visualizer cycles",
      current: 5,
      target: 5,
      unit: "cycles",
      rewardXp: 150,
      claimed: false,
    },
  ]);

  // Season Countdown Timer
  const [secondsRemaining, setSecondsRemaining] = useState(3 * 86400 + 14 * 3600 + 22 * 60 + 45);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (totalSec: number) => {
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${d}d ${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
  };

  // Generate 100+ global contenders
  const [contenders, setContenders] = useState<Contender[]>(() =>
    generateGlobalBaseContenders(userXp, userRank)
  );

  const dynamicContenders = useMemo(() => {
    return contenders.map((c) =>
      c.isCurrentUser ? { ...c, xp: userXp, rank: userRank } : c
    );
  }, [contenders, userXp, userRank]);

  // Handle Quest Claiming
  const handleClaimQuest = (questId: string, rewardXp: number) => {
    setQuests((prev) =>
      prev.map((q) => (q.id === questId ? { ...q, claimed: true } : q))
    );
    setUserXp((prev) => prev + rewardXp);
    setUserRank((prev) => Math.max(10, prev - 3));
    setActionNotice(`🎉 Claimed +${rewardXp} XP! Climbed to Rank #${Math.max(10, userRank - 3)}!`);
    triggerArenaConfetti(canvasRef.current);
    setTimeout(() => setActionNotice(null), 4000);
  };

  // Quick XP Actions
  const handleLogWorkoutXP = () => {
    setUserXp((prev) => prev + 150);
    setUserRank((prev) => Math.max(8, prev - 2));
    setActionNotice("⚡ Session Logged! +150 XP awarded to Arena Leaderboard.");
    triggerArenaConfetti(canvasRef.current);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handleLogMealXP = () => {
    setUserXp((prev) => prev + 50);
    setUserRank((prev) => Math.max(8, prev - 1));
    setActionNotice("🥗 FitMeal Local Recipe Logged! +50 XP and Kirana Fuel points added.");
    triggerArenaConfetti(canvasRef.current);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handleFistBump = (contenderId: string) => {
    setContenders((prev) =>
      prev.map((c) => {
        if (c.id === contenderId && !c.hasFistBumped) {
          return { ...c, fistBumps: c.fistBumps + 1, hasFistBumped: true };
        }
        return c;
      })
    );
    setActionNotice("👊 Fist bump sent! +5 Community Karma awarded.");
    setTimeout(() => setActionNotice(null), 2500);
  };

  // Filter & Sorting Logic
  const filteredContenders = useMemo(() => {
    return dynamicContenders
      .filter((c) => {
        if (searchQuery.trim() === "") return true;
        const q = searchQuery.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.handle.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q)
        );
      })
      .filter((c) => {
        if (scope === "global") return true;
        if (scope === "regional") return c.location.toLowerCase().includes("delhi");
        if (scope === "local") return c.location.toLowerCase().includes("lajpat nagar");
        if (scope === "squad") return c.isCurrentUser || c.rank <= 5;
        return true;
      })
      .sort((a, b) => {
        if (metric === "xp") return b.xp - a.xp;
        if (metric === "volume") return b.volumeKg - a.volumeKg;
        if (metric === "nutrition") return b.nutritionScore - a.nutritionScore;
        if (metric === "streak") return b.streak - a.streak;
        return a.rank - b.rank;
      });
  }, [dynamicContenders, searchQuery, scope, metric]);

  const currentUserObj = useMemo(() => {
    return (
      dynamicContenders.find((c) => c.isCurrentUser) || {
        id: "c_current_user",
        rank: userRank,
        prevRank: 45,
        name: "David Kim (You)",
        handle: "@davidk",
        avatarText: "DK",
        location: "South Delhi / Lajpat Nagar",
        tier: "Gold I" as const,
        xp: userXp,
        streak: 14,
        volumeKg: 21400,
        nutritionScore: 93,
        favDish: "Sattu Spiced Protein Bowl (₹85)",
        isCurrentUser: true,
        fistBumps: 46,
      }
    );
  }, [dynamicContenders, userRank, userXp]);

  const displayedRows = useMemo(() => {
    if (searchQuery.trim() !== "") {
      return filteredContenders.slice(0, visibleCount);
    }

    if (viewMode === "top10_and_user") {
      const top10 = filteredContenders.slice(0, 10);
      const userInTop10 = top10.some((c) => c.isCurrentUser);

      if (userInTop10) {
        return filteredContenders.slice(0, 11);
      }

      return [...top10, currentUserObj];
    }

    return filteredContenders.slice(0, visibleCount);
  }, [filteredContenders, viewMode, currentUserObj, visibleCount, searchQuery]);

  const top3 = dynamicContenders.slice(0, 3);
  const isUserSlot11 =
    viewMode === "top10_and_user" &&
    displayedRows.length === 11 &&
    displayedRows[10]?.isCurrentUser &&
    searchQuery.trim() === "";

  return (
    <ArenaToastProvider
      userXp={userXp}
      userRank={userRank}
      onOpenTiersModal={() => {
        router.push("/rewards");
      }}
      onLogWorkout={() => handleLogWorkoutXP()}
      onUserClimb={(newRank) => {
        setUserRank(newRank);
        triggerArenaConfetti(canvasRef.current);
      }}
      onUserRankDrop={(newRank) => {
        setUserRank(newRank);
      }}
    >
      {/* 
        ========================================================================
        60-30-10 PALETTE HARMONY APPLIED:
        - 60% Dominant: Deep luxury smoked obsidian slate (#1F1E1C / #FFFFFF)
        - 30% Secondary: Smoked Olive Sage (#757761) & tonal hierarchy
        - 10% Accent: Electric Solar Lime (#B44C3B) & Terracotta (#B44C3B)
        ========================================================================
      */}
      <div className="min-h-screen bg-[#F4F6F5] dark:bg-[var(--bg-canvas)] text-[var(--text-primary)] dark:text-[var(--text-primary)] font-sans selection:bg-[var(--accent-brand-subtle)] selection:text-[var(--text-primary)] pb-28 transition-colors">
        
        {/* Confetti Overlay Canvas */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed inset-0 z-50 w-full h-full"
        />

        {/* Floating Action Notice */}
        {actionNotice && (
          <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[var(--bg-surface)] text-[var(--accent-brand)] px-5 py-2.5 rounded-full shadow-sm border border-[var(--accent-brand-border)] text-xs font-bold flex items-center gap-2 animate-bounce">
            <Sparkles className="w-4 h-4 text-[var(--accent-brand)]" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* 1. Global Navigation Bar */}
        <header className="sticky top-0 z-50 w-full bg-white/95 dark:bg-[var(--bg-canvas)] backdrop-blur-md border-b border-[var(--border-hairline)] shadow-2xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            
            {/* Brand Mark */}
            <Link
              href="/"
              className="flex items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)] rounded-lg shrink-0"
              aria-label="Uchitatvam Home"
            >
              <PotatoFitLogo size="sm" variant="dark" />
            </Link>

            {/* Quick Route Dropdown - Eliminates navbar overlaying & crowding */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[11px] font-mono text-[var(--text-secondary)]">
                <span className="w-2 h-2 rounded-full bg-[var(--accent-action)] animate-pulse" />
                <span>ARENA LIVE</span>
              </div>

              <Dropdown>
                <Button
                  variant="secondary"
                  className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 text-xs font-bold text-[var(--accent-action-fg)] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] border border-[var(--accent-brand-border)] rounded-[2px] transition-all shadow-[0_0_15px_rgba(247,254,114,0.2)] cursor-pointer active:scale-95"
                  aria-label="Arena Navigation Portals"
                >
                  <Compass className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                  <span>Arena Portals</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                </Button>
                <Dropdown.Popover className="min-w-[240px] z-[70] p-1.5 bg-[var(--bg-surface)] backdrop-blur-xl border border-[var(--border-hairline)] rounded-none shadow-2xl">
                  <Dropdown.Menu
                    aria-label="Arena Navigation Portals"
                    onAction={(key) => router.push(String(key))}
                    className="space-y-1 outline-none"
                  >
                    <Dropdown.Item
                      id="/rewards"
                      textValue="Rewards & Tiers"
                      className="flex items-center gap-3 p-2.5 rounded-[2px] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer outline-none"
                    >
                      <div className="p-1.5 rounded-lg bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] shrink-0">
                        <Award className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col text-left">
                        <Label className="text-xs font-bold text-[var(--text-primary)]">Rewards &amp; Tiers</Label>
                        <Description className="text-[11px] text-[var(--text-secondary)]">Prestige vault, badges & sponsor perks</Description>
                      </div>
                    </Dropdown.Item>

                    <Dropdown.Item
                      id="/dashboard"
                      textValue="Personal Dashboard"
                      className="flex items-center gap-3 p-2.5 rounded-[2px] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer outline-none"
                    >
                      <div className="p-1.5 rounded-lg bg-[var(--accent-brand-subtle)] text-[var(--accent-brand)] shrink-0">
                        <LayoutDashboard className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col text-left">
                        <Label className="text-xs font-bold text-[var(--text-primary)]">Personal Dashboard</Label>
                        <Description className="text-[11px] text-[var(--text-secondary)]">Daily goals, health sync & workout logs</Description>
                      </div>
                    </Dropdown.Item>

                    <Dropdown.Item
                      id="/"
                      textValue="Public Site"
                      className="flex items-center gap-3 p-2.5 rounded-[2px] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer outline-none border-t border-[var(--border-hairline)] mt-1 pt-2"
                    >
                      <div className="p-1.5 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-secondary)] shrink-0">
                        <ArrowLeft className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col text-left">
                        <Label className="text-xs font-bold text-[var(--text-primary)]">Public Homepage</Label>
                        <Description className="text-[11px] text-[var(--text-secondary)]">Return to Uchitatvam platform home</Description>
                      </div>
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            </div>
          </div>
        </header>

        {/* Main Content Container */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
          
          {/* 2. Season 4 Apex Protocol Banner */}
          <section className="relative overflow-hidden rounded-none bg-[var(--bg-surface)] text-[var(--text-primary)] dark:text-white p-6 sm:p-8 lg:p-10 shadow-2xl border border-[var(--border-hairline)] dark:border-[var(--border-hairline)]">
            {/* Ambient Lighting Orbs */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--bg-canvas)] rounded-full hidden pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-[var(--accent-brand-subtle)] rounded-full hidden pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold tracking-wider">
                  <span className="px-3 py-1 rounded-full bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-black uppercase text-[11px] shadow-xs">
                    ACTIVE TOURNAMENT
                  </span>
                  <span className="text-[#505445] dark:text-[var(--border-hairline)]">·</span>
                  <span className="text-[var(--accent-brand)] dark:text-[var(--accent-brand)] flex items-center gap-1.5 font-semibold">
                    <Clock className="w-3.5 h-3.5 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                    Ends in {formatCountdown(secondsRemaining)}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[var(--text-primary)] dark:text-white">
                  Season 4: Apex Protocol
                </h1>

                <p className="text-sm sm:text-base text-[#262A21] dark:text-[var(--text-secondary)] leading-relaxed">
                  The world’s first hyper-local fitness &amp; nutrition arena. Compete with 14,820+ athletes
                  globally and in South Delhi. Level up with verified Kirana fuel logging, progressive overload volume, and unbroken habit streaks.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[#505445] dark:text-[var(--text-secondary)]">
                  <div className="flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                    <span>Prize: ₹50,000 FitMeal Credits &amp; Apex Ring</span>
                  </div>
                  <span>·</span>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[var(--accent-brand)] dark:text-[var(--accent-brand)]" />
                    <span>Active Hub: South Delhi / Lajpat Nagar</span>
                  </div>
                </div>

                {/* Direct Link to Dedicated Rewards Page */}
                <div className="pt-2">
                  <Link
                    href="/rewards"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-[2px] bg-[var(--accent-action)] text-[var(--accent-action-fg)] hover:brightness-110 font-black text-xs transition-all shadow-md active:scale-95 cursor-pointer border border-[var(--accent-brand-border)]"
                  >
                    <Award className="w-4 h-4 text-[var(--text-primary)]" />
                    <span>Inspect Reward Tiers &amp; Badges (Dedicated Page)</span>
                  </Link>
                </div>
              </div>

              {/* Quick Stats Grid (Smoked Olive Slate Surfaces) */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 shrink-0 lg:w-80">
                <div className="bg-white dark:bg-[#101512]/80 backdrop-blur-md border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] rounded-none p-4 shadow-sm dark:shadow-none">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#505445] dark:text-[var(--text-secondary)]">
                    Active Contenders
                  </span>
                  <div className="text-2xl font-black font-mono text-[var(--accent-brand)] dark:text-[var(--accent-brand)] mt-0.5">
                    14,820
                  </div>
                  <span className="text-[11px] text-[#505445] dark:text-[var(--text-secondary)]">Worldwide Base</span>
                </div>

                <div className="bg-white dark:bg-[#101512]/80 backdrop-blur-md border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] rounded-none p-4 shadow-sm dark:shadow-none">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#505445] dark:text-[var(--text-secondary)]">
                    Workouts Logged
                  </span>
                  <div className="text-2xl font-black font-mono text-[var(--text-primary)] dark:text-white mt-0.5">
                    89,450
                  </div>
                  <span className="text-[11px] text-[#505445] dark:text-[var(--text-secondary)]">This Week</span>
                </div>

                <div className="bg-white dark:bg-[#101512]/80 backdrop-blur-md border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] rounded-none p-4 shadow-sm dark:shadow-none">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#505445] dark:text-[var(--text-secondary)]">
                    Energy Burned
                  </span>
                  <div className="text-2xl font-black font-mono text-[var(--text-primary)] dark:text-white mt-0.5">
                    42.8M
                  </div>
                  <span className="text-[11px] text-[#505445] dark:text-[var(--text-secondary)]">Total kcal</span>
                </div>

                <div className="bg-white dark:bg-[#101512]/80 backdrop-blur-md border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] rounded-none p-4 shadow-sm dark:shadow-none">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#505445] dark:text-[var(--text-secondary)]">
                    Kirana Savings
                  </span>
                  <div className="text-2xl font-black font-mono text-[var(--accent-brand)] dark:text-[var(--accent-brand)] mt-0.5">
                    ₹1.2M
                  </div>
                  <span className="text-[11px] text-[#505445] dark:text-[var(--text-secondary)]">Saved vs Packaged</span>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Weekly Arena Quests & Community Raids */}
          <section className="bg-[var(--bg-surface)] rounded-none p-6 sm:p-8 border border-[var(--border-hairline)] shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-brand)] uppercase tracking-wider font-mono">
                  <Zap className="w-3.5 h-3.5 text-[var(--accent-brand)]" />
                  <span>Live Arena Challenges</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] tracking-tight mt-0.5">
                  Weekly Quests &amp; XP Multipliers
                </h2>
              </div>
              <span className="text-xs text-[var(--text-secondary)] font-medium">
                Reset every Sunday 11:59 PM IST
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quests.map((q) => {
                const progressPct = Math.min(100, Math.round((q.current / q.target) * 100));
                const isReady = q.current >= q.target && !q.claimed;

                return (
                  <div
                    key={q.id}
                    className={`rounded-none p-5 border transition-all flex flex-col justify-between ${
                      q.claimed
                        ? "bg-[#18201B]/50 border-[var(--border-hairline)] opacity-70"
                        : isReady
                        ? "bg-[var(--bg-canvas)] border-[var(--border-hairline)] shadow-none"
                        : "bg-[#18201B] border-[var(--border-hairline)] hover:border-[var(--border-hairline)]"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold font-mono text-[var(--accent-action-fg)] bg-[var(--accent-action)] px-2 py-0.5 rounded">
                          +{q.rewardXp} XP
                        </span>
                        {q.claimed && (
                          <span className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-brand)]" />
                            Claimed
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-[var(--text-primary)] leading-snug">{q.title}</h3>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{q.subtitle}</p>
                    </div>

                    <div className="pt-4 space-y-3">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-[var(--text-secondary)]">
                          <span>Progress</span>
                          <span className="font-mono text-[var(--accent-brand)]">
                            {q.current} / {q.target} {q.unit} ({progressPct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[var(--bg-canvas)] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              q.claimed
                                ? "bg-[#757761]"
                                : "bg-gradient-to-r from-[#757761] to-[#B44C3B]"
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>

                      {isReady ? (
                        <button
                          onClick={() => handleClaimQuest(q.id, q.rewardXp)}
                          className="w-full py-2 px-3 rounded-[2px] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                          <span>Claim +{q.rewardXp} XP</span>
                        </button>
                      ) : q.claimed ? (
                        <div className="w-full py-2 text-center text-xs font-semibold text-[var(--text-secondary)] bg-[var(--bg-canvas)] rounded-[2px] border border-[var(--border-hairline)]">
                          Completed &amp; Added to XP
                        </div>
                      ) : (
                        <div className="w-full py-2 text-center text-xs font-semibold text-[var(--text-secondary)] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px]">
                          In Progress ({q.target - q.current} remaining)
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4. Top 3 Champions Podium (10% Accent Gold/Lime on Rank 1) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[var(--accent-brand)] uppercase tracking-wider font-mono">
                  Hall of Champions
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] tracking-tight">
                  Current Podium Leaders
                </h2>
              </div>
              <div className="text-xs text-[var(--text-secondary)] hidden sm:block">
                Live updates synced every 60 seconds
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 items-end">
              {/* Rank 2 (Silver Vanguard) */}
              <div className="order-2 md:order-1 bg-[var(--bg-surface)] rounded-none p-6 border border-[var(--border-hairline)] shadow-xl flex flex-col items-center text-center relative md:translate-y-4">
                <CanvasBadge
                  tier="silver"
                  emblem="trophy"
                  size={62}
                  className="mb-2"
                />
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-primary)] bg-[var(--bg-subtle)] px-2.5 py-0.5 rounded-full mb-1">
                  <Medal className="w-3 h-3 text-[var(--text-secondary)]" />
                  Rank #2 · Silver Titan
                </span>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{top3[1]?.name}</h3>
                <p className="text-xs text-[var(--text-secondary)] mb-3">{top3[1]?.location}</p>

                <div className="w-full bg-[var(--bg-canvas)] rounded-[2px] p-3 border border-white/5 space-y-1 mb-4 text-left">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">Total Score:</span>
                    <span className="font-black font-mono text-[var(--text-primary)]">{top3[1]?.xp.toLocaleString()} XP</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">Streak:</span>
                    <span className="font-semibold text-[var(--accent-brand)] flex items-center gap-1">
                      <Flame className="w-3 h-3 fill-[var(--accent-brand)] text-[var(--accent-brand)]" />
                      {top3[1]?.streak} Days
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] pt-1 border-t border-[var(--border-hairline)] truncate">
                    Fuel: {top3[1]?.favDish}
                  </div>
                </div>

                <button
                  onClick={() => handleFistBump(top3[1].id)}
                  disabled={top3[1].hasFistBumped}
                  className="w-full py-2 px-3 bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] rounded-[2px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>👊 Fist Bump ({top3[1]?.fistBumps})</span>
                </button>
              </div>

              {/* Rank 1 (Gold Champion - Radiant Accent 10%) */}
              <div className="order-1 md:order-2 bg-[var(--bg-surface)] text-[var(--text-primary)] dark:text-white rounded-none p-6 sm:p-7 border-2 border-[var(--accent-brand-border)] shadow-xl dark:shadow-none flex flex-col items-center text-center relative z-10">
                <div className="absolute -top-4 bg-[var(--accent-action)] text-[var(--accent-action-fg)] px-3.5 py-1 rounded-full text-xs font-black tracking-wide flex items-center gap-1.5 shadow-md">
                  <Crown className="w-3.5 h-3.5 text-[var(--text-primary)] fill-[#1F1E1C]" />
                  <span>CHAMPION</span>
                </div>

                <CanvasBadge
                  tier="gold"
                  emblem="crown"
                  size={74}
                  className="mb-2 mt-1"
                />

                <span className="inline-flex items-center gap-1 text-xs font-black text-[var(--accent-action-fg)] bg-[var(--accent-action)] px-3 py-0.5 rounded-full mb-1">
                  <Trophy className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                  Rank #1 · Apex Champion
                </span>

                <h3 className="text-lg font-black text-[var(--text-primary)] dark:text-white">{top3[0]?.name}</h3>
                <p className="text-xs text-[#505445] dark:text-[var(--text-secondary)] mb-3">{top3[0]?.location}</p>

                <div className="w-full bg-[#F4F6F5] dark:bg-[var(--bg-canvas)] rounded-[2px] p-3.5 border border-[var(--border-hairline)] dark:border-[var(--border-hairline)] space-y-1.5 mb-4 text-left shadow-inner">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#505445] dark:text-[var(--text-secondary)]">Arena Rating:</span>
                    <span className="font-black font-mono text-[var(--accent-brand)] dark:text-[var(--accent-brand)] text-sm">
                      {top3[0]?.xp.toLocaleString()} XP
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#505445] dark:text-[var(--text-secondary)]">Unbroken Streak:</span>
                    <span className="font-bold text-[var(--accent-brand)] dark:text-[var(--accent-brand)] flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 fill-current" />
                      {top3[0]?.streak} Days
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#505445] dark:text-[var(--text-secondary)]">Volume Lifted:</span>
                    <span className="font-mono text-[var(--text-primary)] dark:text-[var(--text-primary)]">{top3[0]?.volumeKg.toLocaleString()} kg</span>
                  </div>
                  <div className="text-[11px] text-[#262A21] dark:text-[var(--text-secondary)] pt-1.5 border-t border-[var(--border-hairline)] dark:border-[var(--border-hairline)] truncate">
                    ⚡ Staple Fuel: <span className="font-semibold text-[var(--text-primary)] dark:text-white">{top3[0]?.favDish}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleFistBump(top3[0].id)}
                  disabled={top3[0].hasFistBumped}
                  className="w-full py-2.5 px-3 bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] rounded-[2px] text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  <span>👊 Salute Champion ({top3[0]?.fistBumps})</span>
                </button>
              </div>

              {/* Rank 3 (Bronze Vanguard) */}
              <div className="order-3 bg-[var(--bg-surface)] rounded-none p-6 border border-[var(--border-hairline)] shadow-xl flex flex-col items-center text-center relative md:translate-y-4">
                <CanvasBadge
                  tier="bronze"
                  emblem="star"
                  size={58}
                  className="mb-2"
                />
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-200 bg-amber-950/60 px-2.5 py-0.5 rounded-full mb-1 border border-amber-700/50">
                  <Medal className="w-3 h-3 text-amber-400" />
                  Rank #3 · Bronze Vanguard
                </span>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{top3[2]?.name}</h3>
                <p className="text-xs text-[var(--text-secondary)] mb-3">{top3[2]?.location}</p>

                <div className="w-full bg-[var(--bg-canvas)] rounded-[2px] p-3 border border-white/5 space-y-1 mb-4 text-left">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">Total Score:</span>
                    <span className="font-black font-mono text-[var(--text-primary)]">{top3[2]?.xp.toLocaleString()} XP</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">Streak:</span>
                    <span className="font-semibold text-[var(--accent-brand)] flex items-center gap-1">
                      <Flame className="w-3 h-3 fill-[var(--accent-brand)] text-[var(--accent-brand)]" />
                      {top3[2]?.streak} Days
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] pt-1 border-t border-[var(--border-hairline)] truncate">
                    Fuel: {top3[2]?.favDish}
                  </div>
                </div>

                <button
                  onClick={() => handleFistBump(top3[2].id)}
                  disabled={top3[2].hasFistBumped}
                  className="w-full py-2 px-3 bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] rounded-[2px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>👊 Fist Bump ({top3[2]?.fistBumps})</span>
                </button>
              </div>
            </div>
          </section>

          {/* 5. Live Global & Hyper-Local Standings Centerpiece Table */}
          <section className="bg-[var(--bg-surface)] rounded-none p-6 sm:p-8 border border-[var(--border-hairline)] shadow-2xl space-y-6">
            
            {/* Header Controls & Centerpiece Title */}
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-action)] animate-ping inline-block" />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-brand)]">
                      LIVE RADAR STANDINGS // 100+ GLOBAL BASE
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight mt-0.5">
                    Live Global &amp; Hyper-Local Standings
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                    Showing Top 10 leaders with Row #11 pinned to your live standing. Continuously streamed across 100s of registered contenders worldwide.
                  </p>
                </div>

                {/* Search Bar & View Mode Toggle Cluster */}
                <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto">
                  {/* View Mode Toggle: Top 10 + Slot 11 VS Continuous Stream */}
                  <div className="flex items-center p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-xs font-bold w-full sm:w-auto">
                    <button
                      onClick={() => setViewMode("top10_and_user")}
                      className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        viewMode === "top10_and_user"
                          ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] shadow-md font-black"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      Top 10 + Your Standing (11)
                    </button>
                    <button
                      onClick={() => setViewMode("continuous")}
                      className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        viewMode === "continuous"
                          ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] shadow-md font-black"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      Continuous Stream (100+)
                    </button>
                  </div>

                  {/* Search Bar */}
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search 100+ athletes or city..."
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-[2px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-brand)] focus:bg-[#18201B] text-[var(--text-primary)] placeholder-[var(--text-secondary)]"
                    />
                  </div>
                </div>
              </div>

              {/* Segmented Controls Cluster */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-hairline)]">
                
                {/* Geographic Scope Filter (HeroUI Tabs) */}
                <Tabs
                  selectedKey={scope}
                  onSelectionChange={(key) => setScope(key as "global" | "squad" | "regional" | "local")}
                  className="w-auto"
                >
                  <Tabs.ListContainer className="p-0 bg-transparent">
                    <Tabs.List aria-label="Geographic Scope" className="flex items-center gap-1 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-xs font-semibold overflow-x-auto">
                      <Tabs.Tab id="global" className="cursor-pointer">
                        <span>Global (100+)</span>
                        <Tabs.Indicator />
                      </Tabs.Tab>
                      <Tabs.Tab id="squad" className="cursor-pointer">
                        <span>Squad / Friends</span>
                        <Tabs.Indicator />
                      </Tabs.Tab>
                      <Tabs.Tab id="regional" className="cursor-pointer">
                        <span>Delhi NCR</span>
                        <Tabs.Indicator />
                      </Tabs.Tab>
                      <Tabs.Tab id="local" className="cursor-pointer">
                        <span>Hyper-Local (&lt;5km)</span>
                        <Tabs.Indicator />
                      </Tabs.Tab>
                    </Tabs.List>
                  </Tabs.ListContainer>
                </Tabs>

                {/* Metric Selector (HeroUI Tabs) */}
                <Tabs
                  selectedKey={metric}
                  onSelectionChange={(key) => setMetric(key as "xp" | "volume" | "nutrition" | "streak")}
                  className="w-auto"
                >
                  <Tabs.ListContainer className="p-0 bg-transparent">
                    <Tabs.List aria-label="Metric Selector" className="flex items-center gap-1 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-xs font-semibold overflow-x-auto">
                      <Tabs.Tab id="xp" className="cursor-pointer">
                        <span>Arena XP</span>
                        <Tabs.Indicator />
                      </Tabs.Tab>
                      <Tabs.Tab id="volume" className="cursor-pointer">
                        <span>Volume (kg)</span>
                        <Tabs.Indicator />
                      </Tabs.Tab>
                      <Tabs.Tab id="nutrition" className="cursor-pointer">
                        <span>Kirana Diet %</span>
                        <Tabs.Indicator />
                      </Tabs.Tab>
                      <Tabs.Tab id="streak" className="cursor-pointer">
                        <span>Streak Days</span>
                        <Tabs.Indicator />
                      </Tabs.Tab>
                    </Tabs.List>
                  </Tabs.ListContainer>
                </Tabs>

                {/* Timeframe (HeroUI Dropdown Selection) */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-secondary)] shrink-0">Timeframe:</span>
                  <Dropdown>
                    <Button
                      variant="secondary"
                      className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] bg-[var(--bg-canvas)] hover:bg-black/60 border border-[var(--border-hairline)] rounded-[2px] transition-all cursor-pointer shadow-xs focus-visible:ring-1 focus-visible:ring-[var(--accent-brand)]"
                      aria-label="Select Leaderboard Timeframe"
                    >
                      <Clock className="w-3.5 h-3.5 text-[var(--accent-brand)]" />
                      <span>{timeframe === "weekly" ? "This Week" : timeframe === "season" ? "Season 4" : "All-Time"}</span>
                      <ChevronDown className="w-3 h-3 text-[var(--text-secondary)]" />
                    </Button>
                    <Dropdown.Popover className="min-w-[170px] z-[70] p-1.5 bg-[var(--bg-surface)] backdrop-blur-xl border border-[var(--border-hairline)] rounded-none shadow-2xl">
                      <Dropdown.Menu
                        aria-label="Select Timeframe"
                        selectionMode="single"
                        selectedKeys={new Set([timeframe])}
                        onSelectionChange={(keys) => {
                          const selected = Array.from(keys)[0];
                          if (selected) {
                            setTimeframe(String(selected) as "weekly" | "season" | "alltime");
                          }
                        }}
                        className="space-y-1 outline-none"
                      >
                        <Dropdown.Item
                          id="weekly"
                          textValue="This Week"
                          className="flex items-center justify-between p-2 rounded-[2px] text-xs font-semibold hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer outline-none data-[selected=true]:bg-[var(--accent-brand-subtle)] data-[selected=true]:text-[var(--accent-brand)]"
                        >
                          <Label className="text-xs font-semibold">This Week</Label>
                          {timeframe === "weekly" && <Check className="w-3.5 h-3.5 text-[var(--accent-brand)]" />}
                        </Dropdown.Item>

                        <Dropdown.Item
                          id="season"
                          textValue="Season 4"
                          className="flex items-center justify-between p-2 rounded-[2px] text-xs font-semibold hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer outline-none data-[selected=true]:bg-[var(--accent-brand-subtle)] data-[selected=true]:text-[var(--accent-brand)]"
                        >
                          <Label className="text-xs font-semibold">Season 4</Label>
                          {timeframe === "season" && <Check className="w-3.5 h-3.5 text-[var(--accent-brand)]" />}
                        </Dropdown.Item>

                        <Dropdown.Item
                          id="alltime"
                          textValue="All-Time"
                          className="flex items-center justify-between p-2 rounded-[2px] text-xs font-semibold hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer outline-none data-[selected=true]:bg-[var(--accent-brand-subtle)] data-[selected=true]:text-[var(--accent-brand)]"
                        >
                          <Label className="text-xs font-semibold">All-Time</Label>
                          {timeframe === "alltime" && <Check className="w-3.5 h-3.5 text-[var(--accent-brand)]" />}
                        </Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown.Popover>
                  </Dropdown>
                </div>
              </div>
            </div>

            {/* Table Container */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider font-mono bg-[var(--bg-canvas)]">
                    <th className="py-3 px-3">Rank</th>
                    <th className="py-3 px-3">Athlete</th>
                    <th className="py-3 px-3">Division Tier</th>
                    <th className="py-3 px-3">Active Streak</th>
                    <th className="py-3 px-3">Volume Lifted</th>
                    <th className="py-3 px-3">Kirana Fuel</th>
                    <th className="py-3 px-3 text-right">Arena Score</th>
                    <th className="py-3 px-3 text-center">Fist Bump</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] text-xs">
                  {displayedRows.map((contender, index) => {
                    const rankDiff = contender.prevRank - contender.rank;
                    const isUser = contender.isCurrentUser;
                    const isRow11Break = isUserSlot11 && index === 10;

                    return (
                      <React.Fragment key={`${contender.id}-${contender.rank}`}>
                        {/* Break divider for Slot 11 mode */}
                        {isRow11Break && (
                          <tr className="bg-[var(--bg-canvas)] border-y border-[var(--border-hairline)]">
                            <td colSpan={8} className="py-2.5 px-4 text-center">
                              <div className="flex items-center justify-center gap-2 text-xs font-mono font-bold text-[var(--accent-brand)]">
                                <span>•••</span>
                                <span className="bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-black px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider shadow-xs">
                                  YOUR CURRENT PLACEMENT IN GLOBAL BASE
                                </span>
                                <span className="text-[var(--text-secondary)]">(Rank #{contender.rank} of 14,820 Contenders)</span>
                                <span>•••</span>
                              </div>
                            </td>
                          </tr>
                        )}

                        {/* Contender Row */}
                        <tr
                          className={`transition-all ${
                            isUser
                              ? "bg-gradient-to-r from-[#757761]/25 via-[#B44C3B]/15 to-[#757761]/25 border-y-2 border-[var(--accent-brand-border)] shadow-[0_0_30px_rgba(247,254,114,0.15)] relative z-10"
                              : "hover:bg-white/[0.04]"
                          }`}
                        >
                          {/* Rank & Movement */}
                          <td className={`whitespace-nowrap ${isUser ? "py-4 sm:py-5 px-3 sm:px-4" : "py-3.5 px-3"}`}>
                            <div className="flex items-center gap-1.5 font-mono">
                              <span
                                className={`w-8 text-center font-black ${
                                  isUser
                                    ? "text-base sm:text-lg text-[var(--accent-brand)] font-mono tracking-tight"
                                    : contender.rank === 1
                                    ? "text-[var(--accent-brand)] text-sm"
                                    : contender.rank === 2
                                    ? "text-[var(--text-secondary)] text-sm"
                                    : contender.rank === 3
                                    ? "text-amber-400 text-sm"
                                    : "text-[var(--text-primary)] text-xs"
                                }`}
                              >
                                #{contender.rank}
                              </span>

                              {rankDiff > 0 ? (
                                <span className="text-[10px] text-[var(--accent-brand)] font-bold flex items-center">
                                  <ArrowUp className="w-3 h-3" />+{rankDiff}
                                </span>
                              ) : rankDiff < 0 ? (
                                <span className="text-[10px] text-rose-400 font-bold flex items-center">
                                  <ArrowDown className="w-3 h-3" />
                                  {rankDiff}
                                </span>
                              ) : (
                                <span className="text-[10px] text-[var(--text-secondary)]">
                                  <Minus className="w-3 h-3" />
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Athlete Details */}
                          <td className={`${isUser ? "py-4 sm:py-5 px-3 sm:px-4" : "py-3.5 px-3 whitespace-nowrap"}`}>
                            <div className="flex items-center gap-3 min-w-0 max-w-sm">
                              {/* Avatar */}
                              <div
                                className={`rounded-[2px] flex items-center justify-center font-black shrink-0 transition-transform ${
                                  isUser
                                    ? "w-11 h-11 sm:w-12 sm:h-12 bg-[var(--bg-canvas)] text-[var(--accent-brand)] border-2 border-[var(--accent-brand-border)] ring-4 ring-[var(--accent-brand)] shadow-md text-sm sm:text-base"
                                    : "w-9 h-9 bg-black/60 border border-[var(--border-hairline)] text-[var(--text-primary)] text-xs"
                                }`}
                              >
                                {contender.avatarText}
                              </div>

                              <div className="min-w-0 flex-1">
                                {/* Upper status badges row above name to prevent over-width row */}
                                {isUser && (
                                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                    <span className="text-[10px] bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-black px-2 py-0.5 rounded-full shadow-2xs">
                                      YOU
                                    </span>

                                    {/* Buffering Indicator for Logged User (10% Electric Accent) */}
                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[var(--accent-action)] text-[var(--accent-action-fg)] text-[10px] font-mono font-black tracking-wider animate-pulse shadow-xs">
                                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--bg-canvas)] animate-ping inline-block shrink-0" />
                                      <span>LIVE BUFFERING // SYNCED</span>
                                    </span>

                                    {equippedBadge && (
                                      <Link
                                        href="/rewards"
                                        className="text-[10px] bg-[var(--bg-canvas)] hover:bg-[#202b23] text-[var(--text-secondary)] border border-[var(--border-hairline)] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 cursor-pointer transition-colors"
                                        title="Equipped Badge - Click to view dedicated Rewards page"
                                      >
                                        <Award className="w-2.5 h-2.5 text-[var(--accent-brand)] shrink-0" />
                                        <span>{equippedBadge.name}</span>
                                      </Link>
                                    )}
                                  </div>
                                )}

                                {/* Athlete Name */}
                                <div className="flex items-center gap-2">
                                  <Link
                                    href={`/leaderboards/${normalizeHandleSlug(contender.handle)}`}
                                    className={`hover:text-[var(--accent-brand)] hover:underline transition-colors ${
                                      isUser
                                        ? "text-base sm:text-lg font-black text-[var(--text-primary)] tracking-tight"
                                        : "font-bold text-[var(--text-primary)] text-xs"
                                    }`}
                                  >
                                    {contender.name}
                                  </Link>
                                </div>

                                {/* Handle & Location */}
                                <div className={`flex items-center gap-1 text-[var(--text-secondary)] truncate ${isUser ? "text-xs font-medium mt-0.5" : "text-[11px]"}`}>
                                  <Link
                                    href={`/leaderboards/${normalizeHandleSlug(contender.handle)}`}
                                    className={`hover:text-[var(--accent-brand)] transition-colors ${isUser ? "font-bold text-[var(--text-secondary)]" : ""}`}
                                  >
                                    {contender.handle}
                                  </Link>
                                  <span>·</span>
                                  <span className="truncate max-w-[180px] text-[var(--text-secondary)]">{contender.location}</span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Division Tier Badge */}
                          <td className={`whitespace-nowrap ${isUser ? "py-4 sm:py-5 px-3 sm:px-4" : "py-3.5 px-3"}`}>
                            <Link
                              href="/rewards"
                              className={`inline-flex items-center gap-1 font-bold rounded transition-colors cursor-pointer ${
                                isUser
                                  ? "text-xs text-[var(--accent-action-fg)] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] px-2.5 py-1 border border-[var(--accent-brand-border)] font-mono shadow-xs"
                                  : "text-[11px] text-[var(--text-secondary)] bg-[var(--bg-canvas)]/70 hover:bg-[#202b23] border border-[var(--border-hairline)] px-2 py-0.5"
                              }`}
                              title="View Dedicated Rewards Page"
                            >
                              <Award className={`${isUser ? "w-3.5 h-3.5 text-[var(--text-primary)]" : "w-3 h-3 text-[var(--accent-brand)]"}`} />
                              <span>{contender.tier}</span>
                            </Link>
                          </td>

                          {/* Streak */}
                          <td className={`whitespace-nowrap ${isUser ? "py-4 sm:py-5 px-3 sm:px-4" : "py-3.5 px-3"}`}>
                            <span className={`inline-flex items-center gap-1 ${isUser ? "text-sm font-black text-[var(--accent-brand)]" : "font-semibold text-[var(--text-secondary)] text-xs"}`}>
                              <Flame className={`${isUser ? "w-4 h-4 fill-[var(--accent-brand)] text-[var(--accent-brand)]" : "w-3.5 h-3.5 text-[var(--accent-brand)] fill-[var(--accent-brand)]"}`} />
                              {contender.streak} days
                            </span>
                          </td>

                          {/* Volume Lifted */}
                          <td className={`whitespace-nowrap font-mono ${isUser ? "py-4 sm:py-5 px-3 sm:px-4 text-sm font-bold text-[var(--text-primary)]" : "py-3.5 px-3 text-xs text-[var(--text-secondary)]"}`}>
                            {contender.volumeKg.toLocaleString()} kg
                          </td>

                          {/* Nutrition Compliance */}
                          <td className={`whitespace-nowrap ${isUser ? "py-4 sm:py-5 px-3 sm:px-4" : "py-3.5 px-3"}`}>
                            <div className="flex items-center gap-2">
                              <div className={`${isUser ? "w-20 h-2 bg-black/60" : "w-16 h-1.5 bg-[var(--bg-canvas)]"} rounded-full overflow-hidden`}>
                                <div
                                  className="h-full bg-gradient-to-r from-[#757761] to-[#B44C3B] rounded-full"
                                  style={{ width: `${contender.nutritionScore}%` }}
                                />
                              </div>
                              <span className={`font-mono font-semibold ${isUser ? "text-xs sm:text-sm font-bold text-[var(--text-primary)]" : "text-xs text-[var(--text-secondary)]"}`}>
                                {contender.nutritionScore}%
                              </span>
                            </div>
                          </td>

                          {/* Arena Score XP (Bigger Font for Current User) */}
                          <td className={`whitespace-nowrap text-right font-black font-mono ${isUser ? "py-4 sm:py-5 px-3 sm:px-4 text-base sm:text-lg text-[var(--accent-brand)]" : "py-3.5 px-3 text-sm text-[var(--text-primary)]"}`}>
                            {contender.xp.toLocaleString()}{" "}
                            <span className={`font-sans font-medium ${isUser ? "text-xs text-[var(--accent-brand)] font-bold" : "text-[11px] text-[var(--text-secondary)]"}`}>XP</span>
                          </td>

                          {/* Interaction */}
                          <td className={`whitespace-nowrap text-center ${isUser ? "py-4 sm:py-5 px-3 sm:px-4" : "py-3.5 px-3"}`}>
                            <button
                              onClick={() => handleFistBump(contender.id)}
                              disabled={contender.hasFistBumped || isUser}
                              title={isUser ? "You can't bump yourself!" : "Send a fist bump"}
                              className={`rounded-lg border transition-colors cursor-pointer ${
                                isUser
                                  ? "p-2 opacity-40 cursor-not-allowed border-[var(--border-hairline)] text-[var(--text-secondary)] text-xs"
                                  : contender.hasFistBumped
                                  ? "p-1.5 bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--accent-brand)] text-xs"
                                  : "p-1.5 bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--text-secondary)] text-xs"
                              }`}
                            >
                              👊 {contender.fistBumps}
                            </button>
                          </td>
                        </tr>
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Continuous Infinite Stream Footer Controls */}
            <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--accent-brand)]" />
                <span>
                  Showing <strong className="text-[var(--text-primary)]">{displayedRows.length}</strong> of <strong className="text-[var(--text-primary)]">{filteredContenders.length}</strong> contenders
                  (14,820 total athletes registered in base).
                </span>
              </div>

              {viewMode === "continuous" && visibleCount < filteredContenders.length ? (
                <button
                  onClick={() => setVisibleCount((prev) => Math.min(filteredContenders.length, prev + 30))}
                  className="px-4 py-2 rounded-[2px] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4 text-[var(--accent-brand)]" />
                  <span>Load Next 30 Contenders (+Infinite Stream)</span>
                </button>
              ) : viewMode === "top10_and_user" ? (
                <button
                  onClick={() => {
                    setViewMode("continuous");
                    setVisibleCount(50);
                  }}
                  className="px-4 py-2 rounded-[2px] bg-[var(--accent-action)] text-[var(--accent-action-fg)] hover:brightness-110 font-black text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md border border-[var(--accent-brand-border)]"
                >
                  <TrendingUp className="w-4 h-4 text-[var(--text-primary)]" />
                  <span>Explore All 100+ Contenders (Continuous Roster)</span>
                </button>
              ) : (
                <div className="text-xs text-[var(--accent-brand)] font-semibold font-mono">
                  ✓ All {filteredContenders.length} contenders loaded in live base
                </div>
              )}
            </div>
          </section>
        </main>

        {/* 6. Current User Sticky Persistent Scorecard / HUD */}
        <footer className="fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-canvas)] backdrop-blur-md border-t border-[var(--border-hairline)] shadow-2xl px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            
            {/* User Status */}
            <div className="flex items-center gap-3">
              <Link
                href="/rewards"
                className="relative transition-transform hover:scale-105 cursor-pointer shrink-0"
                title="Click to view Dedicated Rewards Page"
              >
                <CanvasBadge tier="gold" emblem="trophy" size={42} className="shrink-0" />
              </Link>
              <div>
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                  <span className="font-black text-xs sm:text-sm text-[var(--text-primary)]">David Kim</span>
                  <span className="text-[10px] sm:text-xs font-bold text-[var(--accent-action-fg)] bg-[var(--accent-action)] px-1.5 sm:px-2 py-0.5 rounded font-mono">
                    #{userRank} Global
                  </span>
                  <Link
                    href="/rewards"
                    className="text-[10px] sm:text-xs font-black text-[var(--accent-action-fg)] bg-[var(--accent-action)] hover:brightness-110 border border-[var(--accent-brand-border)] px-2 py-0.5 rounded flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                    title="View dedicated Rewards &amp; Tiers page"
                  >
                    <Award className="w-3 h-3 text-[var(--text-primary)]" />
                    <span>Gold I</span>
                  </Link>
                  <Link
                    href="/rewards"
                    className="hidden md:inline-flex items-center gap-1 text-[10px] font-mono text-[var(--text-secondary)] bg-[var(--bg-canvas)] hover:bg-[#202b23] border border-[var(--border-hairline)] px-2.5 py-0.5 rounded-full transition-colors cursor-pointer"
                    title="Equipped Arena Badge - Click to Change on Rewards Page"
                  >
                    <span>🛡️ {equippedBadge.name}</span>
                  </Link>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] flex items-center gap-2 pt-0.5">
                  <span className="font-mono font-bold text-[var(--accent-brand)]">{userXp.toLocaleString()} XP</span>
                  <span>·</span>
                  <span>Need {Math.max(0, 10000 - userXp)} XP to reach Emerald Titan</span>
                  <div className="w-20 h-1.5 bg-black/60 rounded-full overflow-hidden hidden md:block">
                    <div
                      className="h-full bg-gradient-to-r from-[#757761] to-[#B44C3B] rounded-full"
                      style={{ width: `${Math.min(100, ((userXp - 5000) / 5000) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Climb Triggers & Reward Page button */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Link
                href="/rewards"
                className="flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 sm:py-2 rounded-[2px] bg-[var(--accent-action)] text-[var(--accent-action-fg)] hover:brightness-110 text-[11px] sm:text-xs font-black transition-all active:scale-95 cursor-pointer shadow-sm border border-[var(--accent-brand-border)]"
                title="Open Dedicated Rewards Page"
              >
                <Award className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                <span className="hidden sm:inline">Rewards </span>
                <span>Page</span>
              </Link>

              <button
                onClick={handleLogMealXP}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-[2px] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[11px] sm:text-xs font-bold text-[var(--text-primary)] transition-all active:scale-95 cursor-pointer shadow-2xs"
              >
                <Utensils className="w-3.5 h-3.5 text-[var(--accent-brand)]" />
                <span className="hidden sm:inline">Log Kirana Fuel</span>
                <span className="sm:hidden">Fuel</span>
                <span className="text-[var(--accent-brand)]"> (+50)</span>
              </button>

              <button
                onClick={handleLogWorkoutXP}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-[2px] bg-[var(--accent-action)] hover:bg-[var(--accent-action-hover)] text-[var(--accent-action-fg)] text-[11px] sm:text-xs font-black transition-all active:scale-95 cursor-pointer shadow-md"
              >
                <Dumbbell className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                <span className="hidden sm:inline">Log Session</span>
                <span className="sm:hidden">Workout</span>
                <span> (+150)</span>
              </button>

              {isAuthenticated && (
                <Link
                  href="/dashboard"
                  className="p-1.5 sm:p-2 rounded-[2px] border border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  title="Return to Dashboard"
                >
                  <LayoutDashboard className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </footer>
      </div>
    </ArenaToastProvider>
  );
}

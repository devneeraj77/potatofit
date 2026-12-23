"use client";

import React, { Suspense, useState, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Dropdown, Button, Label, Description } from "@heroui/react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Minus,
  MapPin,
  Flame,
  Zap,
  HeartPulse,
  Target,
  Trophy,
  Utensils,
  Dumbbell,
  Share2,
  Check,
  Sparkles,
  Scale,
  Compass,
  LayoutDashboard,
  ChevronDown,
  Clock,
  Activity,
  Moon,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import CanvasBadge from "@/components/CanvasBadge";
import PotatoFitLogo from "@/components/PotatoFitLogo";
import { getAthleteProfile, normalizeHandleSlug } from "@/lib/leaderboard-data";

const emptySubscribe = () => () => {};

function getStoredFistBump(slug: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(`uchitatvam_fb_${slug}`) === "1";
  } catch {
    return false;
  }
}

function AthleteProfileContent() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const rawUsername = typeof params?.username === "string" ? params.username : "aarav_fit";
  const slug = normalizeHandleSlug(rawUsername);

  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const { profile, nearbyContenders, currentUser } = useMemo(
    () => getAthleteProfile(rawUsername),
    [rawUsername]
  );

  const [hasFistBumped, setHasFistBumped] = useState<boolean>(() => getStoredFistBump(slug));
  const [copiedLink, setCopiedLink] = useState(false);
  const [compareWithMe, setCompareWithMe] = useState(false);

  const displayFistBumps = profile.fistBumps + (hasFistBumped ? 1 : 0);
  const rankDelta = profile.prevRank - profile.rank;

  const handleFistBump = () => {
    const next = !hasFistBumped;
    setHasFistBumped(next);
    try {
      if (next) {
        window.localStorage.setItem(`uchitatvam_fb_${slug}`, "1");
      } else {
        window.localStorage.removeItem(`uchitatvam_fb_${slug}`);
      }
    } catch {
      // Ignore storage restrictions
    }
  };

  const handleCopyProfileUrl = async () => {
    try {
      if (typeof window !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent-brand-subtle)] selection:text-[var(--text-primary)]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[var(--bg-canvas)] backdrop-blur-xl border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/leaderboards"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-xs font-bold text-[var(--text-primary)] transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[var(--accent-brand)]" />
              <span>Leaderboards</span>
            </Link>
            <span className="text-[var(--text-secondary)] hidden sm:inline">/</span>
            <span className="text-xs font-mono text-[var(--text-secondary)] truncate hidden sm:inline">
              {profile.handle}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/" className="hidden md:flex items-center mr-2">
              <PotatoFitLogo size="sm" variant="dark" />
            </Link>

            <Dropdown>
              <Button
                variant="secondary"
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-[2px] cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-[var(--accent-brand)]" />
                <span>Arena Portals</span>
                <ChevronDown className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
              </Button>
              <Dropdown.Popover className="min-w-[230px] z-[70] p-1.5 bg-[var(--bg-surface)] backdrop-blur-xl border border-[var(--border-hairline)] rounded-none shadow-2xl">
                <Dropdown.Menu
                  aria-label="Arena navigation"
                  onAction={(key) => {
                    if (key === "dashboard") router.push("/");
                    if (key === "leaderboards") router.push("/leaderboards");
                    if (key === "rewards") router.push("/rewards");
                    if (key === "admin") router.push("/admin");
                  }}
                  className="space-y-1 outline-none"
                >
                  <Dropdown.Item
                    id="dashboard"
                    textValue="Svastha Dashboard"
                    className="flex items-center gap-2.5 p-2 rounded-[2px] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer outline-none"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[var(--accent-brand)] shrink-0" />
                    <div className="flex flex-col">
                      <Label className="text-xs font-bold text-[var(--text-primary)]">Svastha Dashboard</Label>
                      <Description className="text-[10px] text-[var(--text-secondary)]">
                        Prana, Dharana &amp; Dinacharya
                      </Description>
                    </div>
                  </Dropdown.Item>
                  <Dropdown.Item
                    id="leaderboards"
                    textValue="Global Leaderboards"
                    className="flex items-center gap-2.5 p-2 rounded-[2px] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer outline-none"
                  >
                    <Trophy className="w-4 h-4 text-[var(--accent-brand)] shrink-0" />
                    <div className="flex flex-col">
                      <Label className="text-xs font-bold text-[var(--text-primary)]">Global Leaderboards</Label>
                      <Description className="text-[10px] text-[var(--text-secondary)]">
                        Ranked Akhada contenders
                      </Description>
                    </div>
                  </Dropdown.Item>
                  <Dropdown.Item
                    id="rewards"
                    textValue="Kirana & Rewards"
                    className="flex items-center gap-2.5 p-2 rounded-[2px] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer outline-none"
                  >
                    <Sparkles className="w-4 h-4 text-[var(--accent-brand)] shrink-0" />
                    <div className="flex flex-col">
                      <Label className="text-xs font-bold text-[var(--text-primary)]">Mandi Rewards Vault</Label>
                      <Description className="text-[10px] text-[var(--text-secondary)]">
                        Redeem earned Karma XP
                      </Description>
                    </div>
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Athlete Hero Header */}
        <section className="rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {/* Avatar + Rank Crest */}
              <div className="relative shrink-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-none bg-[var(--bg-canvas)] border border-[var(--accent-brand-border)] flex items-center justify-center shadow-inner">
                  <span className="font-serif text-2xl sm:text-3xl font-bold text-[var(--accent-brand)] tracking-wider">
                    {profile.avatarText}
                  </span>
                </div>
                <div className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-lg bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-mono text-xs font-black tabular-nums shadow">
                  #{profile.rank}
                </div>
              </div>

              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[var(--text-secondary)]">
                  <span className="text-[var(--accent-brand)] font-bold uppercase tracking-wider">
                    {profile.tier}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    {rankDelta > 0 ? (
                      <>
                        <ArrowUp className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400 font-bold">+{rankDelta} this week</span>
                      </>
                    ) : rankDelta < 0 ? (
                      <>
                        <ArrowDown className="w-3.5 h-3.5 text-amber-400" />
                        <span className="text-amber-400 font-bold">{rankDelta} this week</span>
                      </>
                    ) : (
                      <>
                        <Minus className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                        <span>Steady Rank</span>
                      </>
                    )}
                  </span>
                  <span>·</span>
                  <span>{profile.isRankedContender ? "Verified Arena Athlete" : "Community Profile"}</span>
                </div>

                <div className="flex flex-wrap items-baseline gap-3">
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
                    {profile.name}
                  </h1>
                  <span className="text-sm font-mono text-[var(--text-secondary)]">{profile.handle}</span>
                </div>

                <p className="text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                  {profile.bio}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--accent-brand)]" />
                    {profile.location}
                  </span>
                  <span className="text-[var(--text-secondary)]">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5 text-[var(--accent-brand)]" />
                    {profile.mandiHub}
                  </span>
                  <span className="text-[var(--text-secondary)]">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                    Member since {profile.joinedMonth}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleFistBump}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] text-xs font-bold transition-all cursor-pointer border ${
                  hasFistBumped
                    ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] border-[var(--accent-brand-border)]"
                    : "bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--accent-brand)]"
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>{hasFistBumped ? "Prana Sent" : "Fist Bump"}</span>
                <span className="font-mono font-black tabular-nums">
                  {displayFistBumps}
                </span>
              </button>

              {!profile.isCurrentUser && (
                <button
                  type="button"
                  onClick={() => setCompareWithMe((v) => !v)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] text-xs font-bold transition-all cursor-pointer border ${
                    compareWithMe
                      ? "bg-[var(--bg-subtle)] text-[var(--accent-brand)] border-[var(--accent-brand-border)]"
                      : "bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:bg-[var(--bg-canvas)]"
                  }`}
                >
                  <Scale className="w-4 h-4" />
                  <span>{compareWithMe ? "Hide Comparison" : "Compare vs Me"}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyProfileUrl}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-[2px] text-xs font-bold bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-canvas)] transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4 text-[var(--text-secondary)]" />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Optional Head-to-Head Comparison Drawer */}
          {compareWithMe && !profile.isCurrentUser && (
            <div className="mt-6 pt-5 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-4 flex items-center justify-between text-xs">
                <span className="font-mono uppercase tracking-wider text-[var(--accent-brand)] font-bold">
                  Head-to-Head Delta · {profile.handle} vs {currentUser.handle}
                </span>
                <span className="text-[var(--text-secondary)]">Live Arena Standing</span>
              </div>

              {[
                {
                  label: "Arena XP",
                  them: `${profile.xp.toLocaleString()} XP`,
                  diff: profile.xp - currentUser.xp,
                  suffix: "XP",
                },
                {
                  label: "Tapas Streak",
                  them: `${profile.streak} days`,
                  diff: profile.streak - currentUser.streak,
                  suffix: "days",
                },
                {
                  label: "Monthly Volume",
                  them: `${(profile.volumeKg / 1000).toFixed(1)}t`,
                  diff: Number(((profile.volumeKg - currentUser.volumeKg) / 1000).toFixed(1)),
                  suffix: "t",
                },
                {
                  label: "Ahara Score",
                  them: `${profile.nutritionScore}%`,
                  diff: profile.nutritionScore - currentUser.nutritionScore,
                  suffix: "%",
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5"
                >
                  <p className="text-[11px] font-mono uppercase text-[var(--text-secondary)]">{row.label}</p>
                  <p className="text-lg font-mono font-black text-[var(--text-primary)] tabular-nums mt-1">
                    {row.them}
                  </p>
                  <p
                    className={`text-xs font-mono mt-0.5 tabular-nums ${
                      row.diff > 0
                        ? "text-amber-400"
                        : row.diff < 0
                        ? "text-emerald-400"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {row.diff > 0
                      ? `+${row.diff.toLocaleString()} ${row.suffix} ahead of you`
                      : row.diff < 0
                      ? `You lead by ${Math.abs(row.diff).toLocaleString()} ${row.suffix}`
                      : "Dead even"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4-Column Sanskrit Biometric KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="font-mono uppercase tracking-wider">Svastha · Health Status</span>
              <HeartPulse className="w-4 h-4 text-[var(--accent-brand)]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-mono font-black text-[var(--accent-brand)] tabular-nums">
                {profile.svasthaScore}
              </span>
              <span className="text-xs font-mono text-[var(--text-secondary)]">/ 100</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {profile.svasthaLabel} · HRV {profile.hrvMs} ms · RHR {profile.restingHr} bpm
            </p>
          </div>

          <div className="rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="font-mono uppercase tracking-wider">Prana · 7-Day Energy</span>
              <Flame className="w-4 h-4 text-[var(--accent-brand)]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-mono font-black text-[var(--text-primary)] tabular-nums">
                {profile.pranaWeeklyKcal.toLocaleString()}
              </span>
              <span className="text-xs font-mono text-[var(--text-secondary)]">kcal</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {(profile.volumeKg / 1000).toFixed(1)}t monthly lift · {profile.xp.toLocaleString()} XP
            </p>
          </div>

          <div className="rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="font-mono uppercase tracking-wider">Dharana · Focus Index</span>
              <Target className="w-4 h-4 text-[var(--accent-brand)]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-mono font-black text-[var(--text-primary)] tabular-nums">
                {profile.dharanaFocusPct}%
              </span>
              <span className="text-xs font-mono text-emerald-400">on-target</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Ahara compliance {profile.nutritionScore}% · Avg {profile.sleepHours}h sleep
            </p>
          </div>

          <div className="rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="font-mono uppercase tracking-wider">Tapas · Active Streak</span>
              <Trophy className="w-4 h-4 text-[var(--accent-brand)]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-mono font-black text-[var(--text-primary)] tabular-nums">
                {profile.streak}
              </span>
              <span className="text-xs font-mono text-[var(--text-secondary)]">days</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Daily Mandi spend ~₹{profile.dailyBudgetInr} · Unbroken cadence
            </p>
          </div>
        </section>

        {/* Primary Analytics Row: 7-Day Prana Telemetry Chart + Dharana Focus Areas */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 7-Day Prana & Volume Chart */}
          <div className="lg:col-span-7 rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[var(--accent-brand)]" />
                  <span>Prana · 7-Day Energy &amp; Lift Output</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Daily active Prana expenditure (kcal) plotted against Svastha readiness score.
                </p>
              </div>
              <span className="text-xs font-mono text-[var(--text-secondary)] tabular-nums">
                Avg {Math.round(profile.pranaWeeklyKcal / 7)} kcal / day
              </span>
            </div>

            <div className="h-[260px] w-full mt-5">
              {isMounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={profile.sevenDayPrana}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(117,119,97,0.18)" />
                    <XAxis
                      dataKey="day"
                      stroke="#A0A493"
                      tick={{ fill: "#A0A493", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="left"
                      stroke="#A0A493"
                      tick={{ fill: "#A0A493", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      domain={[60, 100]}
                      stroke="#A0A493"
                      tick={{ fill: "#A0A493", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1F1E1C",
                        border: "1px solid rgba(117,119,97,0.45)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "#F1F5EE",
                      }}
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="pranaKcal"
                      name="Prana Burn (kcal)"
                      fill="#B44C3B"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="svasthaScore"
                      name="Svastha Readiness"
                      stroke="var(--accent-brand)"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#1F1E1C", stroke: "var(--accent-brand)", strokeWidth: 2 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full rounded-none bg-[var(--bg-canvas)] animate-pulse" />
              )}
            </div>
          </div>

          {/* Dharana Focus Areas */}
          <div className="lg:col-span-5 rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 flex flex-col justify-between">
            <div>
              <div className="pb-4 border-b border-[var(--border-hairline)]">
                <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Target className="w-4 h-4 text-[var(--accent-brand)]" />
                  <span>Dharana · Focus Areas</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Weekly pillar adherence across strength, breathwork, nutrition, and mobility.
                </p>
              </div>

              <div className="space-y-4 mt-5">
                {profile.dharanaAreas.map((area) => (
                  <div key={area.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[var(--accent-brand)]">
                          {area.sanskrit}
                        </span>
                        <span className="text-[var(--text-secondary)]">{area.label}</span>
                      </div>
                      <span className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                        {area.adherencePct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--bg-canvas)] overflow-hidden border border-[var(--border-hairline)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-action)]"
                        style={{ width: `${area.adherencePct}%` }}
                      />
                    </div>
                    <p className="text-[11px] font-mono text-[var(--text-secondary)] tabular-nums">
                      {area.weeklyMinutes} active mins logged this week
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5 text-[var(--accent-brand)]" />
                Sleep Recovery: <strong className="text-[var(--text-primary)] font-mono">{profile.sleepHours}h</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Biometrics Verified
              </span>
            </div>
          </div>
        </section>

        {/* Secondary Row: Akhada PRs + Ahara Mandi Stack */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Akhada PRs */}
          <div className="lg:col-span-6 rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6">
            <div className="pb-4 border-b border-[var(--border-hairline)]">
              <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-[var(--accent-brand)]" />
                <span>Vyayama · Akhada Personal Records</span>
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Benchmarks verified across traditional Indian functional strength movements.
              </p>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] mt-2">
              {profile.akhadaPRs.map((pr) => (
                <div
                  key={pr.sanskritName}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      {pr.sanskritName}{" "}
                      <span className="text-xs font-normal text-[var(--text-secondary)]">
                        · {pr.movement}
                      </span>
                    </p>
                    <p className="text-[11px] font-mono text-[var(--text-secondary)] mt-0.5">
                      Verified {pr.verifiedDate}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-mono font-black text-[var(--accent-brand)] tabular-nums">
                      {pr.record}
                    </p>
                    <p className="text-[11px] font-mono text-emerald-400">{pr.percentile}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ahara Kirana Fuel Stack */}
          <div className="lg:col-span-6 rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-[var(--accent-brand)]" />
                  <span>Ahara · Daily Mandi Nutrition Stack</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Whole-food Indian staples sourced via {profile.mandiHub}.
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-[var(--accent-brand)] tabular-nums">
                {profile.nutritionScore}% Score
              </span>
            </div>

            <div className="space-y-3 mt-4">
              {profile.aharaStack.map((meal) => (
                <div
                  key={meal.item}
                  className="rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--text-primary)] truncate">{meal.item}</p>
                    <p className="text-xs font-mono text-[var(--text-secondary)] mt-0.5">
                      {meal.macros} · {meal.source}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-black text-[var(--accent-brand)] shrink-0 tabular-nums">
                    ₹{meal.costInr}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom Row: Verified Badges + Recent Sessions + Nearby Ranked Contenders */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Verified Canvas Badges */}
          <div className="lg:col-span-5 rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6">
            <div className="pb-4 border-b border-[var(--border-hairline)]">
              <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[var(--accent-brand)]" />
                <span>Arena Honors &amp; Badges</span>
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Earned through unbroken Tapas streaks and verified biometric logs.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3.5 mt-4">
              {profile.badges.map((badge) => (
                <div
                  key={badge.id}
                  className="rounded-none bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5 flex flex-col items-center text-center"
                >
                  <CanvasBadge
                    tier={badge.tier}
                    emblem={badge.emblem}
                    rarity={badge.rarity}
                    size={72}
                  />
                  <p className="text-xs font-bold text-[var(--text-primary)] mt-2">{badge.title}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{badge.subtitle}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Training Sessions & Nearby Contenders */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6">
              <div className="pb-4 border-b border-[var(--border-hairline)]">
                <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[var(--accent-brand)]" />
                  <span>Recent Dinacharya &amp; Vyayama Logs</span>
                </h2>
              </div>
              <div className="divide-y divide-[var(--border-hairline)] mt-2">
                {profile.recentSessions.map((session) => (
                  <div
                    key={session.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-bold text-[var(--text-primary)]">{session.title}</p>
                      <p className="text-xs font-mono text-[var(--text-secondary)] mt-0.5">
                        {session.category} · {session.durationMins} mins · {session.loggedAgo}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-sm font-mono font-bold text-[var(--accent-brand)] tabular-nums">
                        {session.pranaKcal} kcal Prana
                      </p>
                      <p className="text-[11px] text-emerald-400 font-mono">
                        {session.svasthaImpact}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Nearby Ranked Contenders */}
            <div className="rounded-none bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
                <h2 className="text-sm font-bold uppercase tracking-wider font-mono text-[var(--text-secondary)] flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[var(--accent-brand)]" />
                  <span>Nearby Ranked Contenders</span>
                </h2>
                <Link
                  href="/leaderboards"
                  className="text-xs font-bold text-[var(--accent-brand)] hover:underline"
                >
                  View Full Ladder
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                {nearbyContenders.map((other) => (
                  <Link
                    key={other.id}
                    href={`/leaderboards/${normalizeHandleSlug(other.handle)}`}
                    className="rounded-none bg-[var(--bg-canvas)] hover:bg-[#161E1A] border border-[var(--border-hairline)] hover:border-[var(--accent-brand)] p-3.5 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs font-black text-[var(--accent-brand)] w-7 tabular-nums">
                        #{other.rank}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--text-primary)] truncate">{other.name}</p>
                        <p className="text-[11px] font-mono text-[var(--text-secondary)] truncate">
                          {other.handle} · {other.tier}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-[var(--text-secondary)] shrink-0 tabular-nums">
                      {other.xp.toLocaleString()} XP
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function AthleteProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 rounded-full border-2 border-[var(--accent-brand-border)] border-t-transparent animate-spin mx-auto" />
            <p className="text-xs font-mono text-[var(--text-secondary)]">Loading Athlete Profile...</p>
          </div>
        </div>
      }
    >
      <AthleteProfileContent />
    </Suspense>
  );
}

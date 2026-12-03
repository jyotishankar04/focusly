"use client"

import Link from "next/link"
import * as React from "react"
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Coffee,
  Flame,
  ImageDown,
  Layers,
  PieChart,
  Sun,
  Target,
} from "lucide-react"
import { AnalyticsActions } from "@/components/analytics/AnalyticsActions"
import { EmptyState } from "@/components/analytics/EmptyState"
import { FocusCalendar } from "@/components/analytics/FocusCalendar"
import { FocusChart } from "@/components/analytics/FocusChart"
import { PeriodSelector } from "@/components/analytics/PeriodSelector"
import { StatCard } from "@/components/analytics/StatCard"
import { EvilRadialChart } from "@/components/evilcharts/charts/recharts-radial-chart"
import type { ChartConfig } from "@/components/evilcharts/ui/recharts-chart"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useAnalytics } from "@/hooks/useAnalytics"
import { useSettings } from "@/hooks/useSettings"
import { useTodayKey } from "@/hooks/useTodayKey"
import {
  filterStatsByPeriod,
  formatDayHeading,
  formatFocusDuration,
  summarizeDailyStats,
} from "@/lib/analytics-utils"
import type { AnalyticsPeriod } from "@/types/analytics"

const GOAL_PRESET_MINUTES = [60, 120, 240, 360, 480]

const goalChartConfig = {
  goal: {
    label: "Goal",
    colors: { light: ["#7c3aed"], dark: ["#c4b5fd"] },
  },
} satisfies ChartConfig

const distributionChartConfig = {
  focus: {
    label: "Focus",
    colors: { light: ["#7c3aed"], dark: ["#c4b5fd"] },
  },
  break: {
    label: "Break",
    colors: { light: ["#cbd5e1"], dark: ["rgba(255,255,255,0.28)"] },
  },
} satisfies ChartConfig

export function AnalyticsOverview() {
  const { data } = useAnalytics()
  const { settings, updateSettings } = useSettings()
  const [period, setPeriod] = React.useState<AnalyticsPeriod>("7d")

  const todayKey = useTodayKey()
  const filteredStats = todayKey
    ? filterStatsByPeriod(data.dailyStats, period, todayKey)
    : data.dailyStats
  const summary = summarizeDailyStats(filteredStats)
  const todayStat = data.dailyStats.find((d) => d.date === todayKey)

  const dailyGoalSeconds = Math.max(15, settings.dailyGoalMinutes) * 60
  const todayFocus = todayStat?.focusSeconds ?? 0
  const todayBreak = todayStat?.breakSeconds ?? 0
  const todaySessions = todayStat?.sessionsStarted ?? 0
  const todayCompleted = todayStat?.sessionsCompleted ?? 0
  const todayGoalPct = Math.min(
    100,
    Math.round((todayFocus / dailyGoalSeconds) * 100)
  )

  const modeBreakdown = React.useMemo(() => {
    const allowedDates = new Set(filteredStats.map((d) => d.date))
    const totals = {
      pomodoro: { seconds: 0, count: 0 },
      countdown: { seconds: 0, count: 0 },
      stopwatch: { seconds: 0, count: 0 },
    }
    for (const s of data.sessions) {
      if (s.type !== "focus") continue
      if (period !== "all" && !allowedDates.has(s.date)) continue
      totals[s.mode].seconds += s.durationSeconds
      totals[s.mode].count += 1
    }
    const maxSec = Math.max(
      1,
      totals.pomodoro.seconds,
      totals.countdown.seconds,
      totals.stopwatch.seconds
    )
    return { totals, maxSec }
  }, [data.sessions, filteredStats, period])

  const periodSubtitle =
    period === "today"
      ? "Today"
      : period === "7d"
        ? "Last 7 days"
        : period === "30d"
          ? "Last 30 days"
          : "All time"

  const handleExportSummaryPng = React.useCallback(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 1000
    canvas.height = 520
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const grad = ctx.createLinearGradient(0, 0, 1000, 520)
    grad.addColorStop(0, "#141428")
    grad.addColorStop(1, "#09090f")
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 1000, 520)

    ctx.strokeStyle = "rgba(255,255,255,0.12)"
    ctx.lineWidth = 2
    ctx.strokeRect(28, 28, 944, 464)

    ctx.fillStyle = "#c4b5fd"
    ctx.font = "600 18px Inter, sans-serif"
    ctx.fillText("FOCUSLY · FOCUS SUMMARY", 64, 82)

    ctx.fillStyle = "#ffffff"
    ctx.font = "700 44px Inter, sans-serif"
    ctx.fillText(periodSubtitle, 64, 134)

    const cards = [
      { label: "Focus Time", val: formatFocusDuration(summary.focusSeconds) },
      { label: "Sessions", val: String(summary.sessionsCompleted) },
      { label: "Current Streak", val: `${data.currentStreak}d` },
      { label: "Today Goal", val: `${todayGoalPct}%` },
    ]
    cards.forEach((c, idx) => {
      const x = 64 + idx * 224
      const y = 190
      ctx.fillStyle = "rgba(255,255,255,0.06)"
      ctx.fillRect(x, y, 204, 148)
      ctx.strokeStyle = "rgba(255,255,255,0.12)"
      ctx.strokeRect(x, y, 204, 148)
      ctx.fillStyle = "rgba(255,255,255,0.65)"
      ctx.font = "500 16px Inter, sans-serif"
      ctx.fillText(c.label, x + 20, y + 40)
      ctx.fillStyle = "#ffffff"
      ctx.font = "700 36px Inter, sans-serif"
      ctx.fillText(c.val, x + 20, y + 104)
    })

    ctx.fillStyle = "rgba(255,255,255,0.5)"
    ctx.font = "400 16px Inter, sans-serif"
    ctx.fillText("Generated by Focusly · P99 Engineering", 64, 444)

    const link = document.createElement("a")
    link.download = `focusly-summary-${todayKey || "report"}.png`
    link.href = canvas.toDataURL("image/png")
    link.click()
  }, [
    data.currentStreak,
    periodSubtitle,
    summary.focusSeconds,
    summary.sessionsCompleted,
    todayGoalPct,
    todayKey,
  ])

  const distTotal = summary.focusSeconds + summary.breakSeconds
  const focusPct =
    distTotal > 0 ? Math.round((summary.focusSeconds / distTotal) * 100) : 0
  const breakPct = distTotal > 0 ? 100 - focusPct : 0

  const recentDays = [...data.dailyStats]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 14)

  return (
    <>
      <div className="flex shrink-0 flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <BarChart3
            className="size-6"
            style={{ color: "var(--timer-accent)" }}
          />
          <div className="flex flex-col">
            <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
            <p className="text-xs" style={{ color: "var(--timer-muted-fg)" }}>
              Your focus journey and progress
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <PeriodSelector value={period} onChange={setPeriod} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportSummaryPng}
            className="gap-1.5 rounded-full text-xs"
          >
            <ImageDown className="size-3.5" />
            <span>Summary PNG</span>
          </Button>
          <AnalyticsActions />
        </div>
      </div>

      {data.sessionsStarted === 0 ? (
        <EmptyState />
      ) : (
        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-4 pr-3">
          {/* Top 4 Stat Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Focus Time"
              value={formatFocusDuration(summary.focusSeconds)}
              subtitle={periodSubtitle}
              icon={Clock}
            />
            <StatCard
              title="Sessions"
              value={String(summary.sessionsCompleted)}
              subtitle={`Completed (${periodSubtitle.toLowerCase()})`}
              icon={Layers}
            />
            <StatCard
              title="Current Streak"
              value={`${data.currentStreak} ${data.currentStreak === 1 ? "day" : "days"}`}
              subtitle={`Longest: ${data.longestStreak} ${data.longestStreak === 1 ? "day" : "days"}`}
              icon={Flame}
            />
            <StatCard
              title="Avg. Session"
              value={formatFocusDuration(summary.averageSessionSeconds)}
              subtitle="Per completed session"
              icon={Target}
            />
          </div>

          {/* Middle Row: 7-Day Chart, Today Glance, Focus Distribution */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <FocusChart dailyStats={data.dailyStats} />

            {/* Today at a Glance */}
            <div
              className="flex flex-col justify-between gap-4 rounded-2xl border p-5 backdrop-blur-xl"
              style={{
                backgroundColor: "var(--timer-glass-bg)",
                borderColor: "var(--timer-glass-border)",
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Sun
                      className="size-4"
                      style={{ color: "var(--timer-accent)" }}
                    />
                    <span>Today</span>
                  </div>
                  <p
                    className="text-xs"
                    style={{ color: "var(--timer-muted-fg)" }}
                  >
                    Your focus at a glance
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {GOAL_PRESET_MINUTES.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => updateSettings({ dailyGoalMinutes: mins })}
                      className={
                        settings.dailyGoalMinutes === mins
                          ? "rounded-full bg-foreground/15 px-2 py-0.5 text-[10px] font-semibold"
                          : "rounded-full px-2 py-0.5 text-[10px] opacity-60 hover:bg-foreground/8 hover:opacity-100"
                      }
                    >
                      {mins / 60}h
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative size-32 shrink-0">
                  <EvilRadialChart
                    data={[{ metric: "goal", value: todayGoalPct }]}
                    nameKey="metric"
                    config={goalChartConfig}
                    max={100}
                    innerRadius="62%"
                    outerRadius="100%"
                    className="size-full"
                  >
                    <EvilRadialChart.Tooltip />
                    <EvilRadialChart.RadialBar dataKey="value" />
                  </EvilRadialChart>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-base font-semibold tabular-nums">
                      {todayGoalPct}%
                    </span>
                    <span
                      className="text-[10px]"
                      style={{ color: "var(--timer-muted-fg)" }}
                    >
                      {settings.dailyGoalMinutes >= 60
                        ? `${(settings.dailyGoalMinutes / 60).toFixed(
                            settings.dailyGoalMinutes % 60 === 0 ? 0 : 1
                          )}h goal`
                        : `${settings.dailyGoalMinutes}m goal`}
                    </span>
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 opacity-80">
                      <Clock className="size-3.5" />
                      Focus time
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatFocusDuration(todayFocus)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 opacity-80">
                      <Coffee className="size-3.5" />
                      Break time
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatFocusDuration(todayBreak)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 opacity-80">
                      <Layers className="size-3.5" />
                      Sessions
                    </span>
                    <span className="font-semibold tabular-nums">
                      {todaySessions}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 opacity-80">
                      <CheckCircle2 className="size-3.5" />
                      Completed
                    </span>
                    <span className="font-semibold tabular-nums">
                      {todayCompleted}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Focus vs Break Distribution */}
            <div
              className="flex flex-col justify-between gap-4 rounded-2xl border p-5 backdrop-blur-xl"
              style={{
                backgroundColor: "var(--timer-glass-bg)",
                borderColor: "var(--timer-glass-border)",
              }}
            >
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <PieChart
                    className="size-4"
                    style={{ color: "var(--timer-accent)" }}
                  />
                  <span>Focus Distribution</span>
                </div>
                <p
                  className="text-xs"
                  style={{ color: "var(--timer-muted-fg)" }}
                >
                  Focus vs. break ({periodSubtitle.toLowerCase()})
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative size-32 shrink-0">
                  <EvilRadialChart
                    data={[
                      {
                        segment: "focus",
                        minutes: Math.round(summary.focusSeconds / 60),
                      },
                      {
                        segment: "break",
                        minutes: Math.round(summary.breakSeconds / 60),
                      },
                    ]}
                    nameKey="segment"
                    config={distributionChartConfig}
                    innerRadius="52%"
                    outerRadius="100%"
                    className="size-full"
                  >
                    <EvilRadialChart.Tooltip />
                    <EvilRadialChart.RadialBar dataKey="minutes" />
                  </EvilRadialChart>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xs font-semibold tabular-nums">
                      {formatFocusDuration(distTotal)}
                    </span>
                    <span
                      className="text-[10px]"
                      style={{ color: "var(--timer-muted-fg)" }}
                    >
                      Total
                    </span>
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-3 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: "var(--timer-accent)" }}
                      />
                      <span>Focus</span>
                    </div>
                    <span className="font-semibold tabular-nums">
                      {focusPct}% · {formatFocusDuration(summary.focusSeconds)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: "var(--timer-track)" }}
                      />
                      <span>Break</span>
                    </div>
                    <span className="font-semibold tabular-nums">
                      {breakPct}% · {formatFocusDuration(summary.breakSeconds)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mode Breakdown */}
          <div
            className="flex flex-col gap-3 rounded-2xl border p-5 backdrop-blur-xl"
            style={{
              backgroundColor: "var(--timer-glass-bg)",
              borderColor: "var(--timer-glass-border)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Layers
                  className="size-4"
                  style={{ color: "var(--timer-accent)" }}
                />
                <span>Mode Breakdown</span>
              </div>
              <span
                className="text-xs"
                style={{ color: "var(--timer-muted-fg)" }}
              >
                {periodSubtitle}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(
                [
                  { id: "pomodoro", label: "Pomodoro" },
                  { id: "countdown", label: "Countdown" },
                  { id: "stopwatch", label: "Stopwatch" },
                ] as const
              ).map((m) => {
                const entry = modeBreakdown.totals[m.id]
                const widthPct = Math.round(
                  (entry.seconds / modeBreakdown.maxSec) * 100
                )
                return (
                  <div
                    key={m.id}
                    className="flex flex-col gap-2 rounded-xl border px-3.5 py-3"
                    style={{
                      backgroundColor: "var(--timer-pill-bg)",
                      borderColor: "var(--timer-border)",
                    }}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">{m.label}</span>
                      <span className="font-semibold tabular-nums">
                        {formatFocusDuration(entry.seconds)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${entry.seconds > 0 ? Math.max(6, widthPct) : 0}%`,
                          backgroundColor: "var(--timer-accent)",
                        }}
                      />
                    </div>
                    <span
                      className="text-[11px]"
                      style={{ color: "var(--timer-muted-fg)" }}
                    >
                      {entry.count} focus {entry.count === 1 ? "session" : "sessions"}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Bottom Row: Daily History Preview + Focus Calendar */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div
              className="flex flex-col justify-between gap-4 rounded-2xl border p-5 backdrop-blur-xl lg:col-span-2"
              style={{
                backgroundColor: "var(--timer-glass-bg)",
                borderColor: "var(--timer-glass-border)",
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-sm font-semibold">
                    Recent Daily History
                  </h2>
                  <p
                    className="text-xs"
                    style={{ color: "var(--timer-muted-fg)" }}
                  >
                    Day-by-day focus breakdown
                  </p>
                </div>

                <Button
                  nativeButton={false}
                  render={<Link href="/analytics/history" />}
                  variant="ghost"
                  size="sm"
                  className="rounded-full border px-3.5 text-xs"
                  style={{
                    backgroundColor: "var(--timer-pill-bg)",
                    borderColor: "var(--timer-border)",
                    color: "var(--timer-fg)",
                  }}
                >
                  <span>View Daily History</span>
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </div>

              <ScrollArea className="h-72">
                <div className="flex flex-col gap-2.5 pr-3">
                  {recentDays.map((day) => {
                    const heading = formatDayHeading(day.date, todayKey)
                    return (
                      <Link
                        key={day.date}
                        href={`/analytics/history?date=${day.date}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 transition hover:bg-foreground/8"
                        style={{
                          backgroundColor: "var(--timer-pill-bg)",
                          borderColor: "var(--timer-border)",
                        }}
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium">
                            {heading.badge
                              ? `${heading.badge} · ${heading.label}`
                              : heading.label}
                          </span>
                          <span
                            className="text-xs"
                            style={{ color: "var(--timer-muted-fg)" }}
                          >
                            {day.sessionsStarted} sessions ·{" "}
                            {formatFocusDuration(day.totalSeconds)} total
                          </span>
                        </div>

                        <div className="flex items-center gap-4 text-xs tabular-nums">
                          <div className="flex flex-col items-end">
                            <span className="font-semibold">
                              {formatFocusDuration(day.focusSeconds)}
                            </span>
                            <span style={{ color: "var(--timer-muted-fg)" }}>
                              Focus
                            </span>
                          </div>
                          <div className="flex flex-col items-end">
                            <span className="font-semibold">
                              {day.sessionsCompleted}
                            </span>
                            <span style={{ color: "var(--timer-muted-fg)" }}>
                              Completed
                            </span>
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </ScrollArea>
            </div>

            <FocusCalendar dailyStats={data.dailyStats} />
          </div>
          </div>
        </ScrollArea>
      )}
    </>
  )
}

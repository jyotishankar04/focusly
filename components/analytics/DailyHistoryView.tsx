"use client"

import Link from "next/link"
import * as React from "react"
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Coffee,
  Layers,
  XCircle,
} from "lucide-react"
import { AnalyticsActions } from "@/components/analytics/AnalyticsActions"
import { EmptyState } from "@/components/analytics/EmptyState"
import { PeriodSelector } from "@/components/analytics/PeriodSelector"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAnalytics } from "@/hooks/useAnalytics"
import { useTodayKey } from "@/hooks/useTodayKey"
import {
  filterStatsByPeriod,
  formatClockTime,
  formatDayHeading,
  formatFocusDuration,
} from "@/lib/analytics-utils"
import { cn } from "@/lib/utils"
import type { AnalyticsPeriod, HistoryFilter } from "@/types/analytics"

export function DailyHistoryView() {
  const { data } = useAnalytics()
  const [period, setPeriod] = React.useState<AnalyticsPeriod>("30d")
  const [filter, setFilter] = React.useState<HistoryFilter>("all")
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)

  const todayKey = useTodayKey()
  const filteredDays = React.useMemo(() => {
    if (!todayKey) return []
    return [...filterStatsByPeriod(data.dailyStats, period, todayKey)].sort(
      (a, b) => (a.date < b.date ? 1 : -1)
    )
  }, [data.dailyStats, period, todayKey])

  const activeDate =
    selectedDate && filteredDays.some((d) => d.date === selectedDate)
      ? selectedDate
      : (filteredDays[0]?.date ?? null)

  const activeDayStat =
    filteredDays.find((d) => d.date === activeDate) ?? null

  const daySessions = React.useMemo(() => {
    if (!activeDate) return []
    return data.sessions
      .filter((s) => s.date === activeDate)
      .filter((s) => {
        if (filter === "focus") return s.type === "focus"
        if (filter === "break") return s.type === "break"
        if (filter === "completed") return s.completed
        if (filter === "cancelled") return !s.completed
        return true
      })
  }, [activeDate, data.sessions, filter])

  return (
    <>
      <div className="flex shrink-0 flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <CalendarDays
            className="size-6"
            style={{ color: "var(--timer-accent)" }}
          />
          <div className="flex flex-col">
            <h1 className="text-2xl font-semibold tracking-tight">
              Daily History
            </h1>
            <p className="text-xs" style={{ color: "var(--timer-muted-fg)" }}>
              Your complete focus history and session details
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            nativeButton={false}
            render={<Link href="/analytics" />}
            variant="ghost"
            size="sm"
            className="rounded-full border px-3.5 backdrop-blur-md"
            style={{
              backgroundColor: "var(--timer-pill-bg)",
              borderColor: "var(--timer-border)",
              color: "var(--timer-fg)",
            }}
          >
            <ArrowLeft data-icon="inline-start" />
            Back to Analytics
          </Button>
          <AnalyticsActions showReset={false} />
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <PeriodSelector value={period} onChange={setPeriod} include90d />

        <Tabs
          value={filter}
          onValueChange={(v) => setFilter(v as HistoryFilter)}
        >
          <TabsList
            className="h-9 rounded-full border p-1 backdrop-blur-md"
            style={{
              backgroundColor: "var(--timer-pill-bg)",
              borderColor: "var(--timer-border)",
            }}
          >
            {(
              [
                ["all", "All"],
                ["focus", "Focus"],
                ["break", "Break"],
                ["completed", "Completed"],
                ["cancelled", "Cancelled"],
              ] as const
            ).map(([val, label]) => (
              <TabsTrigger
                key={val}
                value={val}
                className="rounded-full px-3 text-xs text-inherit opacity-75 data-active:bg-foreground/12 data-active:text-inherit data-active:opacity-100"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {data.sessionsStarted === 0 || !activeDayStat ? (
        <EmptyState />
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Panel: Selected Day Summary & Session Timeline */}
          <div
            className="flex min-h-0 flex-col gap-5 overflow-hidden rounded-2xl border p-5 backdrop-blur-xl lg:col-span-7"
            style={{
              backgroundColor: "var(--timer-glass-bg)",
              borderColor: "var(--timer-glass-border)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-base font-semibold">
                <CalendarDays
                  className="size-4"
                  style={{ color: "var(--timer-accent)" }}
                />
                <span>
                  {(() => {
                    const h = formatDayHeading(activeDayStat.date, todayKey)
                    return h.badge ? `${h.badge} · ${h.label}` : h.label
                  })()}
                </span>
              </div>
              <Badge variant="secondary" className="rounded-full">
                {activeDayStat.sessionsCompleted} completed
              </Badge>
            </div>

            {/* Day Summary Metrics */}
            <div
              className="grid grid-cols-3 gap-3 rounded-2xl border p-4 sm:grid-cols-6"
              style={{
                backgroundColor: "var(--timer-pill-bg)",
                borderColor: "var(--timer-border)",
              }}
            >
              <div className="flex flex-col gap-0.5">
                <span
                  className="flex items-center gap-1 text-[11px]"
                  style={{ color: "var(--timer-muted-fg)" }}
                >
                  <Clock className="size-3" /> Focus
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {formatFocusDuration(activeDayStat.focusSeconds)}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span
                  className="flex items-center gap-1 text-[11px]"
                  style={{ color: "var(--timer-muted-fg)" }}
                >
                  <Coffee className="size-3" /> Break
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {formatFocusDuration(activeDayStat.breakSeconds)}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span
                  className="flex items-center gap-1 text-[11px]"
                  style={{ color: "var(--timer-muted-fg)" }}
                >
                  <Layers className="size-3" /> Total
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {formatFocusDuration(activeDayStat.totalSeconds)}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span
                  className="text-[11px]"
                  style={{ color: "var(--timer-muted-fg)" }}
                >
                  Started
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {activeDayStat.sessionsStarted}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span
                  className="text-[11px]"
                  style={{ color: "var(--timer-muted-fg)" }}
                >
                  Completed
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {activeDayStat.sessionsCompleted}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span
                  className="text-[11px]"
                  style={{ color: "var(--timer-muted-fg)" }}
                >
                  Cancelled
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {activeDayStat.sessionsCancelled}
                </span>
              </div>
            </div>

            {/* Session Timeline */}
            <div className="flex min-h-0 flex-1 flex-col gap-2.5">
              <h2 className="shrink-0 text-xs font-semibold tracking-wider uppercase opacity-75">
                Session Timeline
              </h2>

              {daySessions.length === 0 ? (
                <p
                  className="py-6 text-center text-xs"
                  style={{ color: "var(--timer-muted-fg)" }}
                >
                  No sessions match the selected filter for this day.
                </p>
              ) : (
                <ScrollArea className="min-h-0 flex-1">
                  <div className="flex flex-col gap-2 pr-3">
                    {daySessions.map((session) => (
                      <div
                        key={session.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs"
                        style={{
                          backgroundColor: "var(--timer-pill-bg)",
                          borderColor: "var(--timer-border)",
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono tabular-nums opacity-85">
                            {formatClockTime(session.startedAt)} –{" "}
                            {formatClockTime(session.endedAt)}
                          </span>
                          <Badge
                            variant={
                              session.type === "focus" ? "default" : "secondary"
                            }
                            className="rounded-full capitalize"
                          >
                            {session.type}
                          </Badge>
                          <span
                            className="capitalize"
                            style={{ color: "var(--timer-muted-fg)" }}
                          >
                            {session.mode}
                          </span>
                          {session.task && (
                            <span className="max-w-48 truncate rounded-full bg-foreground/10 px-2 py-0.5 text-[11px] font-medium">
                              {session.task}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-semibold tabular-nums">
                            {formatFocusDuration(session.durationSeconds)}
                          </span>
                          {session.completed ? (
                            <span className="flex items-center gap-1 text-emerald-400">
                              <CheckCircle2 className="size-3.5" />
                              Completed
                            </span>
                          ) : (
                            <span
                              className="flex items-center gap-1"
                              style={{ color: "var(--timer-muted-fg)" }}
                            >
                              <XCircle className="size-3.5" />
                              Cancelled
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>
          </div>

          {/* Right Panel: Chronological Daily Summary List */}
          <div
            className="flex min-h-0 flex-col gap-3 overflow-hidden rounded-2xl border p-5 backdrop-blur-xl lg:col-span-5"
            style={{
              backgroundColor: "var(--timer-glass-bg)",
              borderColor: "var(--timer-glass-border)",
            }}
          >
            <h2 className="shrink-0 text-sm font-semibold">Daily Summary</h2>

            <ScrollArea className="min-h-0 flex-1">
              <div className="flex flex-col gap-2 pr-3">
                {filteredDays.map((day) => {
                  const heading = formatDayHeading(day.date, todayKey)
                  const isSelected = day.date === activeDayStat.date
                  return (
                    <button
                      key={day.date}
                      type="button"
                      onClick={() => setSelectedDate(day.date)}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition",
                        isSelected
                          ? "border-primary bg-foreground/12"
                          : "hover:bg-foreground/8"
                      )}
                      style={{
                        borderColor: isSelected
                          ? "var(--timer-accent)"
                          : "var(--timer-border)",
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

                      <div className="flex flex-col items-end text-xs tabular-nums">
                        <span className="font-semibold">
                          {formatFocusDuration(day.focusSeconds)}
                        </span>
                        <span style={{ color: "var(--timer-muted-fg)" }}>
                          Focus
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </ScrollArea>
          </div>
        </div>
      )}
    </>
  )
}

"use client"

import * as React from "react"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTodayKey } from "@/hooks/useTodayKey"
import { formatFocusDuration } from "@/lib/analytics-utils"
import type { DailyStat } from "@/types/analytics"

interface FocusCalendarProps {
  dailyStats: DailyStat[]
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

function getIntensityOpacity(focusSeconds: number): number {
  if (focusSeconds <= 0) return 0.08
  if (focusSeconds < 1800) return 0.28 // < 30m
  if (focusSeconds < 3600) return 0.45 // 30-60m
  if (focusSeconds < 7200) return 0.65 // 1-2h
  if (focusSeconds < 10800) return 0.85 // 2-3h
  return 1 // 3h+
}

export function FocusCalendar({ dailyStats }: FocusCalendarProps) {
  const todayKey = useTodayKey()
  const [monthOffset, setMonthOffset] = React.useState(0)

  const [baseY, baseM] = todayKey
    ? todayKey.split("-").map(Number)
    : [2026, 12]
  const displayMonth = new Date(baseY, (baseM ?? 1) - 1 + monthOffset, 1)
  const year = displayMonth.getFullYear()
  const month = displayMonth.getMonth()
  const monthLabel = displayMonth.toLocaleDateString([], {
    month: "long",
    year: "numeric",
  })

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const firstWeekday = (displayMonth.getDay() + 6) % 7
  const statMap = new Map(dailyStats.map((d) => [d.date, d]))

  const cells: Array<{ day: number | null; dateKey: string | null }> = []
  for (let i = 0; i < firstWeekday; i++) {
    cells.push({ day: null, dateKey: null })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
    cells.push({ day: d, dateKey: key })
  }

  return (
    <div
      className="flex flex-col justify-between gap-4 rounded-2xl border p-5 backdrop-blur-xl"
      style={{
        backgroundColor: "var(--timer-glass-bg)",
        borderColor: "var(--timer-glass-border)",
      }}
    >
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <CalendarDays
            className="size-4"
            style={{ color: "var(--timer-accent)" }}
          />
          <span>Focus Calendar</span>
        </div>
        <p className="text-xs" style={{ color: "var(--timer-muted-fg)" }}>
          Your focus activity by day
        </p>
      </div>

      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => setMonthOffset((m) => m - 1)}
          aria-label="Previous month"
        >
          <ChevronLeft />
        </Button>
        <span className="text-xs font-medium">{monthLabel}</span>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => setMonthOffset((m) => m + 1)}
          aria-label="Next month"
        >
          <ChevronRight />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAYS.map((w) => (
          <span
            key={w}
            className="pb-1 text-[10px] font-medium"
            style={{ color: "var(--timer-muted-fg)" }}
          >
            {w}
          </span>
        ))}

        {cells.map((cell, idx) => {
          if (!cell.day || !cell.dateKey) {
            return <div key={`empty-${idx}`} className="aspect-square" />
          }
          const stat = statMap.get(cell.dateKey)
          const focusSecs = stat?.focusSeconds ?? 0
          const opacity = getIntensityOpacity(focusSecs)
          const isToday = cell.dateKey === todayKey

          return (
            <div
              key={cell.dateKey}
              title={`${cell.dateKey}: ${formatFocusDuration(focusSecs)}`}
              className="relative flex aspect-square items-center justify-center rounded-lg text-xs font-medium tabular-nums"
              style={{
                border: isToday ? "1.5px solid var(--timer-accent-tip)" : undefined,
              }}
            >
              <div
                className="absolute inset-0 rounded-lg"
                style={{
                  backgroundColor: "var(--timer-accent)",
                  opacity,
                }}
                aria-hidden="true"
              />
              <span className="relative z-10">{cell.day}</span>
            </div>
          )
        })}
      </div>

      <div
        className="flex items-center justify-between gap-2 pt-1 text-[10px]"
        style={{ color: "var(--timer-muted-fg)" }}
      >
        <span>Less focus</span>
        <div className="flex items-center gap-1" aria-hidden="true">
          {[0.08, 0.28, 0.45, 0.65, 0.85, 1].map((op) => (
            <span
              key={op}
              className="size-3 rounded-xs"
              style={{ backgroundColor: "var(--timer-accent)", opacity: op }}
            />
          ))}
        </div>
        <span>More focus</span>
      </div>
    </div>
  )
}

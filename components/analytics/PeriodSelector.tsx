"use client"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { AnalyticsPeriod } from "@/types/analytics"

interface PeriodSelectorProps {
  value: AnalyticsPeriod
  onChange: (period: AnalyticsPeriod) => void
  include90d?: boolean
}

export function PeriodSelector({
  value,
  onChange,
  include90d = false,
}: PeriodSelectorProps) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => onChange(next as AnalyticsPeriod)}
    >
      <TabsList
        className="h-9 rounded-full border p-1 backdrop-blur-md"
        style={{
          backgroundColor: "var(--timer-pill-bg)",
          borderColor: "var(--timer-border)",
        }}
      >
        <TabsTrigger
          value="today"
          className="rounded-full px-3 text-xs text-inherit opacity-75 data-active:bg-foreground/12 data-active:text-inherit data-active:opacity-100"
        >
          Today
        </TabsTrigger>
        <TabsTrigger
          value="7d"
          className="rounded-full px-3 text-xs text-inherit opacity-75 data-active:bg-foreground/12 data-active:text-inherit data-active:opacity-100"
        >
          7 Days
        </TabsTrigger>
        <TabsTrigger
          value="30d"
          className="rounded-full px-3 text-xs text-inherit opacity-75 data-active:bg-foreground/12 data-active:text-inherit data-active:opacity-100"
        >
          30 Days
        </TabsTrigger>
        {include90d && (
          <TabsTrigger
            value="90d"
            className="rounded-full px-3 text-xs text-inherit opacity-75 data-active:bg-foreground/12 data-active:text-inherit data-active:opacity-100"
          >
            90 Days
          </TabsTrigger>
        )}
        <TabsTrigger
          value="all"
          className="rounded-full px-3 text-xs text-inherit opacity-75 data-active:bg-foreground/12 data-active:text-inherit data-active:opacity-100"
        >
          All Time
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

"use client"

import { BarChart3 } from "lucide-react"
import { EvilBarChart } from "@/components/evilcharts/charts/recharts-bar-chart"
import type { ChartConfig } from "@/components/evilcharts/ui/recharts-chart"
import { useTodayKey } from "@/hooks/useTodayKey"
import { formatFocusDuration, shiftDateKey } from "@/lib/analytics-utils"
import type { DailyStat } from "@/types/analytics"

interface FocusChartProps {
  dailyStats: DailyStat[]
}

const chartConfig = {
  minutes: {
    label: "Focus (min)",
    colors: {
      light: ["#7c3aed"],
      dark: ["#c4b5fd"],
    },
  },
} satisfies ChartConfig

export function FocusChart({ dailyStats }: FocusChartProps) {
  const todayKey = useTodayKey()
  const statMap = new Map(dailyStats.map((d) => [d.date, d]))

  const data = todayKey
    ? Array.from({ length: 7 }, (_, i) => {
        const dateKey = shiftDateKey(todayKey, i - 6)
        const [y, m, d] = dateKey.split("-").map(Number)
        const day = new Date(y, (m ?? 1) - 1, d ?? 1).toLocaleDateString([], {
          weekday: "short",
        })
        const stat = statMap.get(dateKey)
        return {
          day,
          minutes: Math.round((stat?.focusSeconds ?? 0) / 60),
        }
      })
    : []

  const total7dSeconds = data.reduce((acc, d) => acc + d.minutes * 60, 0)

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
          <BarChart3
            className="size-4"
            style={{ color: "var(--timer-accent)" }}
          />
          <span>Focus Time</span>
        </div>
        <p className="text-xs" style={{ color: "var(--timer-muted-fg)" }}>
          Last 7 days · {formatFocusDuration(total7dSeconds)} total
        </p>
      </div>

      <div className="h-44 w-full">
        {data.length > 0 && (
          <EvilBarChart
            data={data}
            config={chartConfig}
            barRadius={6}
            className="h-full w-full"
          >
            <EvilBarChart.Grid vertical={false} strokeDasharray="3 3" />
            <EvilBarChart.XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
            />
            <EvilBarChart.Tooltip />
            <EvilBarChart.Bar dataKey="minutes" variant="gradient" />
          </EvilBarChart>
        )}
      </div>
    </div>
  )
}

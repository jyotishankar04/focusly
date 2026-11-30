"use client"

import Link from "next/link"
import { Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAnalytics } from "@/hooks/useAnalytics"
import { createDemoAnalyticsData } from "@/lib/analytics-utils"

export function EmptyState() {
  const { importAnalyticsData } = useAnalytics()

  return (
    <div
      className="flex flex-col items-center justify-center gap-4 rounded-3xl border px-6 py-16 text-center backdrop-blur-xl"
      style={{
        backgroundColor: "var(--timer-glass-bg)",
        borderColor: "var(--timer-glass-border)",
      }}
    >
      <div
        className="flex size-12 items-center justify-center rounded-2xl border"
        style={{
          backgroundColor: "var(--timer-pill-bg)",
          borderColor: "var(--timer-border)",
        }}
      >
        <Sparkles className="size-5" style={{ color: "var(--timer-accent)" }} />
      </div>

      <div className="flex max-w-sm flex-col gap-1.5">
        <h2 className="text-lg font-semibold">Your focus journey starts here.</h2>
        <p className="text-sm" style={{ color: "var(--timer-muted-fg)" }}>
          Complete your first focus session and your progress will appear here.
        </p>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
        <Button
          nativeButton={false}
          render={<Link href="/" />}
          className="rounded-full px-6"
          style={{
            backgroundColor: "var(--timer-accent-tip)",
            color: "var(--timer-accent-fg)",
          }}
        >
          Start Focusing
        </Button>

        <Button
          type="button"
          variant="ghost"
          onClick={() => importAnalyticsData(createDemoAnalyticsData())}
          className="rounded-full border px-5"
          style={{
            backgroundColor: "var(--timer-pill-bg)",
            borderColor: "var(--timer-border)",
            color: "var(--timer-fg)",
          }}
        >
          Load Sample Data
        </Button>
      </div>
    </div>
  )
}

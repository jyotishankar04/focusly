"use client"

import type { LucideIcon } from "lucide-react"

interface StatCardProps {
  title: string
  value: string
  subtitle: string
  icon: LucideIcon
}

export function StatCard({ title, value, subtitle, icon: Icon }: StatCardProps) {
  return (
    <div
      className="flex flex-col justify-between gap-3 rounded-2xl border p-5 backdrop-blur-xl"
      style={{
        backgroundColor: "var(--timer-glass-bg)",
        borderColor: "var(--timer-glass-border)",
      }}
    >
      <div className="flex items-center gap-2 text-xs font-medium opacity-80">
        <Icon className="size-4" style={{ color: "var(--timer-accent)" }} />
        <span>{title}</span>
      </div>

      <div className="text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </div>

      <p className="text-xs" style={{ color: "var(--timer-muted-fg)" }}>
        {subtitle}
      </p>
    </div>
  )
}

"use client"

import type { TimerPatternProps } from "@/types/timer"

export function MinimalTimer({ children }: TimerPatternProps) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-6 text-center">
      {children}
    </div>
  )
}

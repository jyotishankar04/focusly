"use client"

import type { TimerPatternProps } from "@/types/timer"

export function BoxTimer({
  progress,
  isFullscreen = false,
  children,
}: TimerPatternProps) {
  const clamped = Math.min(1, Math.max(0, progress))

  return (
    <div
      className={
        isFullscreen
          ? "relative flex min-w-[min(90vw,560px)] flex-col items-center justify-center overflow-hidden rounded-3xl border px-10 py-12 transition-all duration-500 ease-out motion-reduce:transition-none sm:min-w-[clamp(420px,54vw,760px)] sm:px-20 sm:py-16"
          : "relative flex min-w-[min(86vw,380px)] flex-col items-center justify-center overflow-hidden rounded-3xl border px-8 py-9 transition-all duration-500 ease-out motion-reduce:transition-none sm:px-14 sm:py-11"
      }
      style={{
        borderColor: "var(--timer-border)",
        backgroundColor: "var(--timer-surface)",
      }}
    >
      <div className="relative z-10 flex w-full flex-col items-center justify-center text-center">
        {children}
      </div>

      {/* Subtle bottom progress bar */}
      <div
        className="absolute inset-x-0 bottom-0 h-1"
        style={{ backgroundColor: "var(--timer-track)" }}
        aria-hidden="true"
      >
        <div
          className="h-full transition-[width] duration-300 ease-out motion-reduce:transition-none"
          style={{
            width: `${clamped * 100}%`,
            backgroundColor: "var(--timer-accent)",
          }}
        />
      </div>
    </div>
  )
}

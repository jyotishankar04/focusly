"use client"

import type { TimerPatternProps } from "@/types/timer"

export function GlassTimer({
  progress,
  isFullscreen = false,
  children,
}: TimerPatternProps) {
  const clamped = Math.min(1, Math.max(0, progress))

  return (
    <div
      className={
        isFullscreen
          ? "relative flex min-w-[min(90vw,560px)] flex-col items-center justify-center overflow-hidden rounded-[2.5rem] border px-10 py-12 shadow-2xl backdrop-blur-xl transition-all duration-500 ease-out motion-reduce:transition-none sm:min-w-[clamp(420px,54vw,760px)] sm:px-20 sm:py-16"
          : "relative flex min-w-[min(86vw,390px)] flex-col items-center justify-center overflow-hidden rounded-[2rem] border px-8 py-9 shadow-2xl backdrop-blur-xl transition-all duration-500 ease-out motion-reduce:transition-none sm:px-14 sm:py-11"
      }
      style={{
        borderColor: "var(--timer-glass-border)",
        backgroundColor: "var(--timer-glass-bg)",
      }}
    >
      <div className="relative z-10 flex w-full flex-col items-center justify-center text-center">
        {children}
      </div>

      <div
        className="mt-6 h-1 w-full max-w-[220px] overflow-hidden rounded-full"
        style={{ backgroundColor: "var(--timer-track)" }}
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none"
          style={{
            width: `${clamped * 100}%`,
            backgroundColor: "var(--timer-accent)",
          }}
        />
      </div>
    </div>
  )
}

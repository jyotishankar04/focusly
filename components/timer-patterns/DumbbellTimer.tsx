"use client"

import type { TimerPatternProps } from "@/types/timer"

export function DumbbellTimer({
  progress,
  isFullscreen = false,
  children,
}: TimerPatternProps) {
  const clamped = Math.min(1, Math.max(0, progress))

  return (
    <div
      className={
        isFullscreen
          ? "relative flex min-w-[min(90vw,600px)] items-center justify-center px-10 py-12 transition-all duration-500 ease-out motion-reduce:transition-none sm:min-w-[clamp(440px,58vw,820px)] sm:px-20 sm:py-14"
          : "relative flex min-w-[min(88vw,420px)] items-center justify-center px-8 py-8 transition-all duration-500 ease-out motion-reduce:transition-none sm:px-14 sm:py-10"
      }
    >
      {/* Left bracket / dumbbell cap */}
      <div
        className="pointer-events-none absolute inset-y-4 left-0 w-5 rounded-l-2xl border-y-2 border-l-2"
        style={{ borderColor: "var(--timer-border)" }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex w-full flex-col items-center justify-center text-center">
        {children}

        {/* Horizontal dumbbell progress bar */}
        <div className="mt-6 flex w-full max-w-[260px] items-center gap-2" aria-hidden="true">
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: "var(--timer-accent)" }}
          />
          <div
            className="h-1 flex-1 overflow-hidden rounded-full"
            style={{ backgroundColor: "var(--timer-track)" }}
          >
            <div
              className="h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none"
              style={{
                width: `${clamped * 100}%`,
                backgroundColor: "var(--timer-accent)",
              }}
            />
          </div>
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{
              backgroundColor:
                clamped >= 0.99 ? "var(--timer-accent)" : "var(--timer-track)",
            }}
          />
        </div>
      </div>

      {/* Right bracket / dumbbell cap */}
      <div
        className="pointer-events-none absolute inset-y-4 right-0 w-5 rounded-r-2xl border-y-2 border-r-2"
        style={{ borderColor: "var(--timer-border)" }}
        aria-hidden="true"
      />
    </div>
  )
}

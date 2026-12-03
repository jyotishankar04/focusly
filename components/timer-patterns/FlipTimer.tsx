"use client"

import { AnimatedNumber } from "@/components/ui/animated-number"
import { useViewportSize } from "@/hooks/useViewportSize"
import type { TimerPatternProps } from "@/types/timer"

interface FlipCardProps {
  value: string
  label: string
  isFullscreen?: boolean
  cardWidthPx?: number
  cardHeightPx?: number
  fontPx?: number
}

function FlipCard({
  value,
  label,
  isFullscreen = false,
  cardWidthPx,
  cardHeightPx,
  fontPx,
}: FlipCardProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={
          isFullscreen
            ? "relative flex items-center justify-center overflow-hidden rounded-3xl border shadow-lg backdrop-blur-md transition-all duration-500 ease-out motion-reduce:transition-none"
            : "relative flex h-24 w-20 items-center justify-center overflow-hidden rounded-2xl border shadow-lg backdrop-blur-md transition-all duration-500 ease-out motion-reduce:transition-none sm:h-32 sm:w-28"
        }
        style={{
          borderColor: "var(--timer-border)",
          backgroundColor: "var(--timer-surface)",
          ...(isFullscreen && cardWidthPx && cardHeightPx
            ? { width: `${cardWidthPx}px`, height: `${cardHeightPx}px` }
            : {}),
        }}
      >
        <span
          className="font-semibold tracking-tight tabular-nums"
          style={{
            fontFamily: "var(--timer-font-family)",
            fontSize:
              isFullscreen && fontPx
                ? `calc(${fontPx}px * var(--timer-fullscreen-font-scale, 1))`
                : "calc(clamp(2.75rem, 6vw, 3.75rem) * var(--timer-font-scale, 1))",
          }}
        >
          <AnimatedNumber value={value} className="leading-none" />
        </span>
        {/* Split-flap center seam */}
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-black/25"
          aria-hidden="true"
        />
      </div>
      <span className="text-[11px] font-medium tracking-widest uppercase opacity-60">
        {label}
      </span>
    </div>
  )
}

export function FlipTimer({
  hours,
  minutes,
  seconds,
  showHours,
  phaseLabel,
  sessionLabel,
  isFullscreen = false,
  children,
}: TimerPatternProps) {
  const viewport = useViewportSize()
  const cardCount = showHours ? 3 : 2
  const cardWidthPx = isFullscreen
    ? Math.round(
        Math.min(
          (viewport.width * 0.8) / (cardCount + 0.4),
          viewport.height * 0.38
        )
      )
    : undefined
  const cardHeightPx = cardWidthPx ? Math.round(cardWidthPx * 1.05) : undefined
  const fontPx = cardWidthPx ? Math.round(cardWidthPx * 0.56) : undefined
  return (
    <div className="flex flex-col items-center justify-center gap-5 text-center">
      <div className="flex items-center gap-2 text-sm font-medium tracking-wide opacity-90">
        <span>{phaseLabel}</span>
        {sessionLabel && (
          <>
            <span className="opacity-40">•</span>
            <span className="opacity-75">{sessionLabel}</span>
          </>
        )}
      </div>

      <div
        className="flex items-center gap-2.5 sm:gap-4"
        aria-label={`${showHours ? `${hours}:` : ""}${minutes}:${seconds}`}
      >
        {showHours && (
          <>
            <FlipCard
              value={hours}
              label="hrs"
              isFullscreen={isFullscreen}
              cardWidthPx={cardWidthPx}
              cardHeightPx={cardHeightPx}
              fontPx={fontPx}
            />
            <span className="pb-6 text-3xl font-light opacity-50 sm:text-4xl">
              :
            </span>
          </>
        )}
        <FlipCard
          value={minutes}
          label="min"
          isFullscreen={isFullscreen}
          cardWidthPx={cardWidthPx}
          cardHeightPx={cardHeightPx}
          fontPx={fontPx}
        />
        <span className="pb-6 text-3xl font-light opacity-50 sm:text-4xl">
          :
        </span>
        <FlipCard
          value={seconds}
          label="sec"
          isFullscreen={isFullscreen}
          cardWidthPx={cardWidthPx}
          cardHeightPx={cardHeightPx}
          fontPx={fontPx}
        />
      </div>

      {children}
    </div>
  )
}

"use client"

import { useViewportSize } from "@/hooks/useViewportSize"
import type { TimerPatternProps } from "@/types/timer"

const VIEWBOX_SIZE = 340
const CENTER = VIEWBOX_SIZE / 2
const RADIUS = 152
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function RingTimer({
  progress,
  status,
  isFullscreen = false,
  children,
}: TimerPatternProps) {
  const viewport = useViewportSize()
  const clamped = Math.min(1, Math.max(0, progress))
  const dashOffset = CIRCUMFERENCE * (1 - clamped)
  const angle = clamped * 2 * Math.PI - Math.PI / 2
  const tipX = CENTER + RADIUS * Math.cos(angle)
  const tipY = CENTER + RADIUS * Math.sin(angle)
  const showTip = clamped > 0.002 && clamped < 0.998

  const fullscreenRingPx = Math.round(
    Math.min(viewport.width * 0.88, viewport.height * 0.84)
  )

  return (
    <div
      className="relative flex items-center justify-center transition-all duration-500 ease-out motion-reduce:transition-none"
      style={
        isFullscreen
          ? { width: `${fullscreenRingPx}px`, height: `${fullscreenRingPx}px` }
          : { width: "min(84vw, 380px)", height: "min(84vw, 380px)" }
      }
    >
      <svg
        viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
        className="pointer-events-none absolute inset-0 size-full"
        aria-hidden="true"
      >
        <defs>
          <filter id="ring-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background track */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="var(--timer-track)"
          strokeWidth="5"
        />

        {/* Progress arc */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="var(--timer-accent)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
          filter="url(#ring-glow)"
          className="transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none"
        />

        {/* Glowing tip indicator */}
        {(showTip || status === "running") && clamped > 0 && (
          <circle
            cx={tipX}
            cy={tipY}
            r="5.5"
            fill="var(--timer-accent-tip)"
            filter="url(#ring-glow)"
          />
        )}
      </svg>

      <div className="relative z-10 flex w-full flex-col items-center justify-center px-6 text-center">
        {children}
      </div>
    </div>
  )
}

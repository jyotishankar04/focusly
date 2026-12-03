"use client"

import { Coffee, Clock, Flame, Timer as TimerIcon } from "lucide-react"
import { AnimatedNumber } from "@/components/ui/animated-number"
import {
  BoxTimer,
  DumbbellTimer,
  FlipTimer,
  GlassTimer,
  MinimalTimer,
  RingTimer,
} from "@/components/timer-patterns"
import { TimerControls } from "@/components/timer/TimerControls"
import { useViewportSize } from "@/hooks/useViewportSize"
import type {
  PomodoroPhase,
  TimerMode,
  TimerPatternId,
  TimerPatternProps,
  TimerStatus,
} from "@/types/timer"

interface TimerDisplayProps {
  pattern: TimerPatternId
  mode: TimerMode
  status: TimerStatus
  formattedTime: string
  hours: string
  minutes: string
  seconds: string
  showHours: boolean
  progress: number
  phaseLabel: string
  pomodoroPhase?: PomodoroPhase
  sessionLabel?: string
  isFullscreen?: boolean
  controlsVisible: boolean
  canStart?: boolean
  footerSlot?: React.ReactNode
  onToggle: () => void
  onReset: () => void
  onSkip?: () => void
}

const PATTERN_COMPONENTS: Record<
  TimerPatternId,
  React.ComponentType<TimerPatternProps>
> = {
  ring: RingTimer,
  box: BoxTimer,
  glass: GlassTimer,
  minimal: MinimalTimer,
  flip: FlipTimer,
  dumbbell: DumbbellTimer,
}

function PhaseIcon({
  mode,
  pomodoroPhase,
}: {
  mode: TimerMode
  pomodoroPhase?: PomodoroPhase
}) {
  if (mode === "pomodoro") {
    return pomodoroPhase === "short-break" || pomodoroPhase === "long-break" ? (
      <Coffee className="size-4 opacity-85" />
    ) : (
      <Flame className="size-4 opacity-85" />
    )
  }
  if (mode === "countdown") {
    return <Clock className="size-4 opacity-85" />
  }
  return <TimerIcon className="size-4 opacity-85" />
}

export function TimerDisplay({
  pattern,
  mode,
  status,
  formattedTime,
  hours,
  minutes,
  seconds,
  showHours,
  progress,
  phaseLabel,
  pomodoroPhase,
  sessionLabel,
  isFullscreen = false,
  controlsVisible,
  canStart = true,
  footerSlot,
  onToggle,
  onReset,
  onSkip,
}: TimerDisplayProps) {
  const PatternComponent = PATTERN_COMPONENTS[pattern] ?? RingTimer
  const isFlip = pattern === "flip"
  const viewport = useViewportSize()

  // Calculate fullscreen font size so timer text fills ~80% of available space
  const charFactor = showHours ? 4.65 : 2.95
  let fullscreenFontPx: number | null = null
  if (isFullscreen) {
    if (pattern === "minimal") {
      const targetWidth = viewport.width * 0.8
      const maxHeight = viewport.height * 0.48
      fullscreenFontPx = Math.round(Math.min(targetWidth / charFactor, maxHeight))
    } else if (pattern === "ring") {
      const ringDiameter = Math.min(viewport.width * 0.88, viewport.height * 0.84)
      const targetWidth = ringDiameter * 0.8
      const maxHeight = ringDiameter * 0.34
      fullscreenFontPx = Math.round(Math.min(targetWidth / charFactor, maxHeight))
    } else {
      const containerWidth = Math.min(viewport.width * 0.9, 1120)
      const targetWidth = containerWidth * 0.8
      const maxHeight = viewport.height * 0.42
      fullscreenFontPx = Math.round(Math.min(targetWidth / charFactor, maxHeight))
    }
  }

  const ariaDescription = [
    `Mode: ${mode}`,
    `Phase: ${phaseLabel}`,
    `Status: ${status}`,
    `Time: ${formattedTime}`,
    sessionLabel ? sessionLabel : null,
  ]
    .filter(Boolean)
    .join(", ")

  return (
    <section aria-label={ariaDescription} className="contents">
      <PatternComponent
        formattedTime={formattedTime}
        hours={hours}
        minutes={minutes}
        seconds={seconds}
        showHours={showHours}
        progress={progress}
        mode={mode}
        status={status}
        phaseLabel={phaseLabel}
        sessionLabel={sessionLabel}
        isFullscreen={isFullscreen}
      >
      {!isFlip && (
        <>
          <div
            className={
              isFullscreen
                ? "mb-3 flex items-center justify-center gap-2 text-base font-medium tracking-wide opacity-90 sm:text-xl"
                : "mb-2 flex items-center justify-center gap-2 text-sm font-medium tracking-wide opacity-90 sm:text-base"
            }
          >
            <PhaseIcon mode={mode} pomodoroPhase={pomodoroPhase} />
            <span>{phaseLabel}</span>
          </div>

          <time
            dateTime={formattedTime}
            className="leading-none font-semibold tracking-tight tabular-nums select-none transition-[font-size] duration-500 ease-out motion-reduce:transition-none"
            style={{
              fontFamily: "var(--timer-font-family)",
              fontSize:
                isFullscreen && fullscreenFontPx !== null
                  ? `calc(${fullscreenFontPx}px * var(--timer-fullscreen-font-scale, 1))`
                  : "calc(clamp(3.25rem, 9vw, 5.25rem) * var(--timer-font-scale, 1))",
            }}
          >
            <AnimatedNumber value={formattedTime} />
          </time>

          {sessionLabel && (
            <p
              className={
                isFullscreen
                  ? "mt-3 text-sm font-medium sm:text-base"
                  : "mt-2.5 text-sm font-medium"
              }
              style={{ color: "var(--timer-muted-fg)" }}
            >
              {sessionLabel}
            </p>
          )}
        </>
      )}

      <div className={isFlip ? "mt-1" : isFullscreen ? "mt-7" : "mt-6"}>
        <TimerControls
          status={status}
          onToggle={onToggle}
          onReset={onReset}
          onSkip={onSkip}
          visible={controlsVisible}
          disabled={!canStart}
          isFullscreen={isFullscreen}
        />
      </div>

      {footerSlot}
    </PatternComponent>
    </section>
  )
}

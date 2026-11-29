"use client"

import { TimerDisplay } from "@/components/timer/TimerDisplay"
import { msToTimeParts } from "@/lib/timer-engine"
import type { TimerPatternId, TimerStatus } from "@/types/timer"

interface StopwatchProps {
  pattern: TimerPatternId
  status: TimerStatus
  displayMs: number
  isFullscreen: boolean
  controlsVisible: boolean
  onToggle: () => void
  onReset: () => void
}

export function Stopwatch({
  pattern,
  status,
  displayMs,
  isFullscreen,
  controlsVisible,
  onToggle,
  onReset,
}: StopwatchProps) {
  const parts = msToTimeParts(displayMs, "stopwatch")
  // Subtle 60-second sweep progress for visual patterns
  const progress = ((displayMs / 1000) % 60) / 60
  const phaseLabel = status === "paused" ? "Paused" : "Stopwatch"

  return (
    <div className="flex flex-col items-center justify-center">
      <TimerDisplay
        pattern={pattern}
        mode="stopwatch"
        status={status}
        formattedTime={parts.formatted}
        hours={parts.hours}
        minutes={parts.minutes}
        seconds={parts.seconds}
        showHours={parts.showHours}
        progress={progress}
        phaseLabel={phaseLabel}
        isFullscreen={isFullscreen}
        controlsVisible={controlsVisible}
        onToggle={onToggle}
        onReset={onReset}
      />
    </div>
  )
}

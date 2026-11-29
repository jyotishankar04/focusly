"use client"

import { Clock } from "lucide-react"
import { TimerDisplay } from "@/components/timer/TimerDisplay"
import { msToTimeParts, normalizePomodoroSettings } from "@/lib/timer-engine"
import { cn } from "@/lib/utils"
import type {
  PomodoroPhase,
  PomodoroSettings,
  TimerPatternId,
  TimerStatus,
} from "@/types/timer"

interface PomodoroTimerProps {
  pattern: TimerPatternId
  settings: PomodoroSettings
  status: TimerStatus
  displayMs: number
  phase: PomodoroPhase
  currentSession: number
  totalSessions: number
  progress: number
  isFullscreen: boolean
  controlsVisible: boolean
  onToggle: () => void
  onReset: () => void
  onSkip: () => void
}

export function PomodoroTimer({
  pattern,
  settings: rawSettings,
  status,
  displayMs,
  phase,
  currentSession,
  totalSessions,
  progress,
  isFullscreen,
  controlsVisible,
  onToggle,
  onReset,
  onSkip,
}: PomodoroTimerProps) {
  const settings = normalizePomodoroSettings(rawSettings)
  const parts = msToTimeParts(displayMs, "pomodoro")
  const phaseLabel =
    phase === "focus"
      ? "Focus"
      : phase === "long-break"
        ? "Long Break"
        : "Short Break"
  const sessionLabel = `Session ${currentSession} / ${totalSessions}`

  const summaryPill = (
    <div
      className={cn(
        "flex items-center gap-2.5 rounded-full border px-5 py-2 text-xs font-medium backdrop-blur-md transition-opacity duration-300 motion-reduce:transition-none sm:text-sm",
        isFullscreen && "mt-5",
        isFullscreen && !controlsVisible && "pointer-events-none opacity-0"
      )}
      style={{
        backgroundColor: "var(--timer-pill-bg)",
        borderColor: "var(--timer-border)",
        color: "var(--timer-muted-fg)",
      }}
    >
      <Clock className="size-3.5 opacity-80" />
      <span>
        {settings.focusMinutes}m focus &nbsp;·&nbsp;{" "}
        {settings.shortBreakMinutes}m break &nbsp;·&nbsp;{" "}
        {settings.longBreakMinutes}m long
      </span>
    </div>
  )

  return (
    <div className="flex flex-col items-center justify-center gap-6">
      <TimerDisplay
        pattern={pattern}
        mode="pomodoro"
        status={status}
        formattedTime={parts.formatted}
        hours={parts.hours}
        minutes={parts.minutes}
        seconds={parts.seconds}
        showHours={parts.showHours}
        progress={progress}
        phaseLabel={phaseLabel}
        pomodoroPhase={phase}
        sessionLabel={sessionLabel}
        isFullscreen={isFullscreen}
        controlsVisible={controlsVisible}
        footerSlot={isFullscreen ? summaryPill : undefined}
        onToggle={onToggle}
        onReset={onReset}
        onSkip={onSkip}
      />

      {!isFullscreen && summaryPill}
    </div>
  )
}

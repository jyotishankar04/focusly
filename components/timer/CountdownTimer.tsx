"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { TimerDisplay } from "@/components/timer/TimerDisplay"
import { durationToMs, msToTimeParts } from "@/lib/timer-engine"
import { cn } from "@/lib/utils"
import type {
  CountdownDuration,
  TimerPatternId,
  TimerStatus,
} from "@/types/timer"

interface CountdownTimerProps {
  pattern: TimerPatternId
  duration: CountdownDuration
  status: TimerStatus
  displayMs: number
  isFullscreen: boolean
  controlsVisible: boolean
  onDurationChange: (next: CountdownDuration) => void
  onToggle: () => void
  onReset: () => void
}

function clampUnit(raw: string, max: number): number {
  const parsed = Number.parseInt(raw, 10)
  if (Number.isNaN(parsed)) return 0
  return Math.min(max, Math.max(0, parsed))
}

export function CountdownTimer({
  pattern,
  duration,
  status,
  displayMs,
  isFullscreen,
  controlsVisible,
  onDurationChange,
  onToggle,
  onReset,
}: CountdownTimerProps) {
  const totalMs = durationToMs(duration)
  const parts = msToTimeParts(displayMs, "countdown")
  const progress =
    totalMs > 0 ? Math.min(1, Math.max(0, 1 - displayMs / totalMs)) : 0

  const phaseLabel =
    status === "completed"
      ? "Completed"
      : status === "paused"
        ? "Paused"
        : "Countdown"

  return (
    <div className="flex flex-col items-center justify-center gap-6">
      <TimerDisplay
        pattern={pattern}
        mode="countdown"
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
        canStart={totalMs > 0}
        onToggle={onToggle}
        onReset={onReset}
      />

      {status === "idle" && (
        <div
          className={cn(
            "flex items-center gap-3 rounded-2xl border px-4 py-3 backdrop-blur-md transition-opacity duration-300 motion-reduce:transition-none",
            isFullscreen && !controlsVisible && "pointer-events-none opacity-0"
          )}
          style={{
            backgroundColor: "var(--timer-pill-bg)",
            borderColor: "var(--timer-border)",
          }}
        >
          <div className="flex items-center gap-1.5">
            <Label
              htmlFor="countdown-hours"
              className="text-xs opacity-70"
            >
              H
            </Label>
            <Input
              id="countdown-hours"
              type="number"
              min={0}
              max={99}
              value={duration.hours}
              onChange={(e) =>
                onDurationChange({
                  ...duration,
                  hours: clampUnit(e.target.value, 99),
                })
              }
              className="h-8 w-14 border-white/15 bg-transparent text-center font-mono tabular-nums"
              aria-label="Countdown hours"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Label
              htmlFor="countdown-minutes"
              className="text-xs opacity-70"
            >
              M
            </Label>
            <Input
              id="countdown-minutes"
              type="number"
              min={0}
              max={59}
              value={duration.minutes}
              onChange={(e) =>
                onDurationChange({
                  ...duration,
                  minutes: clampUnit(e.target.value, 59),
                })
              }
              className="h-8 w-14 border-white/15 bg-transparent text-center font-mono tabular-nums"
              aria-label="Countdown minutes"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Label
              htmlFor="countdown-seconds"
              className="text-xs opacity-70"
            >
              S
            </Label>
            <Input
              id="countdown-seconds"
              type="number"
              min={0}
              max={59}
              value={duration.seconds}
              onChange={(e) =>
                onDurationChange({
                  ...duration,
                  seconds: clampUnit(e.target.value, 59),
                })
              }
              className="h-8 w-14 border-white/15 bg-transparent text-center font-mono tabular-nums"
              aria-label="Countdown seconds"
            />
          </div>
        </div>
      )}
    </div>
  )
}

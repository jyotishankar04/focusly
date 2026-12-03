"use client"

import { Clock, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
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
  onUpdateSettings: (next: PomodoroSettings) => void
  onToggle: () => void
  onReset: () => void
  onSkip: () => void
}

function clampInt(raw: string, min: number, max: number, fallback: number) {
  const n = Number.parseInt(raw, 10)
  if (Number.isNaN(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

const PRESETS = [
  { label: "25 / 5", focus: 25, shortBreak: 5, longBreak: 15 },
  { label: "50 / 10", focus: 50, shortBreak: 10, longBreak: 20 },
  { label: "90 / 20", focus: 90, shortBreak: 20, longBreak: 30 },
]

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
  onUpdateSettings,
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
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Customize Pomodoro durations"
            className={cn(
              "h-auto gap-2.5 rounded-full border px-5 py-2 text-xs font-medium backdrop-blur-md transition-all hover:opacity-100 sm:text-sm",
              isFullscreen && "mt-5",
              isFullscreen && !controlsVisible && "pointer-events-none opacity-0"
            )}
            style={{
              backgroundColor: "var(--timer-pill-bg)",
              borderColor: "var(--timer-border)",
              color: "var(--timer-muted-fg)",
            }}
          />
        }
      >
        <Clock className="size-3.5 opacity-80" />
        <span>
          {settings.focusMinutes}m focus &nbsp;·&nbsp;{" "}
          {settings.shortBreakMinutes}m break &nbsp;·&nbsp;{" "}
          {settings.longBreakMinutes}m long
        </span>
        <SlidersHorizontal className="size-3 opacity-60" />
      </PopoverTrigger>

      <PopoverContent align="center" side="top" className="w-80">
        <PopoverHeader className="flex flex-row items-center justify-between gap-2">
          <PopoverTitle>Pomodoro Durations</PopoverTitle>
          <div className="flex items-center gap-1">
            {PRESETS.map((preset) => (
              <Button
                key={preset.label}
                type="button"
                size="xs"
                variant={
                  settings.focusMinutes === preset.focus &&
                  settings.shortBreakMinutes === preset.shortBreak
                    ? "default"
                    : "secondary"
                }
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    focusMinutes: preset.focus,
                    shortBreakMinutes: preset.shortBreak,
                    longBreakMinutes: preset.longBreak,
                  })
                }
                className="rounded-full px-2 text-[11px]"
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </PopoverHeader>

        <Separator />

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="inline-pomo-focus" className="text-xs text-muted-foreground">
              Focus (min)
            </Label>
            <Input
              id="inline-pomo-focus"
              type="number"
              min={1}
              max={180}
              value={settings.focusMinutes}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  focusMinutes: clampInt(e.target.value, 1, 180, 25),
                })
              }
              className="text-center font-mono tabular-nums"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="inline-pomo-short"
              className="text-xs text-muted-foreground"
            >
              Short break (min)
            </Label>
            <Input
              id="inline-pomo-short"
              type="number"
              min={1}
              max={60}
              value={settings.shortBreakMinutes}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  shortBreakMinutes: clampInt(e.target.value, 1, 60, 5),
                })
              }
              className="text-center font-mono tabular-nums"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="inline-pomo-long"
              className="text-xs text-muted-foreground"
            >
              Long break (min)
            </Label>
            <Input
              id="inline-pomo-long"
              type="number"
              min={1}
              max={120}
              value={settings.longBreakMinutes}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  longBreakMinutes: clampInt(e.target.value, 1, 120, 15),
                })
              }
              className="text-center font-mono tabular-nums"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="inline-pomo-sessions"
              className="text-xs text-muted-foreground"
            >
              Sessions / cycle
            </Label>
            <Input
              id="inline-pomo-sessions"
              type="number"
              min={1}
              max={12}
              value={settings.sessionsBeforeLongBreak}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  sessionsBeforeLongBreak: clampInt(e.target.value, 1, 12, 4),
                })
              }
              className="text-center font-mono tabular-nums"
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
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

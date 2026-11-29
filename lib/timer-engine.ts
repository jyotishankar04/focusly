import type {
  CountdownDuration,
  PomodoroPhase,
  PomodoroSettings,
  TimerMode,
} from "@/types/timer"

export interface TimeParts {
  hours: string
  minutes: string
  seconds: string
  showHours: boolean
  formatted: string
  totalSeconds: number
}

/** Compute remaining milliseconds from an absolute end timestamp. */
export function computeRemainingMs(
  endTime: number,
  now: number = Date.now()
): number {
  return Math.max(0, endTime - now)
}

/** Compute elapsed milliseconds for a stopwatch from accumulated time and active start timestamp. */
export function computeElapsedMs(
  accumulatedMs: number,
  startTime: number | null,
  now: number = Date.now()
): number {
  if (startTime === null) return Math.max(0, accumulatedMs)
  return Math.max(0, accumulatedMs + (now - startTime))
}

/** Convert a CountdownDuration object into total milliseconds. */
export function durationToMs(duration: CountdownDuration): number {
  const h = Math.max(0, Math.floor(duration.hours))
  const m = Math.max(0, Math.floor(duration.minutes))
  const s = Math.max(0, Math.floor(duration.seconds))
  return (h * 3600 + m * 60 + s) * 1000
}

/** Format milliseconds into padded hours, minutes, seconds, and display string. */
export function msToTimeParts(ms: number, mode: TimerMode): TimeParts {
  const clampedMs = Math.max(0, ms)
  const totalSeconds =
    mode === "stopwatch"
      ? Math.floor(clampedMs / 1000)
      : Math.ceil(clampedMs / 1000)

  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60

  const hours = String(h).padStart(2, "0")
  const minutes = String(m).padStart(2, "0")
  const seconds = String(s).padStart(2, "0")

  const showHours = mode === "stopwatch" || mode === "countdown" || h > 0
  const formatted = showHours
    ? `${hours}:${minutes}:${seconds}`
    : `${minutes}:${seconds}`

  return {
    hours,
    minutes,
    seconds,
    showHours,
    formatted,
    totalSeconds,
  }
}

export interface PomodoroTransitionResult {
  phase: PomodoroPhase
  currentSession: number
  completedSessionsDelta: number
  cycleDelta: number
  durationMs: number
  shouldAutoStart: boolean
  cycleCompleted: boolean
}

/** Normalize stored Pomodoro settings (backward-compatible with older breakMinutes/totalSessions). */
export function normalizePomodoroSettings(
  raw: Partial<PomodoroSettings> & {
    breakMinutes?: number
    totalSessions?: number
  }
): PomodoroSettings {
  return {
    focusMinutes: Math.max(1, raw.focusMinutes ?? 25),
    shortBreakMinutes: Math.max(
      1,
      raw.shortBreakMinutes ?? raw.breakMinutes ?? 5
    ),
    longBreakMinutes: Math.max(1, raw.longBreakMinutes ?? 15),
    sessionsBeforeLongBreak: Math.max(
      1,
      raw.sessionsBeforeLongBreak ?? raw.totalSessions ?? 4
    ),
    autoStartBreak: Boolean(raw.autoStartBreak ?? false),
    autoStartFocus: Boolean(raw.autoStartFocus ?? false),
  }
}

/** Compute the next Pomodoro phase and session when the current phase finishes or is skipped. */
export function getNextPomodoroPhase(
  currentPhase: PomodoroPhase,
  currentSession: number,
  settings: PomodoroSettings
): PomodoroTransitionResult {
  const sessionsTarget = Math.max(1, settings.sessionsBeforeLongBreak)

  if (currentPhase === "focus") {
    const isLongBreak = currentSession >= sessionsTarget
    const nextPhase: PomodoroPhase = isLongBreak ? "long-break" : "short-break"
    const breakMins = isLongBreak
      ? settings.longBreakMinutes
      : settings.shortBreakMinutes

    return {
      phase: nextPhase,
      currentSession,
      completedSessionsDelta: 1,
      cycleDelta: 0,
      durationMs: Math.max(1, breakMins) * 60 * 1000,
      shouldAutoStart: settings.autoStartBreak,
      cycleCompleted: false,
    }
  }

  if (currentPhase === "long-break") {
    return {
      phase: "focus",
      currentSession: 1,
      completedSessionsDelta: 0,
      cycleDelta: 1,
      durationMs: Math.max(1, settings.focusMinutes) * 60 * 1000,
      shouldAutoStart: settings.autoStartFocus,
      cycleCompleted: true,
    }
  }

  // short-break -> next focus session
  return {
    phase: "focus",
    currentSession: Math.min(sessionsTarget, currentSession + 1),
    completedSessionsDelta: 0,
    cycleDelta: 0,
    durationMs: Math.max(1, settings.focusMinutes) * 60 * 1000,
    shouldAutoStart: settings.autoStartFocus,
    cycleCompleted: false,
  }
}

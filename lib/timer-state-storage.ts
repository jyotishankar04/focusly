import type { SessionType } from "@/types/analytics"
import type { PomodoroPhase, TimerMode, TimerStatus } from "@/types/timer"

export const TIMER_RUNTIME_KEY = "focusly:timer-state"

export interface PersistedCountdownState {
  status: TimerStatus
  endTime: number | null
  remainingMs: number
}

export interface PersistedPomodoroState extends PersistedCountdownState {
  phase: PomodoroPhase
  currentSession: number
  completedSessions: number
  cycle: number
}

export interface PersistedStopwatchState {
  status: TimerStatus
  startTime: number | null
  accumulatedMs: number
}

export interface PersistedSessionTracker {
  sessionId: string
  active: boolean
  startedAtIso: string
  segmentStartMs: number | null
  accumulatedMs: number
  type: SessionType
  mode: TimerMode
  task?: string
}

export interface PersistedTimerRuntime {
  pomodoro?: PersistedPomodoroState
  countdown?: PersistedCountdownState
  stopwatch?: PersistedStopwatchState
  tracker?: PersistedSessionTracker | null
}

export function readTimerRuntime(): PersistedTimerRuntime {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(TIMER_RUNTIME_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as PersistedTimerRuntime
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {}
    }
    if (
      parsed.countdown &&
      (!Number.isFinite(parsed.countdown.remainingMs) ||
        parsed.countdown.remainingMs < 0)
    ) {
      delete parsed.countdown
    }
    if (
      parsed.pomodoro &&
      (!Number.isFinite(parsed.pomodoro.remainingMs) ||
        parsed.pomodoro.remainingMs < 0)
    ) {
      delete parsed.pomodoro
    }
    if (
      parsed.stopwatch &&
      (!Number.isFinite(parsed.stopwatch.accumulatedMs) ||
        parsed.stopwatch.accumulatedMs < 0)
    ) {
      delete parsed.stopwatch
    }
    return parsed
  } catch {
    return {}
  }
}

export function writeTimerRuntime(
  patch: Partial<PersistedTimerRuntime>
): void {
  if (typeof window === "undefined") return
  try {
    const current = readTimerRuntime()
    const next: PersistedTimerRuntime = { ...current, ...patch }
    window.localStorage.setItem(TIMER_RUNTIME_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage errors
  }
}

export function clearTimerRuntime(): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.removeItem(TIMER_RUNTIME_KEY)
  } catch {
    // Ignore storage errors
  }
}

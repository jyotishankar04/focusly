"use client"

import * as React from "react"
import {
  getNextPomodoroPhase,
  normalizePomodoroSettings,
} from "@/lib/timer-engine"
import {
  readTimerRuntime,
  writeTimerRuntime,
} from "@/lib/timer-state-storage"
import { useTimer } from "@/hooks/useTimer"
import type { PomodoroPhase, PomodoroSettings } from "@/types/timer"

export interface UsePomodoroOptions {
  settings: PomodoroSettings
  rememberState?: boolean
  onPhaseComplete?: (
    completedPhase: PomodoroPhase,
    nextPhase: PomodoroPhase
  ) => void
}

function getPhaseMinutes(
  phase: PomodoroPhase,
  settings: PomodoroSettings
): number {
  if (phase === "focus") return settings.focusMinutes
  if (phase === "long-break") return settings.longBreakMinutes
  return settings.shortBreakMinutes
}

export function usePomodoro({
  settings: rawSettings,
  rememberState = false,
  onPhaseComplete,
}: UsePomodoroOptions) {
  const settings = React.useMemo(
    () => normalizePomodoroSettings(rawSettings),
    [rawSettings]
  )

  const [phase, setPhase] = React.useState<PomodoroPhase>("focus")
  const [currentSession, setCurrentSession] = React.useState<number>(1)
  const [completedSessions, setCompletedSessions] = React.useState<number>(0)
  const [cycle, setCycle] = React.useState<number>(1)

  const phaseRef = React.useRef(phase)
  const sessionRef = React.useRef(currentSession)
  const completedRef = React.useRef(completedSessions)
  const cycleRef = React.useRef(cycle)
  const settingsRef = React.useRef(settings)
  const onPhaseCompleteRef = React.useRef(onPhaseComplete)
  const hydratedRef = React.useRef(false)

  React.useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  React.useEffect(() => {
    sessionRef.current = currentSession
  }, [currentSession])

  React.useEffect(() => {
    completedRef.current = completedSessions
  }, [completedSessions])

  React.useEffect(() => {
    cycleRef.current = cycle
  }, [cycle])

  React.useEffect(() => {
    settingsRef.current = settings
  }, [settings])

  React.useEffect(() => {
    onPhaseCompleteRef.current = onPhaseComplete
  }, [onPhaseComplete])

  const initialMs = Math.max(1, settings.focusMinutes) * 60 * 1000
  const timer = useTimer({
    direction: "down",
    initialDurationMs: initialMs,
  })

  const persistPomodoro = React.useCallback(
    (
      overridePhase?: PomodoroPhase,
      overrideSession?: number,
      overrideCompleted?: number,
      overrideCycle?: number,
      overrideStatus?: typeof timer.status,
      overrideEndTime?: number | null,
      overrideRemaining?: number
    ) => {
      if (!rememberState) return
      writeTimerRuntime({
        pomodoro: {
          status: overrideStatus ?? timer.status,
          endTime:
            overrideEndTime !== undefined
              ? overrideEndTime
              : timer.getEndTime(),
          remainingMs: overrideRemaining ?? timer.displayMs,
          phase: overridePhase ?? phaseRef.current,
          currentSession: overrideSession ?? sessionRef.current,
          completedSessions: overrideCompleted ?? completedRef.current,
          cycle: overrideCycle ?? cycleRef.current,
        },
      })
    },
    [rememberState, timer]
  )

  // Restore persisted Pomodoro state on mount
  React.useEffect(() => {
    if (!rememberState || hydratedRef.current) return
    hydratedRef.current = true

    const raf = window.requestAnimationFrame(() => {
      const saved = readTimerRuntime().pomodoro
      if (!saved) return
      setPhase(saved.phase)
      setCurrentSession(saved.currentSession)
      setCompletedSessions(saved.completedSessions)
      setCycle(saved.cycle)
      timer.hydrateCountdown({
        status: saved.status,
        endTime: saved.endTime,
        remainingMs: saved.remainingMs,
      })
    })

    return () => window.cancelAnimationFrame(raf)
  }, [rememberState, timer])

  const transitionToNext = React.useCallback(
    (notifyCompletion: boolean) => {
      const completedPhase = phaseRef.current
      const next = getNextPomodoroPhase(
        completedPhase,
        sessionRef.current,
        settingsRef.current
      )

      if (notifyCompletion) {
        onPhaseCompleteRef.current?.(completedPhase, next.phase)
      }

      const nextCompleted = completedRef.current + next.completedSessionsDelta
      const nextCycle = cycleRef.current + next.cycleDelta

      setPhase(next.phase)
      setCurrentSession(next.currentSession)
      if (next.completedSessionsDelta > 0) {
        setCompletedSessions(nextCompleted)
      }
      if (next.cycleDelta > 0) {
        setCycle(nextCycle)
      }

      timer.reset(next.durationMs)
      if (next.shouldAutoStart) {
        timer.start(next.durationMs)
        persistPomodoro(
          next.phase,
          next.currentSession,
          nextCompleted,
          nextCycle,
          "running",
          Date.now() + next.durationMs,
          next.durationMs
        )
      } else {
        persistPomodoro(
          next.phase,
          next.currentSession,
          nextCompleted,
          nextCycle,
          "idle",
          null,
          next.durationMs
        )
      }
    },
    [persistPomodoro, timer]
  )

  React.useEffect(() => {
    if (timer.status === "completed") {
      transitionToNext(true)
    }
  }, [timer.status, transitionToNext])

  React.useEffect(() => {
    if (timer.status === "idle") {
      const targetMinutes = getPhaseMinutes(phase, settings)
      timer.setDuration(Math.max(1, targetMinutes) * 60 * 1000)
    }
  }, [phase, settings, timer, timer.status])

  const start = React.useCallback(
    (overrideDurationMs?: number) => {
      timer.start(overrideDurationMs)
      const targetMs =
        overrideDurationMs ??
        (timer.status === "paused"
          ? timer.displayMs
          : getPhaseMinutes(phaseRef.current, settingsRef.current) * 60 * 1000)
      persistPomodoro(
        undefined,
        undefined,
        undefined,
        undefined,
        "running",
        Date.now() + targetMs,
        targetMs
      )
    },
    [persistPomodoro, timer]
  )

  const pause = React.useCallback(() => {
    timer.pause()
    persistPomodoro(
      undefined,
      undefined,
      undefined,
      undefined,
      "paused",
      null,
      timer.displayMs
    )
  }, [persistPomodoro, timer])

  const toggle = React.useCallback(() => {
    if (timer.status === "running") {
      pause()
    } else {
      start()
    }
  }, [pause, start, timer.status])

  const reset = React.useCallback(() => {
    const targetMinutes = getPhaseMinutes(phaseRef.current, settingsRef.current)
    const targetMs = Math.max(1, targetMinutes) * 60 * 1000
    timer.reset(targetMs)
    persistPomodoro(
      undefined,
      undefined,
      undefined,
      undefined,
      "idle",
      null,
      targetMs
    )
  }, [persistPomodoro, timer])

  const resetCycle = React.useCallback(() => {
    const targetMs = Math.max(1, settings.focusMinutes) * 60 * 1000
    setPhase("focus")
    setCurrentSession(1)
    setCycle(1)
    timer.reset(targetMs)
    persistPomodoro("focus", 1, completedRef.current, 1, "idle", null, targetMs)
  }, [persistPomodoro, settings.focusMinutes, timer])

  const skipPhase = React.useCallback(() => {
    transitionToNext(false)
  }, [transitionToNext])

  const totalPhaseMs = Math.max(1, getPhaseMinutes(phase, settings)) * 60 * 1000
  const progress =
    totalPhaseMs > 0
      ? Math.min(1, Math.max(0, 1 - timer.displayMs / totalPhaseMs))
      : 0

  return {
    ...timer,
    start,
    pause,
    toggle,
    phase,
    currentSession,
    completedSessions,
    cycle,
    totalSessions: settings.sessionsBeforeLongBreak,
    progress,
    reset,
    resetCycle,
    skipPhase,
  }
}

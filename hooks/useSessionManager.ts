"use client"

import * as React from "react"
import { analytics } from "@/lib/analytics"
import {
  clearTimerRuntime,
  readTimerRuntime,
  writeTimerRuntime,
  type PersistedSessionTracker,
} from "@/lib/timer-state-storage"
import type { SessionType } from "@/types/analytics"
import type { TimerMode } from "@/types/timer"

export function useSessionManager(rememberTimerState: boolean) {
  const trackerRef = React.useRef<PersistedSessionTracker | null>(null)

  React.useEffect(() => {
    if (!rememberTimerState) {
      clearTimerRuntime()
      return
    }
    const raf = window.requestAnimationFrame(() => {
      const saved = readTimerRuntime().tracker
      if (saved?.active && !trackerRef.current) {
        trackerRef.current = saved
      }
    })
    return () => window.cancelAnimationFrame(raf)
  }, [rememberTimerState])

  const persistTracker = React.useCallback(
    (tracker: PersistedSessionTracker | null) => {
      if (!rememberTimerState) return
      writeTimerRuntime({ tracker })
    },
    [rememberTimerState]
  )

  const beginSession = React.useCallback(
    (type: SessionType, mode: TimerMode, task?: string) => {
      const trimmedTask = task?.trim() || undefined
      const next: PersistedSessionTracker = {
        sessionId: `session_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        active: true,
        startedAtIso: new Date().toISOString(),
        segmentStartMs: Date.now(),
        accumulatedMs: 0,
        type,
        mode,
        ...(trimmedTask ? { task: trimmedTask } : {}),
      }
      trackerRef.current = next
      persistTracker(next)
      analytics.startSession()
    },
    [persistTracker]
  )

  const pauseSession = React.useCallback(() => {
    const t = trackerRef.current
    if (!t || !t.active || t.segmentStartMs === null) return
    t.accumulatedMs += Date.now() - t.segmentStartMs
    t.segmentStartMs = null
    persistTracker({ ...t })
  }, [persistTracker])

  const resumeSession = React.useCallback(() => {
    const t = trackerRef.current
    if (!t || !t.active || t.segmentStartMs !== null) return
    t.segmentStartMs = Date.now()
    persistTracker({ ...t })
  }, [persistTracker])

  const finishSession = React.useCallback(
    (completed: boolean) => {
      const t = trackerRef.current
      if (!t || !t.active) return 0
      const now = Date.now()
      const elapsedMs =
        t.accumulatedMs +
        (t.segmentStartMs !== null ? now - t.segmentStartMs : 0)
      const durationSeconds = completed
        ? Math.max(0, Math.round(elapsedMs / 1000))
        : Math.max(0, Math.floor(elapsedMs / 1000))

      if (completed) {
        analytics.completeSession({
          sessionId: t.sessionId,
          type: t.type,
          mode: t.mode,
          durationSeconds,
          startedAt: t.startedAtIso,
          endedAt: new Date(now).toISOString(),
          task: t.task,
        })
      } else {
        analytics.cancelSession({
          sessionId: t.sessionId,
          type: t.type,
          mode: t.mode,
          durationSeconds,
          startedAt: t.startedAtIso,
          endedAt: new Date(now).toISOString(),
          task: t.task,
        })
      }

      trackerRef.current = null
      persistTracker(null)
      return durationSeconds
    },
    [persistTracker]
  )

  return {
    beginSession,
    pauseSession,
    resumeSession,
    finishSession,
  }
}

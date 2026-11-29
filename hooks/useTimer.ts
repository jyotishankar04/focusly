"use client"

import * as React from "react"
import { computeElapsedMs, computeRemainingMs } from "@/lib/timer-engine"
import {
  readTimerRuntime,
  writeTimerRuntime,
} from "@/lib/timer-state-storage"
import type { TimerStatus } from "@/types/timer"

export interface UseTimerOptions {
  direction: "down" | "up"
  initialDurationMs?: number
  persistKey?: "countdown" | "stopwatch"
  rememberState?: boolean
  onComplete?: () => void
}

export function useTimer({
  direction,
  initialDurationMs = 0,
  persistKey,
  rememberState = false,
  onComplete,
}: UseTimerOptions) {
  const [status, setStatus] = React.useState<TimerStatus>("idle")
  const [displayMs, setDisplayMs] = React.useState<number>(
    direction === "down" ? initialDurationMs : 0
  )

  const durationRef = React.useRef<number>(initialDurationMs)
  const endTimeRef = React.useRef<number | null>(null)
  const remainingOnPauseRef = React.useRef<number>(initialDurationMs)
  const startTimeRef = React.useRef<number | null>(null)
  const accumulatedMsRef = React.useRef<number>(0)
  const onCompleteRef = React.useRef(onComplete)
  const completedFiredRef = React.useRef(false)
  const hydratedRef = React.useRef(false)
  const lastRenderedSecRef = React.useRef<number>(-1)

  React.useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const persistSnapshot = React.useCallback(
    (nextStatus: TimerStatus) => {
      if (!persistKey || !rememberState) return
      if (persistKey === "countdown") {
        writeTimerRuntime({
          countdown: {
            status: nextStatus,
            endTime: endTimeRef.current,
            remainingMs: remainingOnPauseRef.current,
          },
        })
      } else if (persistKey === "stopwatch") {
        writeTimerRuntime({
          stopwatch: {
            status: nextStatus,
            startTime: startTimeRef.current,
            accumulatedMs: accumulatedMsRef.current,
          },
        })
      }
    },
    [persistKey, rememberState]
  )

  // Restore persisted runtime state on mount
  React.useEffect(() => {
    if (!persistKey || !rememberState || hydratedRef.current) return
    hydratedRef.current = true

    const raf = window.requestAnimationFrame(() => {
      const runtime = readTimerRuntime()
      if (persistKey === "countdown" && runtime.countdown) {
        const saved = runtime.countdown
        if (saved.status === "running" && saved.endTime !== null) {
          const remaining = computeRemainingMs(saved.endTime)
          endTimeRef.current = saved.endTime
          remainingOnPauseRef.current = remaining
          completedFiredRef.current = false
          setDisplayMs(remaining)
          setStatus("running")
        } else if (saved.status === "paused") {
          endTimeRef.current = null
          remainingOnPauseRef.current = saved.remainingMs
          setDisplayMs(saved.remainingMs)
          setStatus("paused")
        }
      } else if (persistKey === "stopwatch" && runtime.stopwatch) {
        const saved = runtime.stopwatch
        if (saved.status === "running" && saved.startTime !== null) {
          startTimeRef.current = saved.startTime
          accumulatedMsRef.current = saved.accumulatedMs
          setDisplayMs(computeElapsedMs(saved.accumulatedMs, saved.startTime))
          setStatus("running")
        } else if (saved.status === "paused") {
          startTimeRef.current = null
          accumulatedMsRef.current = saved.accumulatedMs
          setDisplayMs(saved.accumulatedMs)
          setStatus("paused")
        }
      }
    })

    return () => window.cancelAnimationFrame(raf)
  }, [persistKey, rememberState])

  const syncTime = React.useCallback(() => {
    if (direction === "down") {
      if (endTimeRef.current === null) return
      const remaining = computeRemainingMs(endTimeRef.current)
      const sec = Math.ceil(remaining / 1000)
      if (sec !== lastRenderedSecRef.current || remaining === 0) {
        lastRenderedSecRef.current = sec
        setDisplayMs(remaining)
      }
      if (remaining === 0 && !completedFiredRef.current) {
        completedFiredRef.current = true
        endTimeRef.current = null
        remainingOnPauseRef.current = 0
        setStatus("completed")
        persistSnapshot("completed")
        onCompleteRef.current?.()
      }
    } else {
      if (startTimeRef.current === null) return
      const elapsed = computeElapsedMs(
        accumulatedMsRef.current,
        startTimeRef.current
      )
      const sec = Math.floor(elapsed / 1000)
      if (sec !== lastRenderedSecRef.current) {
        lastRenderedSecRef.current = sec
        setDisplayMs(elapsed)
      }
    }
  }, [direction, persistSnapshot])

  React.useEffect(() => {
    if (status !== "running") return

    let intervalId: number | null = null

    const startTicking = () => {
      if (intervalId !== null) return
      syncTime()
      intervalId = window.setInterval(syncTime, 250)
    }

    const stopTicking = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId)
        intervalId = null
      }
    }

    if (document.visibilityState === "visible") {
      startTicking()
    } else {
      syncTime()
    }

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        startTicking()
      } else {
        stopTicking()
      }
    }
    document.addEventListener("visibilitychange", handleVisibility)

    return () => {
      stopTicking()
      document.removeEventListener("visibilitychange", handleVisibility)
    }
  }, [status, syncTime])

  const start = React.useCallback(
    (overrideDurationMs?: number) => {
      if (direction === "down") {
        if (status === "running" && overrideDurationMs === undefined) return
        const targetMs =
          overrideDurationMs !== undefined
            ? overrideDurationMs
            : status === "paused"
              ? remainingOnPauseRef.current
              : durationRef.current

        if (targetMs <= 0) return
        completedFiredRef.current = false
        lastRenderedSecRef.current = -1
        endTimeRef.current = Date.now() + targetMs
        remainingOnPauseRef.current = targetMs
        setDisplayMs(targetMs)
        setStatus("running")
        persistSnapshot("running")
      } else {
        if (status === "running") return
        lastRenderedSecRef.current = -1
        startTimeRef.current = Date.now()
        setStatus("running")
        persistSnapshot("running")
      }
    },
    [direction, persistSnapshot, status]
  )

  const pause = React.useCallback(() => {
    if (status !== "running") return
    if (direction === "down") {
      if (endTimeRef.current !== null) {
        const remaining = computeRemainingMs(endTimeRef.current)
        remainingOnPauseRef.current = remaining
        endTimeRef.current = null
        setDisplayMs(remaining)
      }
    } else {
      if (startTimeRef.current !== null) {
        const elapsed = computeElapsedMs(
          accumulatedMsRef.current,
          startTimeRef.current
        )
        accumulatedMsRef.current = elapsed
        startTimeRef.current = null
        setDisplayMs(elapsed)
      }
    }
    setStatus("paused")
    persistSnapshot("paused")
  }, [direction, persistSnapshot, status])

  const toggle = React.useCallback(() => {
    if (status === "running") {
      pause()
    } else {
      start()
    }
  }, [pause, start, status])

  const reset = React.useCallback(
    (newDurationMs?: number) => {
      completedFiredRef.current = false
      lastRenderedSecRef.current = -1
      endTimeRef.current = null
      startTimeRef.current = null
      accumulatedMsRef.current = 0

      if (direction === "down") {
        const nextMs =
          newDurationMs !== undefined ? newDurationMs : durationRef.current
        durationRef.current = nextMs
        remainingOnPauseRef.current = nextMs
        setDisplayMs(nextMs)
      } else {
        setDisplayMs(0)
      }
      setStatus("idle")
      persistSnapshot("idle")
    },
    [direction, persistSnapshot]
  )

  const setDuration = React.useCallback(
    (newDurationMs: number) => {
      durationRef.current = newDurationMs
      if (status === "idle") {
        remainingOnPauseRef.current = newDurationMs
        setDisplayMs(newDurationMs)
      }
    },
    [status]
  )

  const hydrateCountdown = React.useCallback(
    (saved: {
      status: TimerStatus
      endTime: number | null
      remainingMs: number
    }) => {
      if (saved.status === "running" && saved.endTime !== null) {
        const remaining = computeRemainingMs(saved.endTime)
        endTimeRef.current = saved.endTime
        remainingOnPauseRef.current = remaining
        completedFiredRef.current = false
        setDisplayMs(remaining)
        setStatus("running")
      } else if (saved.status === "paused") {
        endTimeRef.current = null
        remainingOnPauseRef.current = saved.remainingMs
        setDisplayMs(saved.remainingMs)
        setStatus("paused")
      }
    },
    []
  )

  return {
    status,
    displayMs,
    start,
    pause,
    toggle,
    reset,
    setDuration,
    getEndTime: () => endTimeRef.current,
    hydrateCountdown,
  }
}

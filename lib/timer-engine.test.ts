import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  computeElapsedMs,
  computeRemainingMs,
  durationToMs,
  getNextPomodoroPhase,
  msToTimeParts,
  normalizePomodoroSettings,
} from "./timer-engine.ts"

describe("timer-engine", () => {
  it("computes remaining ms accurately from endTime across simulated tab sleep", () => {
    const start = 1_000_000
    const endTime = start + 25 * 60 * 1000
    // Simulate 10 minutes + 500ms passing while tab was throttled
    const afterSleep = start + 10 * 60 * 1000 + 500
    assert.equal(
      computeRemainingMs(endTime, afterSleep),
      15 * 60 * 1000 - 500
    )
    // Clamps at 0 once past endTime
    assert.equal(computeRemainingMs(endTime, endTime + 5000), 0)
  })

  it("computes elapsed stopwatch ms from accumulated and startTime", () => {
    assert.equal(computeElapsedMs(5000, null, 10_000), 5000)
    assert.equal(computeElapsedMs(5000, 10_000, 13_500), 8500)
  })

  it("converts countdown duration to ms", () => {
    assert.equal(
      durationToMs({ hours: 2, minutes: 0, seconds: 0 }),
      7_200_000
    )
    assert.equal(
      durationToMs({ hours: 0, minutes: 1, seconds: 30 }),
      90_000
    )
  })

  it("formats time parts for pomodoro, countdown, and stopwatch", () => {
    const pomo = msToTimeParts(24 * 60 * 1000 + 37_000, "pomodoro")
    assert.equal(pomo.formatted, "24:37")
    assert.equal(pomo.showHours, false)

    const countdown = msToTimeParts(2 * 3600 * 1000, "countdown")
    assert.equal(countdown.formatted, "02:00:00")
    assert.equal(countdown.showHours, true)

    const sw = msToTimeParts(0, "stopwatch")
    assert.equal(sw.formatted, "00:00:00")
  })

  it("transitions pomodoro phases through short breaks, long break, and new cycle", () => {
    const settings = {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      sessionsBeforeLongBreak: 4,
      autoStartBreak: true,
      autoStartFocus: false,
    }

    const toShortBreak = getNextPomodoroPhase("focus", 1, settings)
    assert.equal(toShortBreak.phase, "short-break")
    assert.equal(toShortBreak.currentSession, 1)
    assert.equal(toShortBreak.durationMs, 5 * 60 * 1000)
    assert.equal(toShortBreak.shouldAutoStart, true)
    assert.equal(toShortBreak.cycleCompleted, false)

    const toNextFocus = getNextPomodoroPhase("short-break", 1, settings)
    assert.equal(toNextFocus.phase, "focus")
    assert.equal(toNextFocus.currentSession, 2)
    assert.equal(toNextFocus.shouldAutoStart, false)

    const toLongBreak = getNextPomodoroPhase("focus", 4, settings)
    assert.equal(toLongBreak.phase, "long-break")
    assert.equal(toLongBreak.currentSession, 4)
    assert.equal(toLongBreak.durationMs, 15 * 60 * 1000)
    assert.equal(toLongBreak.cycleCompleted, false)

    const newCycle = getNextPomodoroPhase("long-break", 4, settings)
    assert.equal(newCycle.phase, "focus")
    assert.equal(newCycle.currentSession, 1)
    assert.equal(newCycle.cycleCompleted, true)
  })

  it("normalizes legacy and out-of-range pomodoro settings safely", () => {
    const legacy = normalizePomodoroSettings({
      focusMinutes: -5,
      breakMinutes: 7,
      totalSessions: 0,
    })
    assert.equal(legacy.focusMinutes, 1)
    assert.equal(legacy.shortBreakMinutes, 7)
    assert.equal(legacy.sessionsBeforeLongBreak, 1)
  })
})

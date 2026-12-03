import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  computeStreaks,
  createEmptyAnalyticsData,
  filterStatsByPeriod,
  formatFocusDuration,
  parseImportedAnalytics,
  summarizeDailyStats,
} from "./analytics-utils.ts"
import type { DailyStat } from "../types/analytics.ts"

function makeStat(
  date: string,
  focusSeconds: number,
  breakSeconds: number,
  sessionsCompleted: number
): DailyStat {
  return {
    date,
    focusSeconds,
    breakSeconds,
    totalSeconds: focusSeconds + breakSeconds,
    sessionsStarted: sessionsCompleted,
    sessionsCompleted,
    sessionsCancelled: 0,
    averageSessionSeconds:
      sessionsCompleted > 0 ? Math.round(focusSeconds / sessionsCompleted) : 0,
  }
}

describe("analytics-utils", () => {
  it("computes calendar-date streaks accurately", () => {
    const stats = [
      makeStat("2026-12-01", 1500, 300, 1),
      makeStat("2026-12-02", 3000, 600, 2),
      makeStat("2026-12-03", 1500, 0, 1),
      makeStat("2026-11-25", 1500, 0, 1),
      makeStat("2026-11-26", 1500, 0, 1),
    ]
    const streaks = computeStreaks(stats, "2026-12-03")
    assert.equal(streaks.currentStreak, 3)
    assert.equal(streaks.longestStreak, 3)

    // Broken streak when gap exists before today
    const broken = computeStreaks(
      [makeStat("2026-12-01", 1500, 0, 1)],
      "2026-12-03"
    )
    assert.equal(broken.currentStreak, 0)
    assert.equal(broken.longestStreak, 1)
  })

  it("filters dailyStats by period and summarizes totals", () => {
    const stats = [
      makeStat("2026-12-03", 1500, 300, 1),
      makeStat("2026-11-28", 3000, 600, 2),
      makeStat("2026-10-15", 1500, 0, 1),
    ]
    const todayOnly = filterStatsByPeriod(stats, "today", "2026-12-03")
    assert.equal(todayOnly.length, 1)

    const last7d = filterStatsByPeriod(stats, "7d", "2026-12-03")
    assert.equal(last7d.length, 2)
    const summary = summarizeDailyStats(last7d)
    assert.equal(summary.focusSeconds, 4500)
    assert.equal(summary.breakSeconds, 900)
    assert.equal(summary.sessionsCompleted, 3)
    assert.equal(summary.averageSessionSeconds, 1500)
  })

  it("validates imported analytics JSON and rejects malformed payloads", () => {
    const valid = JSON.stringify({
      version: 1,
      data: createEmptyAnalyticsData(),
    })
    assert.ok(parseImportedAnalytics(valid) !== null)
    assert.equal(parseImportedAnalytics('{"version":2,"data":{}}'), null)
    assert.equal(parseImportedAnalytics("not-json"), null)

    const negativeDuration = JSON.stringify({
      version: 1,
      data: { ...createEmptyAnalyticsData(), totalFocusSeconds: -10 },
    })
    assert.equal(parseImportedAnalytics(negativeDuration), null)

    const badSession = JSON.stringify({
      version: 1,
      data: {
        ...createEmptyAnalyticsData(),
        sessions: [
          {
            id: "s1",
            date: "not-a-date",
            startedAt: "2026-12-03T10:00:00Z",
            endedAt: "2026-12-03T10:25:00Z",
            type: "focus",
            mode: "pomodoro",
            durationSeconds: 1500,
            completed: true,
          },
        ],
      },
    })
    assert.equal(parseImportedAnalytics(badSession), null)
  })

  it("formats focus durations cleanly", () => {
    assert.equal(formatFocusDuration(45), "45s")
    assert.equal(formatFocusDuration(1500), "25m")
    assert.equal(formatFocusDuration(9300), "2h 35m")
  })
})

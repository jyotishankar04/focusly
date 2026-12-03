import {
  clearAnalyticsData,
  readAnalyticsData,
  writeAnalyticsData,
} from "@/lib/analytics-storage"
import { computeStreaks, toDateKey } from "@/lib/analytics-utils"
import type {
  AnalyticsData,
  AnalyticsStorage,
  DailyStat,
  SessionRecord,
  SessionType,
} from "@/types/analytics"
import type { TimerMode } from "@/types/timer"

export interface RecordSessionInput {
  sessionId?: string
  type: SessionType
  mode: TimerMode
  durationSeconds: number
  startedAt: string
  endedAt: string
  dateKey?: string
  task?: string
}

function cloneData(data: AnalyticsData): AnalyticsData {
  return {
    ...data,
    dailyStats: data.dailyStats.map((d) => ({ ...d })),
    sessions: data.sessions.map((s) => ({ ...s })),
  }
}

function getOrCreateDailyStat(
  dailyStats: DailyStat[],
  dateKey: string
): DailyStat {
  const existing = dailyStats.find((d) => d.date === dateKey)
  if (existing) return existing
  const created: DailyStat = {
    date: dateKey,
    focusSeconds: 0,
    breakSeconds: 0,
    totalSeconds: 0,
    sessionsStarted: 0,
    sessionsCompleted: 0,
    sessionsCancelled: 0,
    averageSessionSeconds: 0,
  }
  dailyStats.push(created)
  dailyStats.sort((a, b) => (a.date < b.date ? 1 : -1))
  return created
}

function recomputeDailyAverage(stat: DailyStat) {
  stat.totalSeconds = stat.focusSeconds + stat.breakSeconds
  stat.averageSessionSeconds =
    stat.sessionsCompleted > 0
      ? Math.round(stat.focusSeconds / stat.sessionsCompleted)
      : 0
}

export const analytics = {
  startSession(dateKey: string = toDateKey()): void {
    try {
      const next = cloneData(readAnalyticsData())
      next.sessionsStarted += 1
      const daily = getOrCreateDailyStat(next.dailyStats, dateKey)
      daily.sessionsStarted += 1
      writeAnalyticsData(next)
    } catch {
      // Isolate analytics errors so timer never crashes
    }
  },

  completeSession(input: RecordSessionInput): void {
    try {
      const dateKey = input.dateKey ?? toDateKey(new Date(input.endedAt))
      const secs = Math.max(0, Math.round(input.durationSeconds))
      const next = cloneData(readAnalyticsData())

      if (
        input.sessionId &&
        next.sessions.some((s) => s.id === input.sessionId)
      ) {
        return
      }

      const daily = getOrCreateDailyStat(next.dailyStats, dateKey)

      if (input.type === "focus") {
        next.totalFocusSeconds += secs
        next.sessionsCompleted += 1
        if (input.mode === "pomodoro") {
          next.pomodoroSessionsCompleted += 1
        }
        next.lastActiveDate = dateKey
        daily.focusSeconds += secs
        daily.sessionsCompleted += 1
      } else {
        next.totalBreakSeconds += secs
        daily.breakSeconds += secs
      }

      recomputeDailyAverage(daily)

      const record: SessionRecord = {
        id:
          input.sessionId ??
          `session_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        date: dateKey,
        startedAt: input.startedAt,
        endedAt: input.endedAt,
        type: input.type,
        mode: input.mode,
        durationSeconds: secs,
        completed: true,
        ...(input.task ? { task: input.task } : {}),
      }
      next.sessions.unshift(record)

      const streaks = computeStreaks(next.dailyStats, toDateKey())
      next.currentStreak = streaks.currentStreak
      next.longestStreak = Math.max(next.longestStreak, streaks.longestStreak)

      writeAnalyticsData(next)
    } catch {
      // Isolate analytics errors so timer never crashes
    }
  },

  cancelSession(input: RecordSessionInput): void {
    try {
      const dateKey = input.dateKey ?? toDateKey(new Date(input.endedAt))
      const secs = Math.max(0, Math.round(input.durationSeconds))
      const next = cloneData(readAnalyticsData())

      if (
        input.sessionId &&
        next.sessions.some((s) => s.id === input.sessionId)
      ) {
        return
      }

      const daily = getOrCreateDailyStat(next.dailyStats, dateKey)

      next.sessionsCancelled += 1
      daily.sessionsCancelled += 1

      if (input.type === "focus") {
        next.totalFocusSeconds += secs
        daily.focusSeconds += secs
      } else {
        next.totalBreakSeconds += secs
        daily.breakSeconds += secs
      }

      recomputeDailyAverage(daily)

      if (secs > 0) {
        const record: SessionRecord = {
          id:
            input.sessionId ??
            `session_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          date: dateKey,
          startedAt: input.startedAt,
          endedAt: input.endedAt,
          type: input.type,
          mode: input.mode,
          durationSeconds: secs,
          completed: false,
          ...(input.task ? { task: input.task } : {}),
        }
        next.sessions.unshift(record)
      }

      writeAnalyticsData(next)
    } catch {
      // Isolate analytics errors so timer never crashes
    }
  },

  reset(): void {
    clearAnalyticsData()
  },

  exportJson(): string {
    const payload: AnalyticsStorage = {
      version: 1,
      data: readAnalyticsData(),
    }
    return JSON.stringify(payload, null, 2)
  },

  importData(data: AnalyticsData): void {
    writeAnalyticsData(cloneData(data))
  },
}

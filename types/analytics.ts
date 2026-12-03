import type { TimerMode } from "@/types/timer"

export type SessionType = "focus" | "break"

export type AnalyticsPeriod = "today" | "7d" | "30d" | "90d" | "all"

export type HistoryFilter = "all" | "focus" | "break" | "completed" | "cancelled"

export interface DailyStat {
  date: string
  focusSeconds: number
  breakSeconds: number
  totalSeconds: number
  sessionsStarted: number
  sessionsCompleted: number
  sessionsCancelled: number
  averageSessionSeconds: number
}

export interface SessionRecord {
  id: string
  date: string
  startedAt: string
  endedAt: string
  type: SessionType
  mode: TimerMode
  durationSeconds: number
  completed: boolean
  task?: string
}

export interface AnalyticsData {
  totalFocusSeconds: number
  totalBreakSeconds: number
  sessionsStarted: number
  sessionsCompleted: number
  sessionsCancelled: number
  pomodoroSessionsCompleted: number
  currentStreak: number
  longestStreak: number
  lastActiveDate: string | null
  dailyStats: DailyStat[]
  sessions: SessionRecord[]
}

export interface AnalyticsStorage {
  version: 1
  data: AnalyticsData
}

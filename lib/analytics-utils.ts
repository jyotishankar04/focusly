import type {
  AnalyticsData,
  AnalyticsPeriod,
  AnalyticsStorage,
  DailyStat,
} from "@/types/analytics"

/** Format a Date into local YYYY-MM-DD key. */
export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

/** Add or subtract calendar days from a YYYY-MM-DD date key. */
export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number)
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1)
  dt.setDate(dt.getDate() + deltaDays)
  return toDateKey(dt)
}

/** Format seconds into human-readable durations (e.g. "2h 35m", "24m", "45s"). */
export function formatFocusDuration(totalSeconds: number): string {
  const secs = Math.max(0, Math.round(totalSeconds))
  if (secs < 60) return `${secs}s`
  const hours = Math.floor(secs / 3600)
  const minutes = Math.floor((secs % 3600) / 60)
  if (hours === 0) return `${minutes}m`
  if (minutes === 0) return `${hours}h`
  return `${hours}h ${minutes}m`
}

/** Format an ISO timestamp into local time like "09:10 AM". */
export function formatClockTime(iso: string): string {
  const dt = new Date(iso)
  if (Number.isNaN(dt.getTime())) return "--:--"
  return dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

/** Format a YYYY-MM-DD key into a friendly heading like "Thu, Dec 3". */
export function formatDayHeading(
  dateKey: string,
  todayKey: string = toDateKey()
): { badge: string | null; label: string } {
  const [y, m, d] = dateKey.split("-").map(Number)
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1)
  const label = dt.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  })
  if (dateKey === todayKey) return { badge: "Today", label }
  if (dateKey === shiftDateKey(todayKey, -1)) {
    return { badge: "Yesterday", label }
  }
  return { badge: null, label }
}

/** Compute current and longest calendar-day streaks from dailyStats. */
export function computeStreaks(
  dailyStats: DailyStat[],
  todayKey: string = toDateKey()
): { currentStreak: number; longestStreak: number } {
  const activeDates = dailyStats
    .filter((d) => d.sessionsCompleted > 0)
    .map((d) => d.date)
    .sort()

  if (activeDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 }
  }

  let longest = 1
  let run = 1
  for (let i = 1; i < activeDates.length; i++) {
    if (activeDates[i] === shiftDateKey(activeDates[i - 1], 1)) {
      run += 1
      if (run > longest) longest = run
    } else if (activeDates[i] !== activeDates[i - 1]) {
      run = 1
    }
  }

  const activeSet = new Set(activeDates)
  const yesterdayKey = shiftDateKey(todayKey, -1)
  let anchor: string | null = null
  if (activeSet.has(todayKey)) anchor = todayKey
  else if (activeSet.has(yesterdayKey)) anchor = yesterdayKey

  let current = 0
  if (anchor) {
    let cursor = anchor
    while (activeSet.has(cursor)) {
      current += 1
      cursor = shiftDateKey(cursor, -1)
    }
  }

  return { currentStreak: current, longestStreak: Math.max(longest, current) }
}

/** Filter dailyStats by period relative to todayKey. */
export function filterStatsByPeriod(
  dailyStats: DailyStat[],
  period: AnalyticsPeriod,
  todayKey: string = toDateKey()
): DailyStat[] {
  if (period === "all") return dailyStats
  const daysBack =
    period === "today" ? 0 : period === "7d" ? 6 : period === "30d" ? 29 : 89
  const cutoff = shiftDateKey(todayKey, -daysBack)
  return dailyStats.filter((d) => d.date >= cutoff && d.date <= todayKey)
}

/** Aggregate summary metrics across a filtered set of DailyStat entries. */
export function summarizeDailyStats(stats: DailyStat[]) {
  let focusSeconds = 0
  let breakSeconds = 0
  let sessionsStarted = 0
  let sessionsCompleted = 0
  let sessionsCancelled = 0

  for (const s of stats) {
    focusSeconds += s.focusSeconds
    breakSeconds += s.breakSeconds
    sessionsStarted += s.sessionsStarted
    sessionsCompleted += s.sessionsCompleted
    sessionsCancelled += s.sessionsCancelled
  }

  const totalSeconds = focusSeconds + breakSeconds
  const averageSessionSeconds =
    sessionsCompleted > 0 ? Math.round(focusSeconds / sessionsCompleted) : 0

  return {
    focusSeconds,
    breakSeconds,
    totalSeconds,
    sessionsStarted,
    sessionsCompleted,
    sessionsCancelled,
    averageSessionSeconds,
  }
}

export function createEmptyAnalyticsData(): AnalyticsData {
  return {
    totalFocusSeconds: 0,
    totalBreakSeconds: 0,
    sessionsStarted: 0,
    sessionsCompleted: 0,
    sessionsCancelled: 0,
    pomodoroSessionsCompleted: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    dailyStats: [],
    sessions: [],
  }
}

/** Generate realistic 30-day sample analytics data for previewing the UI. */
export function createDemoAnalyticsData(
  todayKey: string = toDateKey()
): AnalyticsData {
  const templates = [
    { focusBlocks: [25, 25, 50, 25, 25], breaks: [5, 5, 10], cancelled: 0 },
    { focusBlocks: [25, 25, 35, 25], breaks: [5, 5, 10], cancelled: 1 },
    { focusBlocks: [25, 50, 25, 25], breaks: [5, 10, 5], cancelled: 0 },
    { focusBlocks: [50, 45, 25], breaks: [10, 10], cancelled: 0 },
    { focusBlocks: [25, 25, 25], breaks: [5, 5], cancelled: 1 },
    { focusBlocks: [25, 30], breaks: [5], cancelled: 0 },
    { focusBlocks: [25, 25, 25, 25], breaks: [5, 5, 5], cancelled: 0 },
    { focusBlocks: [50, 50, 25, 25], breaks: [10, 10, 5], cancelled: 0 },
  ]
  const restOffsets = new Set([-8, -15, -22, -27])
  const plan = Array.from({ length: 30 }, (_, idx) => {
    const offset = -idx
    if (restOffsets.has(offset)) {
      return { offset, focusBlocks: [] as number[], breaks: [] as number[], cancelled: 0 }
    }
    return { offset, ...templates[idx % templates.length] }
  })

  const dailyStats: DailyStat[] = []
  const sessions: AnalyticsData["sessions"] = []
  let totalFocusSeconds = 0
  let totalBreakSeconds = 0
  let sessionsStarted = 0
  let sessionsCompleted = 0
  let sessionsCancelled = 0
  let pomodoroSessionsCompleted = 0

  for (const day of plan) {
    const dateKey = shiftDateKey(todayKey, day.offset)
    let dayFocus = 0
    let dayBreak = 0
    let cursorMinutes = 9 * 60 + 10 // 09:10 AM

    day.focusBlocks.forEach((mins, idx) => {
      const dur = mins * 60
      const startHour = String(Math.floor(cursorMinutes / 60)).padStart(2, "0")
      const startMin = String(cursorMinutes % 60).padStart(2, "0")
      cursorMinutes += mins
      const endHour = String(Math.floor(cursorMinutes / 60)).padStart(2, "0")
      const endMin = String(cursorMinutes % 60).padStart(2, "0")

      dayFocus += dur
      sessions.push({
        id: `demo_${dateKey}_f_${idx}`,
        date: dateKey,
        startedAt: `${dateKey}T${startHour}:${startMin}:00`,
        endedAt: `${dateKey}T${endHour}:${endMin}:00`,
        type: "focus",
        mode: "pomodoro",
        durationSeconds: dur,
        completed: true,
      })

      if (idx < day.breaks.length) {
        const bMins = day.breaks[idx]
        const bDur = bMins * 60
        const bStartH = String(Math.floor(cursorMinutes / 60)).padStart(2, "0")
        const bStartM = String(cursorMinutes % 60).padStart(2, "0")
        cursorMinutes += bMins
        const bEndH = String(Math.floor(cursorMinutes / 60)).padStart(2, "0")
        const bEndM = String(cursorMinutes % 60).padStart(2, "0")

        dayBreak += bDur
        sessions.push({
          id: `demo_${dateKey}_b_${idx}`,
          date: dateKey,
          startedAt: `${dateKey}T${bStartH}:${bStartM}:00`,
          endedAt: `${dateKey}T${bEndH}:${bEndM}:00`,
          type: "break",
          mode: "pomodoro",
          durationSeconds: bDur,
          completed: true,
        })
      }
      cursorMinutes += 25
    })

    const completedCount = day.focusBlocks.length
    const startedCount = completedCount + day.cancelled
    totalFocusSeconds += dayFocus
    totalBreakSeconds += dayBreak
    sessionsStarted += startedCount
    sessionsCompleted += completedCount
    sessionsCancelled += day.cancelled
    pomodoroSessionsCompleted += completedCount

    if (completedCount === 0) continue

    dailyStats.push({
      date: dateKey,
      focusSeconds: dayFocus,
      breakSeconds: dayBreak,
      totalSeconds: dayFocus + dayBreak,
      sessionsStarted: startedCount,
      sessionsCompleted: completedCount,
      sessionsCancelled: day.cancelled,
      averageSessionSeconds: Math.round(dayFocus / completedCount),
    })
  }

  const streaks = computeStreaks(dailyStats, todayKey)

  return {
    totalFocusSeconds,
    totalBreakSeconds,
    sessionsStarted,
    sessionsCompleted,
    sessionsCancelled,
    pomodoroSessionsCompleted,
    currentStreak: streaks.currentStreak,
    longestStreak: streaks.longestStreak,
    lastActiveDate: todayKey,
    dailyStats,
    sessions,
  }
}

function isValidDateKey(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function isFiniteNonNegative(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
}

/** Validate imported JSON payload before overwriting local analytics. */
export function parseImportedAnalytics(raw: string): AnalyticsData | null {
  try {
    const parsed = JSON.parse(raw) as Partial<AnalyticsStorage>
    if (
      !parsed ||
      typeof parsed !== "object" ||
      parsed.version !== 1 ||
      !parsed.data ||
      typeof parsed.data !== "object"
    ) {
      return null
    }
    const d = parsed.data
    if (
      !isFiniteNonNegative(d.totalFocusSeconds) ||
      !isFiniteNonNegative(d.totalBreakSeconds) ||
      !isFiniteNonNegative(d.sessionsStarted) ||
      !isFiniteNonNegative(d.sessionsCompleted) ||
      !isFiniteNonNegative(d.sessionsCancelled) ||
      !Array.isArray(d.dailyStats) ||
      !Array.isArray(d.sessions)
    ) {
      return null
    }

    for (const stat of d.dailyStats) {
      if (
        !stat ||
        typeof stat !== "object" ||
        !isValidDateKey(stat.date) ||
        !isFiniteNonNegative(stat.focusSeconds) ||
        !isFiniteNonNegative(stat.breakSeconds) ||
        !isFiniteNonNegative(stat.sessionsCompleted)
      ) {
        return null
      }
    }

    for (const session of d.sessions) {
      if (
        !session ||
        typeof session !== "object" ||
        typeof session.id !== "string" ||
        !isValidDateKey(session.date) ||
        (session.type !== "focus" && session.type !== "break") ||
        (session.mode !== "pomodoro" &&
          session.mode !== "countdown" &&
          session.mode !== "stopwatch") ||
        !isFiniteNonNegative(session.durationSeconds) ||
        typeof session.completed !== "boolean"
      ) {
        return null
      }
    }

    return d
  } catch {
    return null
  }
}

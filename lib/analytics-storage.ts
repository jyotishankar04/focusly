import {
  createDemoAnalyticsData,
  createEmptyAnalyticsData,
} from "@/lib/analytics-utils"
import type { AnalyticsData, AnalyticsStorage } from "@/types/analytics"

export const ANALYTICS_STORAGE_KEY = "focusly:analytics"
const ANALYTICS_SEEDED_KEY = "focusly:analytics-seeded-30d"
export const ANALYTICS_EVENT = "focusly:analytics-updated"

const EMPTY_SNAPSHOT: AnalyticsData = createEmptyAnalyticsData()
let cachedRaw: string | null = null
let cachedData: AnalyticsData = EMPTY_SNAPSHOT

export function readAnalyticsData(): AnalyticsData {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT
  try {
    const raw = window.localStorage.getItem(ANALYTICS_STORAGE_KEY)
    if (
      window.localStorage.getItem(ANALYTICS_SEEDED_KEY) === null &&
      (raw === null || raw.includes('"id":"demo_'))
    ) {
      const demo = createDemoAnalyticsData()
      const payload: AnalyticsStorage = { version: 1, data: demo }
      const serialized = JSON.stringify(payload)
      window.localStorage.setItem(ANALYTICS_STORAGE_KEY, serialized)
      window.localStorage.setItem(ANALYTICS_SEEDED_KEY, "true")
      cachedRaw = serialized
      cachedData = demo
      return demo
    }
    if (raw === null) {
      cachedRaw = null
      cachedData = EMPTY_SNAPSHOT
      return EMPTY_SNAPSHOT
    }
    if (raw === cachedRaw) return cachedData
    const parsed = JSON.parse(raw) as Partial<AnalyticsStorage>
    if (
      parsed &&
      parsed.version === 1 &&
      parsed.data &&
      Array.isArray(parsed.data.dailyStats) &&
      Array.isArray(parsed.data.sessions)
    ) {
      cachedRaw = raw
      cachedData = parsed.data
      return cachedData
    }
    return EMPTY_SNAPSHOT
  } catch {
    return EMPTY_SNAPSHOT
  }
}

export function writeAnalyticsData(data: AnalyticsData): void {
  if (typeof window === "undefined") return
  try {
    const payload: AnalyticsStorage = { version: 1, data }
    const serialized = JSON.stringify(payload)
    window.localStorage.setItem(ANALYTICS_STORAGE_KEY, serialized)
    cachedRaw = serialized
    cachedData = data
    window.dispatchEvent(new CustomEvent(ANALYTICS_EVENT))
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function clearAnalyticsData(): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(ANALYTICS_SEEDED_KEY, "true")
    window.localStorage.removeItem(ANALYTICS_STORAGE_KEY)
    cachedRaw = null
    cachedData = EMPTY_SNAPSHOT
    window.dispatchEvent(new CustomEvent(ANALYTICS_EVENT))
  } catch {
    // Ignore storage errors
  }
}

export function getAnalyticsServerSnapshot(): AnalyticsData {
  return EMPTY_SNAPSHOT
}

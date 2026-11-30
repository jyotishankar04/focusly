"use client"

import * as React from "react"
import { analytics } from "@/lib/analytics"
import {
  ANALYTICS_EVENT,
  ANALYTICS_STORAGE_KEY,
  getAnalyticsServerSnapshot,
  readAnalyticsData,
} from "@/lib/analytics-storage"
import type { AnalyticsData } from "@/types/analytics"

function subscribeAnalytics(onStoreChange: () => void) {
  const handleStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === ANALYTICS_STORAGE_KEY) {
      onStoreChange()
    }
  }
  window.addEventListener("storage", handleStorage)
  window.addEventListener(ANALYTICS_EVENT, onStoreChange)
  return () => {
    window.removeEventListener("storage", handleStorage)
    window.removeEventListener(ANALYTICS_EVENT, onStoreChange)
  }
}

export function useAnalytics(): {
  data: AnalyticsData
  resetAnalytics: () => void
  exportAnalyticsJson: () => string
  importAnalyticsData: (data: AnalyticsData) => void
} {
  const data = React.useSyncExternalStore(
    subscribeAnalytics,
    readAnalyticsData,
    getAnalyticsServerSnapshot
  )

  return {
    data,
    resetAnalytics: analytics.reset,
    exportAnalyticsJson: analytics.exportJson,
    importAnalyticsData: analytics.importData,
  }
}

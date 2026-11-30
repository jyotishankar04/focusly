"use client"

import * as React from "react"
import { toDateKey } from "@/lib/analytics-utils"

const noopSubscribe = () => () => {}

/**
 * Prerender-safe client date key (YYYY-MM-DD).
 * Returns "" during SSR/prerender so Next.js Cache Components never sees an unstable Date().
 */
export function useTodayKey(): string {
  return React.useSyncExternalStore(
    noopSubscribe,
    () => toDateKey(),
    () => ""
  )
}

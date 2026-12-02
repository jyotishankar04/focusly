"use client"

import * as React from "react"
import {
  getSettingsServerSnapshot,
  readSettingsData,
  SETTINGS_EVENT,
  SETTINGS_STORAGE_KEY,
  writeSettingsData,
  type FocuslySettings,
} from "@/lib/settings-storage"

function subscribeSettings(onStoreChange: () => void) {
  const handleStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === SETTINGS_STORAGE_KEY) {
      onStoreChange()
    }
  }
  window.addEventListener("storage", handleStorage)
  window.addEventListener(SETTINGS_EVENT, onStoreChange)
  return () => {
    window.removeEventListener("storage", handleStorage)
    window.removeEventListener(SETTINGS_EVENT, onStoreChange)
  }
}

export function useSettings() {
  const settings = React.useSyncExternalStore(
    subscribeSettings,
    readSettingsData,
    getSettingsServerSnapshot
  )

  const updateSettings = React.useCallback(
    (
      updater:
        | Partial<FocuslySettings>
        | ((prev: FocuslySettings) => FocuslySettings)
    ) => {
      const current = readSettingsData()
      const next =
        typeof updater === "function"
          ? updater(current)
          : { ...current, ...updater }
      writeSettingsData(next)
    },
    []
  )

  return { settings, updateSettings }
}

"use client"

import * as React from "react"

const STORAGE_EVENT = "focusly:local-storage"

/**
 * SSR-safe localStorage state hook using useSyncExternalStore.
 */
export function useLocalStorage<T>(key: string, defaultValue: T) {
  const defaultRef = React.useRef(defaultValue)
  const cacheRef = React.useRef<{ raw: string | null; parsed: T }>({
    raw: null,
    parsed: defaultValue,
  })

  const subscribe = React.useCallback(
    (onStoreChange: () => void) => {
      const handleStorage = (e: StorageEvent) => {
        if (e.key === null || e.key === key) {
          onStoreChange()
        }
      }
      const handleCustom = (e: Event) => {
        const custom = e as CustomEvent<string>
        if (custom.detail === key) {
          onStoreChange()
        }
      }
      window.addEventListener("storage", handleStorage)
      window.addEventListener(STORAGE_EVENT, handleCustom)
      return () => {
        window.removeEventListener("storage", handleStorage)
        window.removeEventListener(STORAGE_EVENT, handleCustom)
      }
    },
    [key]
  )

  const getSnapshot = React.useCallback((): T => {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw === null) return defaultRef.current
      if (raw === cacheRef.current.raw) return cacheRef.current.parsed
      const parsed = JSON.parse(raw) as T
      cacheRef.current = { raw, parsed }
      return parsed
    } catch {
      return defaultRef.current
    }
  }, [key])

  const getServerSnapshot = React.useCallback((): T => defaultRef.current, [])

  const value = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )

  const setStoredValue = React.useCallback(
    (updater: T | ((prev: T) => T)) => {
      const current = getSnapshot()
      const next =
        typeof updater === "function"
          ? (updater as (prev: T) => T)(current)
          : updater
      try {
        const serialized = JSON.stringify(next)
        window.localStorage.setItem(key, serialized)
        cacheRef.current = { raw: serialized, parsed: next }
        window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: key }))
      } catch {
        // Ignore quota or restricted storage errors
      }
    },
    [getSnapshot, key]
  )

  return [value, setStoredValue] as const
}

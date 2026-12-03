"use client"

import * as React from "react"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

let deferredPrompt: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((l) => l())
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault()
    deferredPrompt = e as BeforeInstallPromptEvent
    notify()
  })

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null
    notify()
  })
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

export function usePwaInstall() {
  const canInstall = React.useSyncExternalStore(
    subscribe,
    () => deferredPrompt !== null,
    () => false
  )

  const isInstalled = React.useSyncExternalStore(
    subscribe,
    () =>
      typeof window !== "undefined" &&
      (window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone ===
          true),
    () => false
  )

  const promptInstall = React.useCallback(async () => {
    if (!deferredPrompt) return false
    try {
      await deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      if (choice.outcome === "accepted") {
        deferredPrompt = null
        notify()
        return true
      }
    } catch {
      // Ignore install prompt errors
    }
    return false
  }, [])

  return {
    canInstall: canInstall && !isInstalled,
    isInstalled,
    promptInstall,
  }
}

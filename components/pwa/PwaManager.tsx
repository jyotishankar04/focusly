"use client"

import * as React from "react"
import { Check, Download, RefreshCw, WifiOff, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

const INSTALL_DISMISSED_KEY = "focusly:install-dismissed"

export function PwaManager() {
  const [isOffline, setIsOffline] = React.useState(false)
  const [showBackOnline, setShowBackOnline] = React.useState(false)
  const [waitingWorker, setWaitingWorker] =
    React.useState<ServiceWorker | null>(null)
  const [installPrompt, setInstallPrompt] =
    React.useState<BeforeInstallPromptEvent | null>(null)

  React.useEffect(() => {
    if (typeof window === "undefined") return

    let backOnlineTimer: number | null = null
    const handleOffline = () => {
      setIsOffline(true)
      setShowBackOnline(false)
    }
    const handleOnline = () => {
      setIsOffline(false)
      setShowBackOnline(true)
      if (backOnlineTimer !== null) window.clearTimeout(backOnlineTimer)
      backOnlineTimer = window.setTimeout(() => {
        setShowBackOnline(false)
      }, 3000)
    }

    const raf = window.requestAnimationFrame(() => {
      if (!navigator.onLine) {
        setIsOffline(true)
      }
    })

    window.addEventListener("offline", handleOffline)
    window.addEventListener("online", handleOnline)

    const handleBeforeInstallPrompt = (event: Event) => {
      try {
        if (window.localStorage.getItem(INSTALL_DISMISSED_KEY) === "1") {
          return
        }
      } catch {
        // Ignore storage errors
      }
      event.preventDefault()
      setInstallPrompt(event as BeforeInstallPromptEvent)
    }

    const handleAppInstalled = () => {
      setInstallPrompt(null)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    window.addEventListener("appinstalled", handleAppInstalled)

    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV !== "production") {
        // Avoid stale-chunk hydration mismatches during local development
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((r) => r.unregister())))
          .catch(() => {})
      } else {
        navigator.serviceWorker
          .register("/sw.js")
          .then((reg) => {
            if (reg.waiting) {
              setWaitingWorker(reg.waiting)
            }
            reg.addEventListener("updatefound", () => {
              const next = reg.installing
              if (!next) return
              next.addEventListener("statechange", () => {
                if (
                  next.state === "installed" &&
                  navigator.serviceWorker.controller
                ) {
                  setWaitingWorker(next)
                }
              })
            })
          })
          .catch(() => {
            // Service worker registration failed silently
          })
      }
    }

    return () => {
      window.cancelAnimationFrame(raf)
      if (backOnlineTimer !== null) window.clearTimeout(backOnlineTimer)
      window.removeEventListener("offline", handleOffline)
      window.removeEventListener("online", handleOnline)
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      )
      window.removeEventListener("appinstalled", handleAppInstalled)
    }
  }, [])

  const handleInstallApp = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const choice = await installPrompt.userChoice.catch(() => null)
    if (choice?.outcome === "accepted") {
      setInstallPrompt(null)
    }
  }

  const handleDismissInstall = () => {
    setInstallPrompt(null)
    try {
      window.localStorage.setItem(INSTALL_DISMISSED_KEY, "1")
    } catch {
      // Ignore storage errors
    }
  }

  const handleApplyUpdate = () => {
    if (!waitingWorker) return
    waitingWorker.postMessage({ type: "SKIP_WAITING" })
    window.location.reload()
  }

  return (
    <>
      {(isOffline || showBackOnline) && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4"
        >
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-4 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-md">
            {isOffline ? (
              <>
                <WifiOff className="size-3.5 text-amber-300" />
                <span>Offline — Focusly works normally without internet</span>
              </>
            ) : (
              <>
                <Check className="size-3.5 text-emerald-300" />
                <span>Back online</span>
              </>
            )}
          </div>
        </div>
      )}

      {waitingWorker && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-3 rounded-2xl border border-white/15 bg-black/75 px-4 py-3 text-xs text-white shadow-xl backdrop-blur-xl"
        >
          <RefreshCw className="size-4 text-[#c4b5fd]" />
          <span>A new version of Focusly is available.</span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="xs"
              onClick={handleApplyUpdate}
              className="rounded-full"
            >
              Update
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setWaitingWorker(null)}
              className="rounded-full text-white/75"
            >
              Later
            </Button>
          </div>
        </div>
      )}
      {installPrompt && !waitingWorker && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-40 flex items-center gap-3 rounded-2xl border border-white/15 bg-black/80 px-4 py-2.5 text-xs text-white shadow-xl backdrop-blur-xl"
        >
          <Download className="size-4 text-[#c4b5fd]" />
          <span>Install Focusly for offline focus</span>
          <Button
            type="button"
            size="xs"
            onClick={handleInstallApp}
            className="rounded-full"
          >
            Install
          </Button>
          <button
            type="button"
            aria-label="Dismiss install prompt"
            onClick={handleDismissInstall}
            className="rounded-full p-1 text-white/60 hover:text-white"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}
    </>
  )
}

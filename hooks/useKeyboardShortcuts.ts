"use client"

import * as React from "react"
import type { TimerMode } from "@/types/timer"

interface KeyboardShortcutHandlers {
  onTogglePlayPause: () => void
  onReset: () => void
  onToggleFullscreen: () => void
  onSelectMode: (mode: TimerMode) => void
  onOpenThemeSelector: () => void
  onEscape: () => void
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName.toLowerCase()
  if (tag === "input" || tag === "textarea" || tag === "select") return true
  return target.isContentEditable
}

export function useKeyboardShortcuts(handlers: KeyboardShortcutHandlers) {
  const handlersRef = React.useRef(handlers)

  React.useEffect(() => {
    handlersRef.current = handlers
  }, [handlers])

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isEditableElement(event.target)) return

      const key = event.key.toLowerCase()
      if (event.code === "Space") {
        event.preventDefault()
        handlersRef.current.onTogglePlayPause()
      } else if (key === "r") {
        event.preventDefault()
        handlersRef.current.onReset()
      } else if (key === "f") {
        event.preventDefault()
        handlersRef.current.onToggleFullscreen()
      } else if (key === "1") {
        event.preventDefault()
        handlersRef.current.onSelectMode("pomodoro")
      } else if (key === "2") {
        event.preventDefault()
        handlersRef.current.onSelectMode("countdown")
      } else if (key === "3") {
        event.preventDefault()
        handlersRef.current.onSelectMode("stopwatch")
      } else if (key === "t") {
        event.preventDefault()
        handlersRef.current.onOpenThemeSelector()
      } else if (event.key === "Escape") {
        handlersRef.current.onEscape()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])
}

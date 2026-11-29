"use client"

import * as React from "react"

const AUTO_HIDE_DELAY_MS = 3000

export function useFullscreen(pauseAutoHide: boolean = false) {
  const [isFullscreen, setIsFullscreen] = React.useState(false)
  const [activityVisible, setActivityVisible] = React.useState(true)
  const hideTimerRef = React.useRef<number | null>(null)
  const usedNativeRef = React.useRef(false)

  React.useEffect(() => {
    const handleChange = () => {
      const nativeActive = Boolean(document.fullscreenElement)
      if (nativeActive) {
        usedNativeRef.current = true
        setIsFullscreen(true)
        setActivityVisible(true)
      } else if (usedNativeRef.current) {
        usedNativeRef.current = false
        setIsFullscreen(false)
        setActivityVisible(true)
      }
    }
    document.addEventListener("fullscreenchange", handleChange)
    return () => document.removeEventListener("fullscreenchange", handleChange)
  }, [])

  React.useEffect(() => {
    if (!isFullscreen || pauseAutoHide) {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current)
        hideTimerRef.current = null
      }
      return
    }

    const scheduleHide = () => {
      setActivityVisible(true)
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current)
      }
      hideTimerRef.current = window.setTimeout(() => {
        setActivityVisible(false)
      }, AUTO_HIDE_DELAY_MS)
    }

    hideTimerRef.current = window.setTimeout(() => {
      setActivityVisible(false)
    }, AUTO_HIDE_DELAY_MS)

    window.addEventListener("mousemove", scheduleHide, { passive: true })
    window.addEventListener("touchstart", scheduleHide, { passive: true })
    window.addEventListener("keydown", scheduleHide)

    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current)
      }
      window.removeEventListener("mousemove", scheduleHide)
      window.removeEventListener("touchstart", scheduleHide)
      window.removeEventListener("keydown", scheduleHide)
    }
  }, [isFullscreen, pauseAutoHide])

  const enterFullscreen = React.useCallback(async () => {
    setIsFullscreen(true)
    setActivityVisible(true)
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      }
    } catch {
      // Immersive fullscreen layout still works even if browser API is blocked
    }
  }, [])

  const exitFullscreen = React.useCallback(async () => {
    setIsFullscreen(false)
    setActivityVisible(true)
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      }
    } catch {
      // Ignore exit errors
    }
  }, [])

  const toggleFullscreen = React.useCallback(() => {
    if (isFullscreen || document.fullscreenElement) {
      void exitFullscreen()
    } else {
      void enterFullscreen()
    }
  }, [enterFullscreen, exitFullscreen, isFullscreen])

  const controlsVisible = !isFullscreen || pauseAutoHide || activityVisible

  return {
    isFullscreen,
    controlsVisible,
    toggleFullscreen,
    exitFullscreen,
  }
}

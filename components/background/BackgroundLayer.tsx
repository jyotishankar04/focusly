"use client"

import * as React from "react"
import {
  getBackgroundById,
  type BackgroundConfig,
  type BackgroundId,
  type OverlayStrength,
} from "@/lib/backgrounds"
import { cn } from "@/lib/utils"

interface BackgroundLayerProps {
  backgroundId: BackgroundId | null
  fallbackGradient: string
  fallbackColor: string
  isFullscreen?: boolean
}

function getOverlayGradient(strength: OverlayStrength): string {
  if (strength === "light") {
    return "radial-gradient(circle at 50% 48%, rgba(10, 12, 22, 0.44) 0%, rgba(10, 12, 22, 0.28) 55%, rgba(8, 10, 18, 0.56) 100%), linear-gradient(to bottom, rgba(8, 10, 18, 0.36), rgba(8, 10, 18, 0.48))"
  }
  if (strength === "medium") {
    return "radial-gradient(circle at 50% 48%, rgba(10, 12, 22, 0.28) 0%, rgba(10, 12, 22, 0.16) 55%, rgba(8, 10, 18, 0.44) 100%), linear-gradient(to bottom, rgba(8, 10, 18, 0.22), rgba(8, 10, 18, 0.36))"
  }
  return "radial-gradient(circle at 50% 48%, rgba(8, 10, 18, 0.22) 0%, rgba(8, 10, 18, 0.10) 55%, rgba(6, 8, 14, 0.36) 100%), linear-gradient(to bottom, rgba(6, 8, 14, 0.16), rgba(6, 8, 14, 0.28))"
}

export const BackgroundLayer = React.memo(function BackgroundLayer({
  backgroundId,
  fallbackGradient,
  fallbackColor,
  isFullscreen = false,
}: BackgroundLayerProps) {
  const targetBg = backgroundId ? getBackgroundById(backgroundId) : null
  const [activeBg, setActiveBg] = React.useState<BackgroundConfig | null>(
    targetBg
  )
  const [incomingBg, setIncomingBg] = React.useState<BackgroundConfig | null>(
    null
  )
  const [incomingVisible, setIncomingVisible] = React.useState(false)

  React.useEffect(() => {
    if (!targetBg) return
    if (activeBg?.id === targetBg.id) return

    let cancelled = false
    let rafId: number | null = null
    let timerId: number | null = null

    const img = new window.Image()
    img.src = targetBg.src

    img.onload = () => {
      if (cancelled) return
      setIncomingBg(targetBg)
      setIncomingVisible(false)

      rafId = window.requestAnimationFrame(() => {
        if (!cancelled) {
          setIncomingVisible(true)
        }
      })

      timerId = window.setTimeout(() => {
        if (!cancelled) {
          setActiveBg(targetBg)
          setIncomingBg(null)
          setIncomingVisible(false)
        }
      }, 750)
    }

    img.onerror = () => {
      // Keep current background if loading fails
    }

    return () => {
      cancelled = true
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      if (timerId !== null) window.clearTimeout(timerId)
    }
  }, [activeBg?.id, targetBg])

  const displayActive = targetBg ? activeBg : null
  const displayIncoming = targetBg ? incomingBg : null
  const overlayStrength =
    (incomingVisible ? displayIncoming : displayActive)?.overlay ?? "medium"

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        backgroundImage: fallbackGradient,
        backgroundColor: fallbackColor,
      }}
      aria-hidden="true"
    >
      {displayActive && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={displayActive.src}
          alt=""
          className={cn(
            "absolute inset-0 size-full object-cover transition-transform duration-700 ease-out motion-reduce:transition-none",
            isFullscreen ? "scale-[1.03]" : "scale-100"
          )}
          style={{ objectPosition: displayActive.position }}
        />
      )}

      {displayIncoming && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={displayIncoming.src}
          alt=""
          className={cn(
            "absolute inset-0 size-full object-cover transition-[opacity,transform] duration-700 ease-out motion-reduce:duration-0",
            incomingVisible ? "opacity-100" : "opacity-0",
            isFullscreen ? "scale-[1.03]" : "scale-100"
          )}
          style={{ objectPosition: displayIncoming.position }}
        />
      )}

      {/* Configurable atmospheric readability overlay */}
      <div
        className="absolute inset-0 transition-all duration-700 ease-out motion-reduce:transition-none"
        style={{ background: getOverlayGradient(overlayStrength) }}
      />
    </div>
  )
})

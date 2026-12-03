"use client"

import * as React from "react"
import {
  getBackgroundById,
  type BackgroundConfig,
  type BackgroundId,
  type OverlayStrength,
} from "@/lib/backgrounds"
import { useCustomBackgrounds } from "@/lib/custom-backgrounds"
import {
  DEFAULT_BACKGROUND_FILTER,
  type BackgroundFilterSettings,
} from "@/lib/settings-storage"
import { cn } from "@/lib/utils"

interface BackgroundLayerProps {
  backgroundId: BackgroundId | null
  backgroundFilter?: BackgroundFilterSettings
  fallbackGradient: string
  fallbackColor: string
  isFullscreen?: boolean
}

const FILM_GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.85'/%3E%3C/svg%3E\")"

const decodedUrlCache = new Set<string>()
const inflightPreloads = new Set<string>()

/** Preload and decode a background WebP on hover/focus for instant switching. */
export function preloadBackground(
  src: string,
  type: "image" | "video" = "image"
): void {
  if (typeof window === "undefined") return
  if (type === "video") return
  if (decodedUrlCache.has(src) || inflightPreloads.has(src)) return
  inflightPreloads.add(src)
  const img = new window.Image()
  img.decoding = "async"
  img.src = src
  img.onload = () => {
    const finish = () => {
      decodedUrlCache.add(src)
      inflightPreloads.delete(src)
    }
    if (typeof img.decode === "function") {
      img.decode().catch(() => {}).finally(finish)
    } else {
      finish()
    }
  }
  img.onerror = () => {
    inflightPreloads.delete(src)
  }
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
  backgroundFilter = DEFAULT_BACKGROUND_FILTER,
  fallbackGradient,
  fallbackColor,
  isFullscreen = false,
}: BackgroundLayerProps) {
  const customBackgrounds = useCustomBackgrounds()
  const targetBg = React.useMemo(() => {
    if (!backgroundId) return null
    if (backgroundId.startsWith("custom_")) {
      return (
        customBackgrounds.find((item) => item.id === backgroundId) ?? null
      )
    }
    return getBackgroundById(backgroundId)
  }, [backgroundId, customBackgrounds])
  const [activeBg, setActiveBg] = React.useState<BackgroundConfig | null>(
    targetBg
  )
  const [incomingBg, setIncomingBg] = React.useState<BackgroundConfig | null>(
    null
  )
  const [incomingVisible, setIncomingVisible] = React.useState(false)
  const requestIdRef = React.useRef(0)

  React.useEffect(() => {
    if (!targetBg) return
    if (activeBg?.id === targetBg.id) return

    const reqId = ++requestIdRef.current
    let rafId: number | null = null
    let timerId: number | null = null

    const startCrossfade = () => {
      if (reqId !== requestIdRef.current) return
      decodedUrlCache.add(targetBg.src)
      setIncomingBg(targetBg)
      setIncomingVisible(false)

      rafId = window.requestAnimationFrame(() => {
        if (reqId === requestIdRef.current) {
          setIncomingVisible(true)
        }
      })

      timerId = window.setTimeout(() => {
        if (reqId === requestIdRef.current) {
          setActiveBg(targetBg)
          setIncomingBg(null)
          setIncomingVisible(false)
        }
      }, 650)
    }

    if (targetBg.type === "video" || decodedUrlCache.has(targetBg.src)) {
      startCrossfade()
    } else {
      const img = new window.Image()
      img.decoding = "async"
      img.src = targetBg.src
      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().catch(() => {}).finally(startCrossfade)
        } else {
          startCrossfade()
        }
      }
      img.onerror = () => {
        // Keep current background if loading fails
      }
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      if (timerId !== null) window.clearTimeout(timerId)
    }
  }, [activeBg?.id, targetBg])

  const displayActive = targetBg ? activeBg : null
  const displayIncoming = targetBg ? incomingBg : null
  const overlayStrength =
    (incomingVisible ? displayIncoming : displayActive)?.overlay ?? "medium"

  const filterParts: string[] = []
  if (backgroundFilter.blur > 0) {
    filterParts.push(`blur(${backgroundFilter.blur}px)`)
  }
  if (backgroundFilter.brightness !== 100) {
    filterParts.push(`brightness(${backgroundFilter.brightness}%)`)
  }
  if (backgroundFilter.contrast !== 100) {
    filterParts.push(`contrast(${backgroundFilter.contrast}%)`)
  }
  if (backgroundFilter.saturation !== 100) {
    filterParts.push(`saturate(${backgroundFilter.saturation}%)`)
  }
  if (backgroundFilter.sepia > 0) {
    filterParts.push(`sepia(${backgroundFilter.sepia}%)`)
  }
  if (backgroundFilter.grayscale > 0) {
    filterParts.push(`grayscale(${backgroundFilter.grayscale}%)`)
  }
  if (backgroundFilter.hueRotate !== 0) {
    filterParts.push(`hue-rotate(${backgroundFilter.hueRotate}deg)`)
  }
  const cssFilter = filterParts.length > 0 ? filterParts.join(" ") : undefined
  const scaleClass =
    backgroundFilter.blur > 0
      ? isFullscreen
        ? "scale-[1.08]"
        : "scale-[1.05]"
      : isFullscreen
        ? "scale-[1.03]"
        : "scale-100"

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        backgroundImage: fallbackGradient,
        backgroundColor: fallbackColor,
      }}
      aria-hidden="true"
    >
      {displayActive &&
        (displayActive.type === "video" ? (
          <video
            key={displayActive.id}
            src={displayActive.src}
            poster={displayActive.thumbSrc || undefined}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className={cn(
              "absolute inset-0 size-full object-cover transition-transform duration-700 ease-out motion-reduce:transition-none",
              scaleClass
            )}
            style={{
              objectPosition: displayActive.position,
              filter: cssFilter,
            }}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={displayActive.src}
            alt=""
            decoding="async"
            className={cn(
              "absolute inset-0 size-full object-cover transition-transform duration-700 ease-out motion-reduce:transition-none",
              scaleClass
            )}
            style={{
              objectPosition: displayActive.position,
              filter: cssFilter,
            }}
          />
        ))}

      {displayIncoming &&
        (displayIncoming.type === "video" ? (
          <video
            key={`incoming-${displayIncoming.id}`}
            src={displayIncoming.src}
            poster={displayIncoming.thumbSrc || undefined}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className={cn(
              "absolute inset-0 size-full object-cover transition-[opacity,transform] duration-600 ease-out motion-reduce:duration-0",
              incomingVisible ? "opacity-100" : "opacity-0",
              scaleClass
            )}
            style={{
              objectPosition: displayIncoming.position,
              filter: cssFilter,
            }}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={displayIncoming.src}
            alt=""
            decoding="async"
            className={cn(
              "absolute inset-0 size-full object-cover transition-[opacity,transform] duration-600 ease-out motion-reduce:duration-0",
              incomingVisible ? "opacity-100" : "opacity-0",
              scaleClass
            )}
            style={{
              objectPosition: displayIncoming.position,
              filter: cssFilter,
            }}
          />
        ))}

      {/* Foggy / misty atmospheric veil */}
      {backgroundFilter.fog > 0 && (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 45%, rgba(226, 232, 240, ${(backgroundFilter.fog * 0.0038).toFixed(3)}) 0%, rgba(186, 198, 218, ${(backgroundFilter.fog * 0.0028).toFixed(3)}) 60%, rgba(148, 163, 184, ${(backgroundFilter.fog * 0.0022).toFixed(3)}) 100%)`,
            backdropFilter: `blur(${(backgroundFilter.fog * 0.06).toFixed(1)}px)`,
          }}
        />
      )}

      {/* Theme color tint wash */}
      {backgroundFilter.themeTint > 0 && (
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: "var(--timer-accent)",
            opacity: (backgroundFilter.themeTint / 100).toFixed(2),
            mixBlendMode: "soft-light",
          }}
        />
      )}

      {/* Configurable atmospheric readability overlay */}
      <div
        className="absolute inset-0 transition-all duration-700 ease-out motion-reduce:transition-none"
        style={{ background: getOverlayGradient(overlayStrength) }}
      />

      {/* Edge vignette */}
      {backgroundFilter.vignette > 0 && (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 48%, transparent 32%, rgba(4, 6, 12, ${(backgroundFilter.vignette * 0.0082).toFixed(3)}) 100%)`,
          }}
        />
      )}

      {/* Extra dim layer */}
      {backgroundFilter.dim > 0 && (
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: `rgba(6, 8, 16, ${(backgroundFilter.dim / 100).toFixed(2)})`,
          }}
        />
      )}

      {/* Subtle analog film grain */}
      {backgroundFilter.grain > 0 && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: FILM_GRAIN_SVG,
            opacity: (backgroundFilter.grain * 0.0035).toFixed(3),
            mixBlendMode: "overlay",
          }}
        />
      )}
    </div>
  )
})

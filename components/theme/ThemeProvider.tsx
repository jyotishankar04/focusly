"use client"

import * as React from "react"
import { BackgroundLayer } from "@/components/background/BackgroundLayer"
import type { BackgroundId } from "@/lib/backgrounds"
import { TIMER_FONTS } from "@/lib/fonts"
import {
  DEFAULT_BACKGROUND_FILTER,
  type BackgroundFilterSettings,
} from "@/lib/settings-storage"
import { THEMES } from "@/lib/themes"
import type { SceneId, ThemeId } from "@/types/theme"
import type { TimerFontId } from "@/types/timer"

interface ThemeProviderProps {
  themeId: ThemeId
  sceneId: SceneId
  backgroundId?: BackgroundId | null
  backgroundFilter?: BackgroundFilterSettings
  fontId: TimerFontId
  fontScale: number
  fullscreenFontScale: number
  reducedMotion?: boolean
  isFullscreen?: boolean
  children: React.ReactNode
}

function SceneBackdrop({ sceneId }: { sceneId: SceneId }) {
  if (sceneId === "none") return null

  if (sceneId === "sunset-mountain") {
    return (
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* Soft crescent moon */}
        <div className="absolute top-[18%] right-[16%] size-12 rounded-full bg-amber-100/80 shadow-[0_0_40px_rgba(253,230,138,0.35)] sm:size-14">
          <div className="absolute -top-1 -left-2 size-11 rounded-full bg-[#242343]/90 sm:size-13" />
        </div>
        {/* Distant mountain ridges */}
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[44vh] w-full opacity-75"
        >
          <path
            d="M0,260 L190,150 L360,210 L560,115 L770,220 L980,140 L1180,205 L1440,120 L1440,420 L0,420 Z"
            fill="rgba(19, 18, 36, 0.55)"
          />
          <path
            d="M0,310 L240,220 L460,285 L680,195 L910,275 L1140,215 L1440,280 L1440,420 L0,420 Z"
            fill="rgba(12, 13, 26, 0.78)"
          />
        </svg>
      </div>
    )
  }

  if (sceneId === "misty-pine") {
    return (
      <svg
        viewBox="0 0 1440 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[38vh] w-full opacity-70"
        aria-hidden="true"
      >
        <path
          d="M0,250 Q240,170 480,240 T960,210 T1440,250 L1440,400 L0,400 Z"
          fill="rgba(8, 22, 17, 0.55)"
        />
        <path
          d="M0,300 Q360,240 720,295 T1440,275 L1440,400 L0,400 Z"
          fill="rgba(6, 15, 11, 0.8)"
        />
      </svg>
    )
  }

  if (sceneId === "deep-current") {
    return (
      <svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34vh] w-full opacity-60"
        aria-hidden="true"
      >
        <path
          d="M0,190 C320,130 640,250 960,180 C1180,135 1320,170 1440,195 L1440,360 L0,360 Z"
          fill="rgba(7, 24, 42, 0.55)"
        />
        <path
          d="M0,250 C360,210 720,290 1080,235 C1260,210 1360,235 1440,250 L1440,360 L0,360 Z"
          fill="rgba(5, 16, 30, 0.75)"
        />
      </svg>
    )
  }

  if (sceneId === "night-sky") {
    return (
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(1.5px 1.5px at 18% 22%, rgba(255,255,255,0.65), transparent), radial-gradient(1px 1px at 42% 14%, rgba(255,255,255,0.5), transparent), radial-gradient(1.5px 1.5px at 72% 28%, rgba(255,255,255,0.6), transparent), radial-gradient(1px 1px at 84% 16%, rgba(255,255,255,0.45), transparent), radial-gradient(1px 1px at 29% 38%, rgba(255,255,255,0.35), transparent), radial-gradient(1.5px 1.5px at 61% 42%, rgba(255,255,255,0.4), transparent)",
        }}
        aria-hidden="true"
      />
    )
  }

  // aurora-drift
  return (
    <div
      className="pointer-events-none absolute -top-1/4 left-1/2 h-[70vh] w-[90vw] -translate-x-1/2 rounded-full opacity-30 blur-3xl motion-safe:animate-pulse"
      style={{
        background:
          "radial-gradient(circle, var(--timer-accent) 0%, transparent 70%)",
        animationDuration: "10s",
      }}
      aria-hidden="true"
    />
  )
}

export function ThemeProvider({
  themeId,
  sceneId,
  backgroundId = null,
  backgroundFilter = DEFAULT_BACKGROUND_FILTER,
  fontId,
  fontScale,
  fullscreenFontScale,
  reducedMotion = false,
  isFullscreen = false,
  children,
}: ThemeProviderProps) {
  const theme = THEMES[themeId] ?? THEMES.sunset
  const hasPhotoBg = Boolean(backgroundId)
  // Ensure dark-surface contrast tokens when a photographic background with dark overlay is active
  const effectiveTokens =
    hasPhotoBg && !theme.isDark ? THEMES.sunset.tokens : theme.tokens
  const font = TIMER_FONTS[fontId] ?? TIMER_FONTS.sans

  React.useEffect(() => {
    const root = document.documentElement
    if (theme.isDark || hasPhotoBg) {
      root.classList.add("dark")
    } else {
      root.classList.remove("dark")
    }
    if (reducedMotion) {
      root.classList.add("reduce-motion")
    } else {
      root.classList.remove("reduce-motion")
    }
  }, [hasPhotoBg, reducedMotion, theme.isDark])

  const cssVars = {
    "--timer-bg": effectiveTokens.background,
    "--timer-fg": effectiveTokens.foreground,
    "--timer-muted-fg": effectiveTokens.mutedForeground,
    "--timer-accent": effectiveTokens.accent,
    "--timer-accent-tip": effectiveTokens.accentTip,
    "--timer-accent-fg": effectiveTokens.accentForeground,
    "--timer-track": effectiveTokens.track,
    "--timer-border": effectiveTokens.border,
    "--timer-surface": effectiveTokens.surface,
    "--timer-glass-bg": effectiveTokens.glassBg,
    "--timer-glass-border": effectiveTokens.glassBorder,
    "--timer-pill-bg": effectiveTokens.pillBg,
    "--timer-pill-active-bg": effectiveTokens.pillActiveBg,
    "--timer-font-family": font.cssVar,
    "--timer-font-scale": String(fontScale),
    "--timer-fullscreen-font-scale": String(fullscreenFontScale),
    color: effectiveTokens.foreground,
  } as React.CSSProperties

  return (
    <div
      className="relative flex h-dvh w-full flex-col overflow-hidden transition-colors duration-500 motion-reduce:transition-none"
      style={{
        ...cssVars,
      }}
    >
      <BackgroundLayer
        backgroundId={backgroundId}
        backgroundFilter={backgroundFilter}
        fallbackGradient={theme.gradient}
        fallbackColor={theme.tokens.background}
        isFullscreen={isFullscreen}
      />
      {!hasPhotoBg && <SceneBackdrop sceneId={sceneId} />}
      {!hasPhotoBg && (
        <div
          className="pointer-events-none fixed inset-0 z-0"
          style={{ backgroundColor: theme.tokens.scrim }}
          aria-hidden="true"
        />
      )}
      <div className="relative z-10 flex h-dvh w-full flex-col overflow-hidden pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]">
        {children}
      </div>
    </div>
  )
}

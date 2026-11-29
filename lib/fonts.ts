import type { TimerFontId } from "@/types/timer"

export interface TimerFontMeta {
  id: TimerFontId
  name: string
  cssVar: string
}

export const TIMER_FONTS: Record<TimerFontId, TimerFontMeta> = {
  sans: {
    id: "sans",
    name: "Modern Sans",
    cssVar: "var(--font-geist-sans)",
  },
  mono: {
    id: "mono",
    name: "Technical Mono",
    cssVar: "var(--font-geist-mono)",
  },
  grotesk: {
    id: "grotesk",
    name: "Space Grotesk",
    cssVar: "var(--font-space-grotesk)",
  },
  serif: {
    id: "serif",
    name: "Editorial Serif",
    cssVar: "var(--font-lora)",
  },
  rounded: {
    id: "rounded",
    name: "Soft Rounded",
    cssVar: "var(--font-nunito)",
  },
}

export const TIMER_FONT_LIST: TimerFontMeta[] = Object.values(TIMER_FONTS)

export const FONT_SCALE_MIN = 0.6
export const FONT_SCALE_MAX = 1.5
export const FONT_SCALE_STEP = 0.05
export const DEFAULT_FONT_SCALE = 1

export const FULLSCREEN_FONT_SCALE_MIN = 0.5
export const FULLSCREEN_FONT_SCALE_MAX = 1.3
export const DEFAULT_FULLSCREEN_FONT_SCALE = 1

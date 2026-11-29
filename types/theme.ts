export type ThemeId =
  | "sunset"
  | "forest"
  | "ocean"
  | "night"
  | "paper"
  | "mono"

export type SceneId =
  | "sunset-mountain"
  | "misty-pine"
  | "deep-current"
  | "night-sky"
  | "aurora-drift"
  | "none"

export interface ThemeTokens {
  background: string
  foreground: string
  mutedForeground: string
  accent: string
  accentTip: string
  accentForeground: string
  track: string
  border: string
  surface: string
  glassBg: string
  glassBorder: string
  pillBg: string
  pillActiveBg: string
  scrim: string
}

export interface ThemeConfig {
  id: ThemeId
  name: string
  isDark: boolean
  gradient: string
  previewGradient: string
  defaultScene: SceneId
  tokens: ThemeTokens
}

export interface SceneConfig {
  id: SceneId
  name: string
  description: string
  imageUrl?: string
}

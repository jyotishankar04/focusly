import type { SceneConfig, SceneId, ThemeConfig, ThemeId } from "@/types/theme"

export const THEMES: Record<ThemeId, ThemeConfig> = {
  sunset: {
    id: "sunset",
    name: "Sunset",
    isDark: true,
    gradient:
      "radial-gradient(ellipse at 75% 70%, rgba(244, 132, 95, 0.35), transparent 55%), radial-gradient(ellipse at 25% 20%, rgba(139, 92, 246, 0.28), transparent 50%), linear-gradient(160deg, #1b1c36 0%, #2b294e 45%, #423354 78%, #1e1c2e 100%)",
    previewGradient:
      "linear-gradient(155deg, #2d2952 0%, #7c527a 55%, #f0956a 100%)",
    defaultScene: "sunset-mountain",
    tokens: {
      background: "#1b1c36",
      foreground: "#f8f7fc",
      mutedForeground: "rgba(248, 247, 252, 0.68)",
      accent: "#c4b5fd",
      accentTip: "#f3e8ff",
      accentForeground: "#19172b",
      track: "rgba(255, 255, 255, 0.16)",
      border: "rgba(255, 255, 255, 0.16)",
      surface: "rgba(18, 18, 34, 0.42)",
      glassBg: "rgba(255, 255, 255, 0.08)",
      glassBorder: "rgba(255, 255, 255, 0.22)",
      pillBg: "rgba(255, 255, 255, 0.07)",
      pillActiveBg: "rgba(255, 255, 255, 0.16)",
      scrim: "rgba(12, 12, 26, 0.18)",
    },
  },
  forest: {
    id: "forest",
    name: "Forest",
    isDark: true,
    gradient:
      "radial-gradient(ellipse at 70% 20%, rgba(110, 231, 183, 0.14), transparent 50%), linear-gradient(160deg, #0d1b16 0%, #162a22 50%, #1c352a 85%, #0c1713 100%)",
    previewGradient:
      "linear-gradient(155deg, #0f221b 0%, #244738 55%, #6ee7b7 100%)",
    defaultScene: "misty-pine",
    tokens: {
      background: "#0d1b16",
      foreground: "#f2f7f4",
      mutedForeground: "rgba(242, 247, 244, 0.66)",
      accent: "#86efac",
      accentTip: "#dcfce7",
      accentForeground: "#0d1b16",
      track: "rgba(255, 255, 255, 0.14)",
      border: "rgba(255, 255, 255, 0.14)",
      surface: "rgba(11, 24, 19, 0.48)",
      glassBg: "rgba(255, 255, 255, 0.07)",
      glassBorder: "rgba(255, 255, 255, 0.18)",
      pillBg: "rgba(255, 255, 255, 0.07)",
      pillActiveBg: "rgba(255, 255, 255, 0.15)",
      scrim: "rgba(6, 14, 10, 0.22)",
    },
  },
  ocean: {
    id: "ocean",
    name: "Ocean",
    isDark: true,
    gradient:
      "radial-gradient(ellipse at 30% 25%, rgba(56, 189, 248, 0.2), transparent 52%), linear-gradient(160deg, #0b192c 0%, #102a43 48%, #163b5c 85%, #091524 100%)",
    previewGradient:
      "linear-gradient(155deg, #0b192c 0%, #164e63 55%, #38bdf8 100%)",
    defaultScene: "deep-current",
    tokens: {
      background: "#0b192c",
      foreground: "#f0f7ff",
      mutedForeground: "rgba(240, 247, 255, 0.68)",
      accent: "#7dd3fc",
      accentTip: "#e0f2fe",
      accentForeground: "#091524",
      track: "rgba(255, 255, 255, 0.15)",
      border: "rgba(255, 255, 255, 0.15)",
      surface: "rgba(9, 22, 38, 0.46)",
      glassBg: "rgba(255, 255, 255, 0.07)",
      glassBorder: "rgba(255, 255, 255, 0.2)",
      pillBg: "rgba(255, 255, 255, 0.07)",
      pillActiveBg: "rgba(255, 255, 255, 0.15)",
      scrim: "rgba(6, 14, 24, 0.2)",
    },
  },
  night: {
    id: "night",
    name: "Night",
    isDark: true,
    gradient:
      "radial-gradient(ellipse at 75% 20%, rgba(129, 140, 248, 0.18), transparent 48%), linear-gradient(165deg, #090b16 0%, #11152b 55%, #161b36 100%)",
    previewGradient:
      "linear-gradient(155deg, #090b16 0%, #1e1b4b 60%, #6366f1 100%)",
    defaultScene: "night-sky",
    tokens: {
      background: "#090b16",
      foreground: "#f4f5fb",
      mutedForeground: "rgba(244, 245, 251, 0.64)",
      accent: "#a5b4fc",
      accentTip: "#e0e7ff",
      accentForeground: "#090b16",
      track: "rgba(255, 255, 255, 0.14)",
      border: "rgba(255, 255, 255, 0.14)",
      surface: "rgba(11, 14, 28, 0.56)",
      glassBg: "rgba(255, 255, 255, 0.06)",
      glassBorder: "rgba(255, 255, 255, 0.16)",
      pillBg: "rgba(255, 255, 255, 0.06)",
      pillActiveBg: "rgba(255, 255, 255, 0.14)",
      scrim: "rgba(5, 7, 16, 0.24)",
    },
  },
  paper: {
    id: "paper",
    name: "Paper",
    isDark: false,
    gradient:
      "radial-gradient(ellipse at 25% 20%, rgba(217, 185, 155, 0.22), transparent 55%), linear-gradient(165deg, #f6f3ec 0%, #efe9de 55%, #e8e0d2 100%)",
    previewGradient:
      "linear-gradient(155deg, #f7f4ed 0%, #e7dfd1 65%, #d6c8b4 100%)",
    defaultScene: "none",
    tokens: {
      background: "#f4efe6",
      foreground: "#1f1d1a",
      mutedForeground: "rgba(31, 29, 26, 0.62)",
      accent: "#57534e",
      accentTip: "#292524",
      accentForeground: "#faf8f5",
      track: "rgba(31, 29, 26, 0.12)",
      border: "rgba(31, 29, 26, 0.14)",
      surface: "rgba(255, 253, 249, 0.72)",
      glassBg: "rgba(255, 255, 255, 0.55)",
      glassBorder: "rgba(31, 29, 26, 0.12)",
      pillBg: "rgba(31, 29, 26, 0.06)",
      pillActiveBg: "rgba(31, 29, 26, 0.13)",
      scrim: "rgba(244, 239, 230, 0.08)",
    },
  },
  mono: {
    id: "mono",
    name: "Mono",
    isDark: true,
    gradient:
      "radial-gradient(ellipse at 50% 25%, rgba(255, 255, 255, 0.06), transparent 55%), linear-gradient(165deg, #101012 0%, #18181b 55%, #0d0d0f 100%)",
    previewGradient:
      "linear-gradient(155deg, #101012 0%, #27272a 60%, #71717a 100%)",
    defaultScene: "none",
    tokens: {
      background: "#101012",
      foreground: "#fafafa",
      mutedForeground: "rgba(250, 250, 250, 0.6)",
      accent: "#e4e4e7",
      accentTip: "#ffffff",
      accentForeground: "#101012",
      track: "rgba(255, 255, 255, 0.14)",
      border: "rgba(255, 255, 255, 0.14)",
      surface: "rgba(24, 24, 27, 0.6)",
      glassBg: "rgba(255, 255, 255, 0.05)",
      glassBorder: "rgba(255, 255, 255, 0.16)",
      pillBg: "rgba(255, 255, 255, 0.06)",
      pillActiveBg: "rgba(255, 255, 255, 0.15)",
      scrim: "rgba(0, 0, 0, 0.2)",
    },
  },
}

export const THEME_LIST: ThemeConfig[] = Object.values(THEMES)

export const SCENES: Record<SceneId, SceneConfig> = {
  "sunset-mountain": {
    id: "sunset-mountain",
    name: "Sunset Mountain",
    description: "Twilight ridge with crescent moon",
  },
  "misty-pine": {
    id: "misty-pine",
    name: "Misty Pine",
    description: "Layered woodland silhouette",
  },
  "deep-current": {
    id: "deep-current",
    name: "Deep Current",
    description: "Calm horizon waves",
  },
  "night-sky": {
    id: "night-sky",
    name: "Night Sky",
    description: "Subtle starlight drift",
  },
  "aurora-drift": {
    id: "aurora-drift",
    name: "Aurora Drift",
    description: "Gentle ambient glow",
  },
  none: {
    id: "none",
    name: "Pure Gradient",
    description: "Clean atmospheric gradient",
  },
}

export const SCENE_LIST: SceneConfig[] = Object.values(SCENES)

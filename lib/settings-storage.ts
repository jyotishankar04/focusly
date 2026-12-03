import {
  BACKGROUND_CATEGORIES,
  DEFAULT_BACKGROUND_ID,
  getBackgroundById,
  type BackgroundCategory,
  type BackgroundId,
} from "@/lib/backgrounds"
import {
  DEFAULT_FONT_SCALE,
  DEFAULT_FULLSCREEN_FONT_SCALE,
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  FULLSCREEN_FONT_SCALE_MAX,
  FULLSCREEN_FONT_SCALE_MIN,
} from "@/lib/fonts"
import { normalizePomodoroSettings } from "@/lib/timer-engine"
import type { SceneId, ThemeId } from "@/types/theme"
import type {
  CountdownDuration,
  PomodoroSettings,
  SoundSettings,
  TimerFontId,
  TimerMode,
  TimerPatternId,
} from "@/types/timer"

export const SETTINGS_STORAGE_KEY = "focusly:settings"
export const SETTINGS_EVENT = "focusly:settings-updated"

export type BackgroundChangeMode = "normal" | "auto"
export type BackgroundRotationOrder = "sequential" | "shuffle"
export type BackgroundRotationSource =
  | "combined"
  | "images"
  | "videos"
  | "favorites"

export interface BackgroundRotationSettings {
  mode: BackgroundChangeMode
  intervalSeconds: number
  order: BackgroundRotationOrder
  source: BackgroundRotationSource
  category: "all" | BackgroundCategory
}

export interface BackgroundFilterSettings {
  blur: number
  fog: number
  dim: number
  grayscale: number
  brightness: number
  contrast: number
  saturation: number
  sepia: number
  hueRotate: number
  vignette: number
  grain: number
  themeTint: number
}

export interface FocuslySettings {
  mode: TimerMode
  pattern: TimerPatternId
  backgroundId: BackgroundId | null
  favoriteBackgroundIds: string[]
  backgroundRotation: BackgroundRotationSettings
  backgroundFilter: BackgroundFilterSettings
  sceneId: SceneId
  theme: ThemeId
  fontId: TimerFontId
  fontScale: number
  fullscreenFontScale: number
  reducedMotion: boolean
  rememberTimerState: boolean
  notificationsEnabled: boolean
  dailyGoalMinutes: number
  currentTask: string
  countdownDuration: CountdownDuration
  pomodoro: PomodoroSettings
  sound: SoundSettings
}

export interface SettingsStorage {
  version: 1
  data: FocuslySettings
}

export const DEFAULT_BACKGROUND_ROTATION: BackgroundRotationSettings = {
  mode: "normal",
  intervalSeconds: 300,
  order: "shuffle",
  source: "combined",
  category: "all",
}

export const DEFAULT_BACKGROUND_FILTER: BackgroundFilterSettings = {
  blur: 0,
  fog: 0,
  dim: 0,
  grayscale: 0,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  sepia: 0,
  hueRotate: 0,
  vignette: 0,
  grain: 0,
  themeTint: 0,
}

export interface BackgroundFilterPreset {
  id: string
  label: string
  filter: BackgroundFilterSettings
}

export const BACKGROUND_FILTER_PRESETS: BackgroundFilterPreset[] = [
  {
    id: "crisp",
    label: "Crisp",
    filter: {
      ...DEFAULT_BACKGROUND_FILTER,
      contrast: 108,
      saturation: 110,
      vignette: 20,
    },
  },
  {
    id: "dreamy-fog",
    label: "Dreamy Fog",
    filter: {
      ...DEFAULT_BACKGROUND_FILTER,
      blur: 8,
      fog: 55,
      saturation: 85,
      contrast: 92,
    },
  },
  {
    id: "warm-study",
    label: "Warm Study",
    filter: {
      ...DEFAULT_BACKGROUND_FILTER,
      dim: 15,
      sepia: 35,
      brightness: 95,
      vignette: 35,
      grain: 25,
    },
  },
  {
    id: "cinema",
    label: "Cinema",
    filter: {
      ...DEFAULT_BACKGROUND_FILTER,
      contrast: 112,
      saturation: 90,
      dim: 20,
      vignette: 65,
      grain: 20,
    },
  },
  {
    id: "lofi-mono",
    label: "Lo-Fi Mono",
    filter: {
      ...DEFAULT_BACKGROUND_FILTER,
      grayscale: 100,
      contrast: 110,
      grain: 45,
      vignette: 45,
      fog: 20,
    },
  },
]

export function hasActiveBackgroundFilter(
  filter: BackgroundFilterSettings
): boolean {
  return (
    filter.blur !== DEFAULT_BACKGROUND_FILTER.blur ||
    filter.fog !== DEFAULT_BACKGROUND_FILTER.fog ||
    filter.dim !== DEFAULT_BACKGROUND_FILTER.dim ||
    filter.grayscale !== DEFAULT_BACKGROUND_FILTER.grayscale ||
    filter.brightness !== DEFAULT_BACKGROUND_FILTER.brightness ||
    filter.contrast !== DEFAULT_BACKGROUND_FILTER.contrast ||
    filter.saturation !== DEFAULT_BACKGROUND_FILTER.saturation ||
    filter.sepia !== DEFAULT_BACKGROUND_FILTER.sepia ||
    filter.hueRotate !== DEFAULT_BACKGROUND_FILTER.hueRotate ||
    filter.vignette !== DEFAULT_BACKGROUND_FILTER.vignette ||
    filter.grain !== DEFAULT_BACKGROUND_FILTER.grain ||
    filter.themeTint !== DEFAULT_BACKGROUND_FILTER.themeTint
  )
}

export const DEFAULT_SETTINGS: FocuslySettings = {
  mode: "pomodoro",
  pattern: "ring",
  backgroundId: DEFAULT_BACKGROUND_ID,
  favoriteBackgroundIds: [],
  backgroundRotation: DEFAULT_BACKGROUND_ROTATION,
  backgroundFilter: DEFAULT_BACKGROUND_FILTER,
  sceneId: "sunset-mountain",
  theme: "sunset",
  fontId: "sans",
  fontScale: DEFAULT_FONT_SCALE,
  fullscreenFontScale: DEFAULT_FULLSCREEN_FONT_SCALE,
  reducedMotion: false,
  rememberTimerState: true,
  notificationsEnabled: false,
  dailyGoalMinutes: 240,
  currentTask: "",
  countdownDuration: { hours: 2, minutes: 0, seconds: 0 },
  pomodoro: {
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    sessionsBeforeLongBreak: 4,
    autoStartBreak: false,
    autoStartFocus: false,
  },
  sound: {
    enabled: true,
    completionSound: "chime",
    ambientSound: "none",
    volume: 0.7,
  },
}

let cachedRaw: string | null = null
let cachedSettings: FocuslySettings = DEFAULT_SETTINGS

function readLegacyJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function sanitizeSettings(
  raw: Partial<FocuslySettings> | null | undefined
): FocuslySettings {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_SETTINGS
  }

  const validModes: TimerMode[] = ["pomodoro", "countdown", "stopwatch"]
  const validPatterns: TimerPatternId[] = [
    "ring",
    "box",
    "glass",
    "minimal",
    "flip",
    "dumbbell",
  ]
  const validThemes: ThemeId[] = [
    "sunset",
    "forest",
    "ocean",
    "night",
    "paper",
    "mono",
  ]
  const validFonts: TimerFontId[] = [
    "sans",
    "mono",
    "grotesk",
    "serif",
    "rounded",
  ]

  const mode = validModes.includes(raw.mode as TimerMode)
    ? (raw.mode as TimerMode)
    : DEFAULT_SETTINGS.mode
  const pattern = validPatterns.includes(raw.pattern as TimerPatternId)
    ? (raw.pattern as TimerPatternId)
    : DEFAULT_SETTINGS.pattern
  const theme = validThemes.includes(raw.theme as ThemeId)
    ? (raw.theme as ThemeId)
    : DEFAULT_SETTINGS.theme
  const fontId = validFonts.includes(raw.fontId as TimerFontId)
    ? (raw.fontId as TimerFontId)
    : DEFAULT_SETTINGS.fontId

  const backgroundId =
    raw.backgroundId === null
      ? null
      : typeof raw.backgroundId === "string" &&
          raw.backgroundId.startsWith("custom_")
        ? (raw.backgroundId as BackgroundId)
        : raw.backgroundId !== undefined
          ? getBackgroundById(raw.backgroundId).id
          : DEFAULT_SETTINGS.backgroundId

  const favoriteBackgroundIds = Array.isArray(raw.favoriteBackgroundIds)
    ? raw.favoriteBackgroundIds.filter(
        (id): id is string => typeof id === "string" && id.length > 0
      )
    : DEFAULT_SETTINGS.favoriteBackgroundIds

  const dailyGoalMinutes =
    typeof raw.dailyGoalMinutes === "number" &&
    !Number.isNaN(raw.dailyGoalMinutes)
      ? Math.min(720, Math.max(15, Math.round(raw.dailyGoalMinutes)))
      : DEFAULT_SETTINGS.dailyGoalMinutes

  const currentTask =
    typeof raw.currentTask === "string"
      ? raw.currentTask.slice(0, 80)
      : DEFAULT_SETTINGS.currentTask

  const fontScale =
    typeof raw.fontScale === "number" && !Number.isNaN(raw.fontScale)
      ? Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, raw.fontScale))
      : DEFAULT_SETTINGS.fontScale

  const fullscreenFontScale =
    typeof raw.fullscreenFontScale === "number" &&
    !Number.isNaN(raw.fullscreenFontScale)
      ? Math.min(
          FULLSCREEN_FONT_SCALE_MAX,
          Math.max(FULLSCREEN_FONT_SCALE_MIN, raw.fullscreenFontScale)
        )
      : DEFAULT_SETTINGS.fullscreenFontScale

  const pomo = normalizePomodoroSettings(raw.pomodoro ?? {})
  pomo.focusMinutes = Math.min(180, Math.max(1, pomo.focusMinutes))
  pomo.shortBreakMinutes = Math.min(60, Math.max(1, pomo.shortBreakMinutes))
  pomo.longBreakMinutes = Math.min(120, Math.max(1, pomo.longBreakMinutes))
  pomo.sessionsBeforeLongBreak = Math.min(
    12,
    Math.max(1, pomo.sessionsBeforeLongBreak)
  )

  const validCompletionSounds = [
    "off",
    "soft-bell",
    "chime",
    "digital",
    "minimal",
  ] as const
  const rawCompletion = raw.sound?.completionSound as string | undefined
  const completionSound = validCompletionSounds.includes(
    rawCompletion as (typeof validCompletionSounds)[number]
  )
    ? (rawCompletion as SoundSettings["completionSound"])
    : rawCompletion === "bell"
      ? "soft-bell"
      : rawCompletion === "soft"
        ? "minimal"
        : DEFAULT_SETTINGS.sound.completionSound

  const sound: SoundSettings = {
    enabled:
      typeof raw.sound?.enabled === "boolean"
        ? raw.sound.enabled
        : DEFAULT_SETTINGS.sound.enabled,
    completionSound,
    ambientSound:
      raw.sound?.ambientSound ?? DEFAULT_SETTINGS.sound.ambientSound,
    volume:
      typeof raw.sound?.volume === "number"
        ? Math.min(1, Math.max(0, raw.sound.volume))
        : DEFAULT_SETTINGS.sound.volume,
  }

  const rawCd = raw.countdownDuration
  const countdownDuration: CountdownDuration =
    rawCd &&
    typeof rawCd === "object" &&
    typeof rawCd.hours === "number" &&
    Number.isFinite(rawCd.hours) &&
    typeof rawCd.minutes === "number" &&
    Number.isFinite(rawCd.minutes) &&
    typeof rawCd.seconds === "number" &&
    Number.isFinite(rawCd.seconds)
      ? {
          hours: Math.min(99, Math.max(0, Math.floor(rawCd.hours))),
          minutes: Math.min(59, Math.max(0, Math.floor(rawCd.minutes))),
          seconds: Math.min(59, Math.max(0, Math.floor(rawCd.seconds))),
        }
      : DEFAULT_SETTINGS.countdownDuration

  const rawFilter = raw.backgroundFilter
  const clampNum = (v: unknown, min: number, max: number, fallback: number) =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.min(max, Math.max(min, v))
      : fallback

  const backgroundFilter: BackgroundFilterSettings = {
    blur: clampNum(rawFilter?.blur, 0, 24, DEFAULT_BACKGROUND_FILTER.blur),
    fog: clampNum(rawFilter?.fog, 0, 100, DEFAULT_BACKGROUND_FILTER.fog),
    dim: clampNum(rawFilter?.dim, 0, 80, DEFAULT_BACKGROUND_FILTER.dim),
    grayscale: clampNum(
      rawFilter?.grayscale,
      0,
      100,
      DEFAULT_BACKGROUND_FILTER.grayscale
    ),
    brightness: clampNum(
      rawFilter?.brightness,
      50,
      130,
      DEFAULT_BACKGROUND_FILTER.brightness
    ),
    contrast: clampNum(
      rawFilter?.contrast,
      60,
      140,
      DEFAULT_BACKGROUND_FILTER.contrast
    ),
    saturation: clampNum(
      rawFilter?.saturation,
      0,
      150,
      DEFAULT_BACKGROUND_FILTER.saturation
    ),
    sepia: clampNum(rawFilter?.sepia, 0, 100, DEFAULT_BACKGROUND_FILTER.sepia),
    hueRotate: clampNum(
      rawFilter?.hueRotate,
      -180,
      180,
      DEFAULT_BACKGROUND_FILTER.hueRotate
    ),
    vignette: clampNum(
      rawFilter?.vignette,
      0,
      100,
      DEFAULT_BACKGROUND_FILTER.vignette
    ),
    grain: clampNum(rawFilter?.grain, 0, 100, DEFAULT_BACKGROUND_FILTER.grain),
    themeTint: clampNum(
      rawFilter?.themeTint,
      0,
      60,
      DEFAULT_BACKGROUND_FILTER.themeTint
    ),
  }

  const rawRotation = raw.backgroundRotation as
    | Partial<BackgroundRotationSettings>
    | undefined
  const validRotationCategories = new Set<string>(
    BACKGROUND_CATEGORIES.map((c) => c.id)
  )
  const backgroundRotation: BackgroundRotationSettings = {
    mode:
      rawRotation?.mode === "auto" || rawRotation?.mode === "normal"
        ? rawRotation.mode
        : DEFAULT_BACKGROUND_ROTATION.mode,
    intervalSeconds: clampNum(
      rawRotation?.intervalSeconds,
      10,
      3600,
      DEFAULT_BACKGROUND_ROTATION.intervalSeconds
    ),
    order:
      rawRotation?.order === "sequential" || rawRotation?.order === "shuffle"
        ? rawRotation.order
        : DEFAULT_BACKGROUND_ROTATION.order,
    source:
      rawRotation?.source === "combined" ||
      rawRotation?.source === "images" ||
      rawRotation?.source === "videos" ||
      rawRotation?.source === "favorites"
        ? rawRotation.source
        : DEFAULT_BACKGROUND_ROTATION.source,
    category:
      typeof rawRotation?.category === "string" &&
      validRotationCategories.has(rawRotation.category)
        ? rawRotation.category
        : DEFAULT_BACKGROUND_ROTATION.category,
  }

  return {
    mode,
    pattern,
    backgroundId,
    favoriteBackgroundIds,
    backgroundRotation,
    backgroundFilter,
    sceneId: raw.sceneId ?? DEFAULT_SETTINGS.sceneId,
    theme,
    fontId,
    fontScale,
    fullscreenFontScale,
    reducedMotion: Boolean(raw.reducedMotion ?? false),
    rememberTimerState:
      typeof raw.rememberTimerState === "boolean"
        ? raw.rememberTimerState
        : DEFAULT_SETTINGS.rememberTimerState,
    notificationsEnabled: Boolean(raw.notificationsEnabled ?? false),
    dailyGoalMinutes,
    currentTask,
    countdownDuration,
    pomodoro: pomo,
    sound,
  }
}

export function readSettingsData(): FocuslySettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (raw !== null) {
      if (raw === cachedRaw) return cachedSettings
      const parsed = JSON.parse(raw) as Partial<SettingsStorage>
      if (parsed && parsed.version === 1 && parsed.data) {
        const sanitized = sanitizeSettings(parsed.data)
        cachedRaw = raw
        cachedSettings = sanitized
        return sanitized
      }
      return DEFAULT_SETTINGS
    }

    // One-time migration from legacy individual keys
    const migrated = sanitizeSettings({
      mode: readLegacyJson<TimerMode>("focusly:mode") ?? undefined,
      pattern: readLegacyJson<TimerPatternId>("focusly:pattern") ?? undefined,
      backgroundId:
        readLegacyJson<BackgroundId | null>("focusly:background") ?? undefined,
      sceneId: readLegacyJson<SceneId>("focusly:scene") ?? undefined,
      theme: readLegacyJson<ThemeId>("focusly:theme") ?? undefined,
      fontId: readLegacyJson<TimerFontId>("focusly:font") ?? undefined,
      fontScale: readLegacyJson<number>("focusly:font-scale") ?? undefined,
      fullscreenFontScale:
        readLegacyJson<number>("focusly:fullscreen-font-scale") ?? undefined,
      notificationsEnabled:
        readLegacyJson<boolean>("focusly:notifications") ?? undefined,
      countdownDuration:
        readLegacyJson<CountdownDuration>("focusly:countdown") ?? undefined,
      pomodoro:
        readLegacyJson<PomodoroSettings>("focusly:pomodoro") ?? undefined,
      sound: readLegacyJson<SoundSettings>("focusly:sound") ?? undefined,
    })

    writeSettingsData(migrated)
    return migrated
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function writeSettingsData(data: FocuslySettings): void {
  if (typeof window === "undefined") return
  try {
    const sanitized = sanitizeSettings(data)
    const payload: SettingsStorage = { version: 1, data: sanitized }
    const serialized = JSON.stringify(payload)
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, serialized)
    cachedRaw = serialized
    cachedSettings = sanitized
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT))
  } catch {
    // Ignore storage errors
  }
}

export function clearAllFocuslyData(): void {
  if (typeof window === "undefined") return
  try {
    Object.keys(window.localStorage)
      .filter((k) => k.startsWith("focusly:"))
      .forEach((k) => window.localStorage.removeItem(k))
    window.localStorage.setItem("focusly:analytics-seeded-30d", "true")
    cachedRaw = null
    cachedSettings = DEFAULT_SETTINGS
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT))
  } catch {
    // Ignore storage errors
  }
}

export function getSettingsServerSnapshot(): FocuslySettings {
  return DEFAULT_SETTINGS
}

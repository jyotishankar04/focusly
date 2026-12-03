import type { BackgroundId } from "@/lib/backgrounds"
import {
  DEFAULT_BACKGROUND_FILTER,
  type BackgroundFilterSettings,
} from "@/lib/settings-storage"
import type { AmbientSoundId, TimerMode } from "@/types/timer"

export interface FocusProfile {
  id: string
  name: string
  description: string
  mode: TimerMode
  backgroundId: BackgroundId | null
  backgroundFilter: BackgroundFilterSettings
  ambientSound: AmbientSoundId
}

export const FOCUS_PROFILES: FocusProfile[] = [
  {
    id: "rainy-cafe",
    name: "Rainy Cafe",
    description: "Warm amber cafe, gentle rain ambience & Pomodoro",
    mode: "pomodoro",
    backgroundId: "rainy-cafe-study-by-amber-light",
    backgroundFilter: {
      ...DEFAULT_BACKGROUND_FILTER,
      dim: 15,
      sepia: 20,
      vignette: 35,
    },
    ambientSound: "rain",
  },
  {
    id: "midnight-coding",
    name: "Midnight Coding",
    description: "Dark lo-fi desk, lo-fi hum & crisp vignette",
    mode: "pomodoro",
    backgroundId: "midnight-coding-by-the-rainy-window",
    backgroundFilter: {
      ...DEFAULT_BACKGROUND_FILTER,
      contrast: 108,
      dim: 20,
      vignette: 50,
    },
    ambientSound: "wind",
  },
  {
    id: "forest-mist",
    name: "Forest Mist",
    description: "Dreamy foggy forest, nature ambience & calm tones",
    mode: "countdown",
    backgroundId: "forest-mist",
    backgroundFilter: {
      ...DEFAULT_BACKGROUND_FILTER,
      blur: 4,
      fog: 35,
      saturation: 90,
    },
    ambientSound: "forest",
  },
  {
    id: "sakura-lofi",
    name: "Sakura Lo-Fi",
    description: "Live blossom bookstore scene with cafe chatter",
    mode: "pomodoro",
    backgroundId: "flower-bookstore-live",
    backgroundFilter: {
      ...DEFAULT_BACKGROUND_FILTER,
      dim: 15,
      vignette: 30,
    },
    ambientSound: "cafe",
  },
  {
    id: "minimal-flow",
    name: "Minimal Flow",
    description: "Monochrome matte backdrop, white noise & Stopwatch",
    mode: "stopwatch",
    backgroundId: "dusky-charcoal-wave-vignette",
    backgroundFilter: {
      ...DEFAULT_BACKGROUND_FILTER,
      grayscale: 100,
      contrast: 110,
      vignette: 45,
    },
    ambientSound: "brown-noise",
  },
]

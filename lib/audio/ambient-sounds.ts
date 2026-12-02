import type { AmbientSoundId, CompletionSoundId } from "@/types/timer"

export interface AmbientSoundMeta {
  id: Exclude<AmbientSoundId, "none">
  name: string
  src: string
}

export const AMBIENT_SOUND_LIBRARY: AmbientSoundMeta[] = [
  { id: "rain", name: "Rain", src: "/sounds/ambient/rain.mp3" },
  { id: "forest", name: "Forest", src: "/sounds/ambient/forest.mp3" },
  { id: "ocean", name: "Ocean", src: "/sounds/ambient/ocean.mp3" },
  { id: "fireplace", name: "Fireplace", src: "/sounds/ambient/fireplace.mp3" },
  { id: "cafe", name: "Cafe", src: "/sounds/ambient/cafe.mp3" },
  { id: "wind", name: "Wind", src: "/sounds/ambient/wind.mp3" },
  {
    id: "brown-noise",
    name: "Brown Noise",
    src: "/sounds/ambient/brown-noise.mp3",
  },
]

export const COMPLETION_SOUND_LIBRARY: Array<{
  id: CompletionSoundId
  name: string
}> = [
  { id: "off", name: "Off" },
  { id: "soft-bell", name: "Soft Bell" },
  { id: "chime", name: "Chime" },
  { id: "digital", name: "Digital" },
  { id: "minimal", name: "Minimal" },
]

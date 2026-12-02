import {
  AMBIENT_SOUND_LIBRARY,
  COMPLETION_SOUND_LIBRARY,
} from "@/lib/audio/ambient-sounds"

export { ambientAudioManager } from "@/lib/audio/AmbientAudioManager"
export { playCompletionSound } from "@/lib/audio/notification-sounds"
export { AMBIENT_SOUND_LIBRARY, COMPLETION_SOUND_LIBRARY }

export const COMPLETION_SOUNDS = COMPLETION_SOUND_LIBRARY
export const AMBIENT_SOUNDS = [
  { id: "none" as const, name: "Off" },
  ...AMBIENT_SOUND_LIBRARY.map(({ id, name }) => ({ id, name })),
]

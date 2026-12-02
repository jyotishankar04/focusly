"use client"

import * as React from "react"
import { ambientAudioManager } from "@/lib/audio/AmbientAudioManager"
import type { AmbientSoundId, SoundSettings } from "@/types/timer"

export function useAmbientSound(
  soundSettings: SoundSettings,
  onUpdateSound: (next: SoundSettings) => void
) {
  const [rawIsPlaying, setRawIsPlaying] = React.useState<boolean>(() =>
    ambientAudioManager.getIsPlaying()
  )
  const [rawPreviewingId, setRawPreviewingId] =
    React.useState<AmbientSoundId | null>(null)

  const isPlaying = soundSettings.enabled && rawIsPlaying
  const previewingId = soundSettings.enabled ? rawPreviewingId : null

  // Keep external audio engine volume/mute synced without auto-starting on load
  React.useEffect(() => {
    ambientAudioManager.setVolume(
      soundSettings.enabled ? soundSettings.volume : 0
    )
    if (!soundSettings.enabled && ambientAudioManager.getIsPlaying()) {
      ambientAudioManager.pause()
    }
  }, [soundSettings.enabled, soundSettings.volume])

  const selectSound = React.useCallback(
    (ambientSound: AmbientSoundId) => {
      setRawPreviewingId(null)
      onUpdateSound({ ...soundSettings, ambientSound })
      if (ambientSound === "none") {
        ambientAudioManager.stop()
        setRawIsPlaying(false)
      } else if (soundSettings.enabled) {
        ambientAudioManager.setSound(ambientSound, soundSettings.volume)
        setRawIsPlaying(true)
      }
    },
    [onUpdateSound, soundSettings]
  )

  const togglePlay = React.useCallback(() => {
    if (soundSettings.ambientSound === "none") return
    setRawPreviewingId(null)
    if (isPlaying) {
      ambientAudioManager.pause()
      setRawIsPlaying(false)
    } else {
      ambientAudioManager.play(soundSettings.ambientSound, soundSettings.volume)
      setRawIsPlaying(true)
    }
  }, [isPlaying, soundSettings.ambientSound, soundSettings.volume])

  const setVolume = React.useCallback(
    (volume: number) => {
      const clamped = Math.min(1, Math.max(0, volume))
      ambientAudioManager.setVolume(soundSettings.enabled ? clamped : 0)
      onUpdateSound({ ...soundSettings, volume: clamped })
    },
    [onUpdateSound, soundSettings]
  )

  const togglePreview = React.useCallback(
    (soundId: AmbientSoundId) => {
      if (soundId === "none") return
      if (previewingId === soundId) {
        ambientAudioManager.pause()
        setRawPreviewingId(null)
        setRawIsPlaying(false)
      } else {
        ambientAudioManager.setSound(soundId, soundSettings.volume)
        setRawPreviewingId(soundId)
        setRawIsPlaying(true)
      }
    },
    [previewingId, soundSettings.volume]
  )

  return {
    isPlaying,
    previewingId,
    selectSound,
    togglePlay,
    setVolume,
    togglePreview,
  }
}

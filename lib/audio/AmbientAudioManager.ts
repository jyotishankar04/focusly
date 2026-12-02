import { getSharedAudioContext } from "@/lib/audio/notification-sounds"
import type { AmbientSoundId } from "@/types/timer"

type ActiveAmbientId = Exclude<AmbientSoundId, "none">

/**
 * Centralized singleton managing a single active ambient audio stream.
 * Never auto-plays on page load; starts only after explicit user interaction.
 */
class AmbientAudioManager {
  private source: AudioBufferSourceNode | null = null
  private gainNode: GainNode | null = null
  private lfo: OscillatorNode | null = null
  private currentSound: ActiveAmbientId | null = null
  private isPlayingState = false
  private volume = 0.7

  getIsPlaying(): boolean {
    return this.isPlayingState
  }

  getCurrentSound(): ActiveAmbientId | null {
    return this.currentSound
  }

  setVolume(nextVolume: number): void {
    this.volume = Math.min(1, Math.max(0, nextVolume))
    const ctx = getSharedAudioContext()
    if (this.gainNode && ctx) {
      this.gainNode.gain.setTargetAtTime(
        this.volume * 0.25,
        ctx.currentTime,
        0.06
      )
    }
  }

  setSound(soundId: AmbientSoundId, volume?: number): void {
    if (volume !== undefined) {
      this.volume = Math.min(1, Math.max(0, volume))
    }
    if (soundId === "none") {
      this.stop()
      return
    }
    if (this.currentSound === soundId && this.isPlayingState) {
      this.setVolume(this.volume)
      return
    }
    this.startProceduralLoop(soundId)
  }

  play(soundId?: AmbientSoundId, volume?: number): void {
    const target = soundId && soundId !== "none" ? soundId : this.currentSound
    if (!target) return
    this.setSound(target, volume)
  }

  pause(): void {
    this.stopNodes()
    this.isPlayingState = false
  }

  stop(): void {
    this.stopNodes()
    this.currentSound = null
    this.isPlayingState = false
  }

  toggle(soundId: AmbientSoundId, volume: number): boolean {
    if (this.isPlayingState) {
      this.pause()
      return false
    }
    if (soundId === "none") return false
    this.setSound(soundId, volume)
    return true
  }

  private startProceduralLoop(soundId: ActiveAmbientId): void {
    this.stopNodes()

    try {
      const ctx = getSharedAudioContext()
      if (!ctx) return

      const bufferSize = ctx.sampleRate * 4
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)

      let lastOut = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        if (soundId === "brown-noise" || soundId === "ocean") {
          lastOut = (lastOut + 0.02 * white) / 1.02
          data[i] = lastOut * 3.2
        } else if (soundId === "fireplace") {
          lastOut = (lastOut + 0.03 * white) / 1.03
          const crackle =
            Math.random() > 0.9985 ? (Math.random() * 2 - 1) * 0.9 : 0
          data[i] = lastOut * 2.4 + crackle
        } else {
          data[i] = white * 0.5
        }
      }

      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true

      const filter = ctx.createBiquadFilter()
      if (soundId === "rain") {
        filter.type = "bandpass"
        filter.frequency.value = 1100
        filter.Q.value = 0.6
      } else if (soundId === "forest") {
        filter.type = "lowpass"
        filter.frequency.value = 520
      } else if (soundId === "ocean") {
        filter.type = "lowpass"
        filter.frequency.value = 400
      } else if (soundId === "fireplace") {
        filter.type = "lowpass"
        filter.frequency.value = 680
      } else if (soundId === "wind") {
        filter.type = "bandpass"
        filter.frequency.value = 440
        filter.Q.value = 1.4
      } else if (soundId === "cafe") {
        filter.type = "bandpass"
        filter.frequency.value = 650
        filter.Q.value = 0.45
      } else {
        filter.type = "lowpass"
        filter.frequency.value = 280
      }

      const gainNode = ctx.createGain()
      gainNode.gain.value = this.volume * 0.25

      if (soundId === "ocean" || soundId === "forest" || soundId === "wind") {
        const lfo = ctx.createOscillator()
        const lfoGain = ctx.createGain()
        lfo.frequency.value =
          soundId === "ocean" ? 0.14 : soundId === "wind" ? 0.11 : 0.08
        lfoGain.gain.value = 0.08
        lfo.connect(lfoGain)
        lfoGain.connect(gainNode.gain)
        lfo.start()
        this.lfo = lfo
      }

      source.connect(filter)
      filter.connect(gainNode)
      gainNode.connect(ctx.destination)
      source.start()

      this.source = source
      this.gainNode = gainNode
      this.currentSound = soundId
      this.isPlayingState = true
    } catch {
      this.stopNodes()
      this.isPlayingState = false
    }
  }

  private stopNodes(): void {
    try {
      this.source?.stop()
      this.lfo?.stop()
    } catch {
      // Ignore already-stopped nodes
    }
    this.source?.disconnect()
    this.gainNode?.disconnect()
    this.lfo?.disconnect()
    this.source = null
    this.gainNode = null
    this.lfo = null
  }
}

export const ambientAudioManager = new AmbientAudioManager()

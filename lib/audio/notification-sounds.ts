import type { CompletionSoundId } from "@/types/timer"

let sharedCtx: AudioContext | null = null

export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctx) return null
  if (!sharedCtx) {
    sharedCtx = new Ctx()
  }
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume().catch(() => {})
  }
  return sharedCtx
}

/** Play a completion chime independent of ambient audio. */
export function playCompletionSound(
  soundId: CompletionSoundId,
  volume: number = 0.7
): void {
  if (soundId === "off" || volume <= 0) return
  try {
    const ctx = getSharedAudioContext()
    if (!ctx) return

    const now = ctx.currentTime
    const master = ctx.createGain()
    master.gain.setValueAtTime(Math.min(1, Math.max(0, volume)) * 0.35, now)
    master.connect(ctx.destination)

    const profiles: Record<
      Exclude<CompletionSoundId, "off">,
      { notes: number[]; type: OscillatorType; duration: number; step: number }
    > = {
      "soft-bell": {
        notes: [659.25, 987.77],
        type: "sine",
        duration: 1.5,
        step: 0.16,
      },
      chime: {
        notes: [523.25, 659.25, 783.99],
        type: "sine",
        duration: 1.3,
        step: 0.14,
      },
      digital: {
        notes: [880, 880, 1174.66],
        type: "triangle",
        duration: 0.28,
        step: 0.18,
      },
      minimal: {
        notes: [440],
        type: "sine",
        duration: 0.9,
        step: 0,
      },
    }

    const profile = profiles[soundId] ?? profiles.chime
    profile.notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const start = now + idx * profile.step

      osc.type = profile.type
      osc.frequency.setValueAtTime(freq, start)

      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(1 / (idx + 1), start + 0.025)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + profile.duration)

      osc.connect(gain)
      gain.connect(master)
      osc.start(start)
      osc.stop(start + profile.duration + 0.05)
    })
  } catch {
    // Never let audio playback failure crash the timer
  }
}

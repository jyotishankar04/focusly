export type TimerMode = "pomodoro" | "countdown" | "stopwatch"

export type TimerStatus = "idle" | "running" | "paused" | "completed"

export type TimerPatternId =
  | "ring"
  | "box"
  | "glass"
  | "minimal"
  | "flip"
  | "dumbbell"

export type TimerFontId = "sans" | "mono" | "grotesk" | "serif" | "rounded"

export type PomodoroPhase = "focus" | "short-break" | "long-break"

export interface PomodoroSettings {
  focusMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  sessionsBeforeLongBreak: number
  autoStartBreak: boolean
  autoStartFocus: boolean
}

export interface CountdownDuration {
  hours: number
  minutes: number
  seconds: number
}

export type CompletionSoundId =
  | "off"
  | "soft-bell"
  | "chime"
  | "digital"
  | "minimal"

export type AmbientSoundId =
  | "none"
  | "rain"
  | "ocean"
  | "fireplace"
  | "forest"
  | "cafe"
  | "wind"
  | "brown-noise"

export interface SoundSettings {
  enabled: boolean
  completionSound: CompletionSoundId
  ambientSound: AmbientSoundId
  volume: number
}

export interface TimerPatternProps {
  formattedTime: string
  hours: string
  minutes: string
  seconds: string
  showHours: boolean
  progress: number
  mode: TimerMode
  status: TimerStatus
  phaseLabel: string
  sessionLabel?: string
  isFullscreen?: boolean
  children?: React.ReactNode
}

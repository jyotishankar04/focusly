import type { TimerPatternId } from "@/types/timer"

export interface TimerPatternMeta {
  id: TimerPatternId
  name: string
  description: string
}

export const TIMER_PATTERNS: TimerPatternMeta[] = [
  {
    id: "ring",
    name: "Ring",
    description: "Circular progress ring around the timer",
  },
  {
    id: "box",
    name: "Box",
    description: "Minimal rounded frame with subtle border",
  },
  {
    id: "glass",
    name: "Glass",
    description: "Frosted translucent glassmorphism card",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Pure typography with no container",
  },
  {
    id: "flip",
    name: "Flip",
    description: "Split-flap digital clock cards",
  },
  {
    id: "dumbbell",
    name: "Dumbbell",
    description: "Bracketed horizontal progress layout",
  },
]

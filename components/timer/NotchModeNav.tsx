"use client"

import * as React from "react"
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion"
import { cn } from "@/lib/utils"
import type { TimerMode } from "@/types/timer"

const MODE_OPTIONS: Array<{ id: TimerMode; label: string }> = [
  { id: "pomodoro", label: "Pomodoro" },
  { id: "countdown", label: "Countdown" },
  { id: "stopwatch", label: "Stopwatch" },
]

// Ring geometry matching beUI ContextMeter (16px icon with 2px stroke)
const RING = 16
const STROKE = 2.25
const R = (RING - STROKE) / 2

type MeterLevel = "normal" | "warning" | "danger"

interface NotchModeNavProps {
  mode: TimerMode
  isRunning?: boolean
  isActive?: boolean
  remainingProgress?: number
  formattedRemaining?: string
  compact?: boolean
  onSelectMode: (mode: TimerMode) => void
}

function MeterRing({
  progress,
  level,
  isRunning,
}: {
  progress: MotionValue<number>
  level: MeterLevel
  isRunning: boolean
}) {
  // Hide round-cap dot when progress is effectively zero
  const arcOpacity = useTransform(progress, (value) => (value > 0.005 ? 1 : 0))

  const strokeColor =
    level === "danger"
      ? "#ef4444"
      : level === "warning"
        ? "#f59e0b"
        : "var(--timer-accent)"

  return (
    <svg
      width={RING}
      height={RING}
      viewBox={`0 0 ${RING} ${RING}`}
      aria-hidden="true"
      className={cn(
        "shrink-0 -rotate-90 transition-opacity duration-200",
        isRunning ? "opacity-100" : "opacity-80"
      )}
      style={{ color: strokeColor }}
    >
      <circle
        cx={RING / 2}
        cy={RING / 2}
        r={R}
        fill="none"
        stroke="currentColor"
        strokeWidth={STROKE}
        className="opacity-20"
      />
      <motion.circle
        cx={RING / 2}
        cy={RING / 2}
        r={R}
        fill="none"
        stroke="currentColor"
        strokeWidth={STROKE}
        strokeLinecap="round"
        style={{ pathLength: progress, opacity: arcOpacity }}
      />
    </svg>
  )
}

export function NotchModeNav({
  mode,
  isRunning = false,
  isActive = false,
  remainingProgress = 1,
  formattedRemaining,
  compact = false,
  onSelectMode,
}: NotchModeNavProps) {
  const [expanded, setExpanded] = React.useState(false)
  const navRef = React.useRef<HTMLElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const clampedProgress = Math.max(0, Math.min(1, remainingProgress))
  const progressMV = useMotionValue(clampedProgress)

  React.useEffect(() => {
    if (prefersReducedMotion) {
      progressMV.set(clampedProgress)
      return
    }
    const controls = animate(progressMV, clampedProgress, {
      type: "spring",
      duration: 0.55,
      bounce: 0.12,
    })
    return () => controls.stop()
  }, [clampedProgress, prefersReducedMotion, progressMV])

  const activeOption =
    MODE_OPTIONS.find((option) => option.id === mode) ?? MODE_OPTIONS[0]

  const meterLevel: MeterLevel =
    mode === "stopwatch" || !isActive
      ? "normal"
      : clampedProgress <= 0.05
        ? "danger"
        : clampedProgress <= 0.2
          ? "warning"
          : "normal"

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    if (!navRef.current?.contains(e.relatedTarget as Node | null)) {
      setExpanded(false)
    }
  }

  return (
    <motion.nav
      ref={navRef}
      layout
      aria-label="Timer mode"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={handleBlur}
      transition={{
        layout: { type: "spring", stiffness: 420, damping: 32 },
      }}
      className={cn(
        "relative inline-flex items-center overflow-hidden rounded-full border border-white/12 bg-[#09090d]/92 text-white backdrop-blur-2xl shadow-[0_10px_28px_-6px_rgba(0,0,0,0.6)]",
        compact ? "h-9 px-2 py-1" : "h-10 px-2.5 py-1"
      )}
    >
      {/* ContextMeter-style circular remaining progress ring when timer is active */}
      <motion.div
        layout="position"
        className={cn(
          "flex shrink-0 items-center",
          expanded ? "mr-1.5" : "mr-2"
        )}
      >
        {isActive ? (
          <MeterRing
            progress={progressMV}
            level={meterLevel}
            isRunning={isRunning}
          />
        ) : (
          <span
            aria-hidden="true"
            className="ml-0.5 size-1.5 shrink-0 rounded-full bg-white/45"
          />
        )}
      </motion.div>

      <AnimatePresence mode="popLayout" initial={false}>
        {expanded ? (
          <motion.div
            key="expanded"
            role="tablist"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="relative flex items-center gap-0.5"
          >
            {MODE_OPTIONS.map((option) => {
              const active = mode === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onSelectMode(option.id)
                    if (compact) setExpanded(false)
                  }}
                  className={cn(
                    "relative z-10 cursor-pointer rounded-full font-medium whitespace-nowrap transition-colors duration-200 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60",
                    compact ? "px-3 py-1 text-xs" : "px-3.5 py-1 text-[13px]",
                    active ? "text-white" : "text-white/55 hover:text-white/85"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={
                        compact
                          ? "island-active-pill-mobile"
                          : "island-active-pill"
                      }
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-white/16 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                    />
                  )}
                  {option.label}
                </button>
              )
            })}
          </motion.div>
        ) : (
          <motion.button
            key="collapsed"
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={() => setExpanded(true)}
            aria-expanded={false}
            aria-label={`Current mode: ${activeOption.label}. Hover or click to switch mode.`}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 pr-1 font-medium whitespace-nowrap text-white select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60",
              compact ? "text-xs" : "text-[13px]"
            )}
          >
            <span>{activeOption.label}</span>
            {isActive && formattedRemaining && (
              <span className="font-mono text-[11px] text-white/65 tabular-nums">
                {formattedRemaining}
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

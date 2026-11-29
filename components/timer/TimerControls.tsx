"use client"

import { Pause, Play, RotateCcw, SkipForward } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import type { TimerStatus } from "@/types/timer"

interface TimerControlsProps {
  status: TimerStatus
  onToggle: () => void
  onReset: () => void
  onSkip?: () => void
  visible?: boolean
  disabled?: boolean
  isFullscreen?: boolean
}

export function TimerControls({
  status,
  onToggle,
  onReset,
  onSkip,
  visible = true,
  disabled = false,
  isFullscreen = false,
}: TimerControlsProps) {
  const isRunning = status === "running"

  const playPauseButton = (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            onClick={onToggle}
            disabled={disabled}
            aria-label={isRunning ? "Pause timer" : "Start timer"}
            className="h-12 min-w-20 rounded-full px-6 shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] motion-reduce:transform-none"
            style={{
              backgroundColor: "var(--timer-accent-tip)",
              color: "var(--timer-accent-fg)",
            }}
          />
        }
      >
        {isRunning ? (
          <Pause className="fill-current" />
        ) : (
          <Play className="translate-x-0.5 fill-current" />
        )}
      </TooltipTrigger>
      <TooltipContent>{isRunning ? "Pause (Space)" : "Start (Space)"}</TooltipContent>
    </Tooltip>
  )

  const resetButton = (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            onClick={onReset}
            aria-label="Reset timer"
            className="size-12 rounded-full border backdrop-blur-sm transition-transform hover:scale-[1.04] active:scale-[0.98] motion-reduce:transform-none"
            style={{
              backgroundColor: "var(--timer-pill-bg)",
              borderColor: "var(--timer-border)",
              color: "var(--timer-fg)",
            }}
          />
        }
      >
        <RotateCcw />
      </TooltipTrigger>
      <TooltipContent>Reset (R)</TooltipContent>
    </Tooltip>
  )

  const skipButton = onSkip ? (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            onClick={onSkip}
            aria-label="Skip phase"
            className="size-12 rounded-full border backdrop-blur-sm transition-transform hover:scale-[1.04] active:scale-[0.98] motion-reduce:transform-none"
            style={{
              backgroundColor: "var(--timer-pill-bg)",
              borderColor: "var(--timer-border)",
              color: "var(--timer-fg)",
            }}
          />
        }
      >
        <SkipForward />
      </TooltipTrigger>
      <TooltipContent>Skip phase</TooltipContent>
    </Tooltip>
  ) : null

  return (
    <div
      className={cn(
        "flex items-center justify-center gap-3 transition-opacity duration-300 motion-reduce:transition-none",
        !visible && "pointer-events-none opacity-0"
      )}
    >
      {isFullscreen ? (
        <>
          {resetButton}
          {playPauseButton}
          {skipButton}
        </>
      ) : (
        <>
          {playPauseButton}
          {resetButton}
          {skipButton}
        </>
      )}
    </div>
  )
}

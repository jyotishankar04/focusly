"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import * as React from "react"
import {
  BarChart3,
  CheckCircle2,
  Command as CommandIcon,
  HelpCircle,
  Keyboard,
  Maximize2,
  Minimize2,
  Pencil,
  PictureInPicture2,
  Settings,
  Type,
  X,
} from "lucide-react"
import { AmbientSound } from "@/components/ambient/AmbientSound"
import { BackgroundSelector } from "@/components/background/BackgroundSelector"
import { ThemeProvider } from "@/components/theme/ThemeProvider"
import { CountdownTimer } from "@/components/timer/CountdownTimer"
import { NotchModeNav } from "@/components/timer/NotchModeNav"
import { PomodoroTimer } from "@/components/timer/PomodoroTimer"
import { Stopwatch } from "@/components/timer/Stopwatch"

const CustomizationDrawer = dynamic(
  () =>
    import("@/components/customization/CustomizationDrawer").then(
      (m) => m.CustomizationDrawer
    ),
  { ssr: false }
)

const KeyboardShortcutsDialog = dynamic(
  () =>
    import("@/components/timer/KeyboardShortcutsDialog").then(
      (m) => m.KeyboardShortcutsDialog
    ),
  { ssr: false }
)

const CommandPalette = dynamic(
  () =>
    import("@/components/timer/CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
)
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Slider } from "@/components/ui/slider"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useFullscreen } from "@/hooks/useFullscreen"
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts"
import { usePictureInPictureTimer } from "@/hooks/usePictureInPictureTimer"
import { usePomodoro } from "@/hooks/usePomodoro"
import { useSessionManager } from "@/hooks/useSessionManager"
import { useSettings } from "@/hooks/useSettings"
import { useTimer } from "@/hooks/useTimer"
import {
  FONT_SCALE_STEP,
  FULLSCREEN_FONT_SCALE_MAX,
  FULLSCREEN_FONT_SCALE_MIN,
} from "@/lib/fonts"
import { sendTimerNotification } from "@/lib/notifications"
import { backgrounds, getBackgroundPool } from "@/lib/backgrounds"
import { useCustomBackgrounds } from "@/lib/custom-backgrounds"
import type { FocusProfile } from "@/lib/focus-profiles"
import { DEFAULT_SETTINGS } from "@/lib/settings-storage"
import { playCompletionSound } from "@/lib/sounds"
import { durationToMs, msToTimeParts } from "@/lib/timer-engine"
import { cn } from "@/lib/utils"
import type { TimerMode } from "@/types/timer"

export function Timer() {
  const { settings, updateSettings } = useSettings()
  const {
    mode,
    pattern,
    theme: themeId,
    sceneId,
    backgroundId,
    favoriteBackgroundIds,
    backgroundRotation,
    backgroundFilter,
    currentTask,
    fontId,
    fontScale,
    fullscreenFontScale,
    reducedMotion,
    pomodoro: normalizedPomodoro,
    countdownDuration,
    sound: soundSettings,
    notificationsEnabled,
    rememberTimerState,
  } = settings

  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [scenePopoverOpen, setScenePopoverOpen] = React.useState(false)
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false)
  const [commandOpen, setCommandOpen] = React.useState(false)
  const [editingTask, setEditingTask] = React.useState(false)
  const [taskDraft, setTaskDraft] = React.useState(currentTask)
  const [fullscreenFontOpen, setFullscreenFontOpen] = React.useState(false)
  const [completionPrompt, setCompletionPrompt] = React.useState<{
    title: string
    description: string
    actionLabel?: string
    onAction?: () => void
    skipLabel?: string
    onSkip?: () => void
  } | null>(null)
  const [announcement, setAnnouncement] = React.useState("")

  const customBackgrounds = useCustomBackgrounds()

  const soundRef = React.useRef(soundSettings)
  React.useEffect(() => {
    soundRef.current = soundSettings
  }, [soundSettings])

  const backgroundIdRef = React.useRef(backgroundId)
  React.useEffect(() => {
    backgroundIdRef.current = backgroundId
  }, [backgroundId])

  React.useEffect(() => {
    if (backgroundRotation.mode !== "auto") return

    const filteredPool = getBackgroundPool(
      backgroundRotation.source,
      backgroundRotation.category,
      favoriteBackgroundIds,
      customBackgrounds
    )
    const activePool = filteredPool.length > 0 ? filteredPool : backgrounds
    const intervalMs = Math.max(10, backgroundRotation.intervalSeconds) * 1000

    const id = window.setInterval(() => {
      const currentId = backgroundIdRef.current
      if (backgroundRotation.order === "sequential") {
        const currentIdx = activePool.findIndex((b) => b.id === currentId)
        const nextIdx =
          currentIdx === -1 ? 0 : (currentIdx + 1) % activePool.length
        const next = activePool[nextIdx]
        if (next) updateSettings({ backgroundId: next.id })
      } else {
        const candidates = activePool.filter((b) => b.id !== currentId)
        const pool = candidates.length > 0 ? candidates : activePool
        const random = pool[Math.floor(Math.random() * pool.length)]
        if (random) updateSettings({ backgroundId: random.id })
      }
    }, intervalMs)

    return () => window.clearInterval(id)
  }, [
    backgroundRotation.mode,
    backgroundRotation.intervalSeconds,
    backgroundRotation.order,
    backgroundRotation.source,
    backgroundRotation.category,
    customBackgrounds,
    favoriteBackgroundIds,
    updateSettings,
  ])

  const {
    beginSession: beginTracking,
    pauseSession: pauseTracking,
    resumeSession: resumeTracking,
    finishSession: finishTracking,
  } = useSessionManager(rememberTimerState)

  const notifyCompletion = React.useCallback(
    (title: string, description: string) => {
      const s = soundRef.current
      if (s.enabled) {
        playCompletionSound(s.completionSound, s.volume)
      }
      if (notificationsEnabled) {
        sendTimerNotification(title, description)
      }
      setAnnouncement(`${title}. ${description}`)
    },
    [notificationsEnabled]
  )

  const pomodoro = usePomodoro({
    settings: normalizedPomodoro,
    rememberState: rememberTimerState,
    onPhaseComplete: (completedPhase, nextPhase) => {
      const actualSeconds = finishTracking(true)
      const focusedMins = Math.max(1, Math.round(actualSeconds / 60))

      const willAutoStart =
        completedPhase === "focus"
          ? normalizedPomodoro.autoStartBreak
          : normalizedPomodoro.autoStartFocus

      if (willAutoStart) {
        beginTracking(nextPhase === "focus" ? "focus" : "break", "pomodoro")
      }

      const title =
        completedPhase === "focus"
          ? "Focus Complete"
          : completedPhase === "long-break"
            ? "Long Break Complete"
            : "Short Break Complete"
      const description =
        completedPhase === "focus"
          ? `${focusedMins} ${focusedMins === 1 ? "minute" : "minutes"} focused · Session ${pomodoro.currentSession} of ${pomodoro.totalSessions}`
          : "Break complete. Ready to focus?"

      notifyCompletion(title, description)

      if (!willAutoStart) {
        const nextLabel =
          nextPhase === "focus"
            ? "Start Focus →"
            : nextPhase === "long-break"
              ? "Start Long Break →"
              : "Start Break →"
        setCompletionPrompt({
          title,
          description,
          actionLabel: nextLabel,
          onAction: () => {
            beginTracking(nextPhase === "focus" ? "focus" : "break", "pomodoro")
            pomodoro.start()
            setCompletionPrompt(null)
          },
          skipLabel: completedPhase === "focus" ? "Skip Break" : undefined,
          onSkip:
            completedPhase === "focus"
              ? () => {
                  pomodoro.skipPhase()
                  setCompletionPrompt(null)
                }
              : undefined,
        })
      }
    },
  })

  const countdownMs = durationToMs(countdownDuration)
  const countdown = useTimer({
    direction: "down",
    initialDurationMs: countdownMs,
    persistKey: "countdown",
    rememberState: rememberTimerState,
    onComplete: () => {
      finishTracking(true)
      notifyCompletion("Countdown Complete", "Your countdown timer has finished.")
      setCompletionPrompt({
        title: "Countdown Complete",
        description: "Your countdown timer has finished.",
        actionLabel: "Restart",
        onAction: () => {
          countdown.reset(countdownMs)
          beginTracking("focus", "countdown")
          countdown.start(countdownMs)
          setCompletionPrompt(null)
        },
      })
    },
  })

  React.useEffect(() => {
    if (countdown.status === "idle") {
      countdown.setDuration(countdownMs)
    }
  }, [countdown, countdownMs])

  const stopwatch = useTimer({
    direction: "up",
    persistKey: "stopwatch",
    rememberState: rememberTimerState,
  })

  const { isFullscreen, controlsVisible, toggleFullscreen, exitFullscreen } =
    useFullscreen(
      shortcutsOpen ||
        drawerOpen ||
        scenePopoverOpen ||
        fullscreenFontOpen ||
        commandOpen ||
        editingTask
    )

  const handleTogglePlayPause = React.useCallback(() => {
    if (mode === "pomodoro") {
      if (pomodoro.status === "running") {
        pauseTracking()
      } else if (pomodoro.status === "paused") {
        resumeTracking()
      } else {
        beginTracking(
          pomodoro.phase === "focus" ? "focus" : "break",
          "pomodoro",
          currentTask
        )
      }
      pomodoro.toggle()
    } else if (mode === "countdown") {
      if (countdown.status === "running") {
        pauseTracking()
      } else if (countdown.status === "paused") {
        resumeTracking()
      } else {
        beginTracking("focus", "countdown", currentTask)
      }
      countdown.toggle()
    } else {
      if (stopwatch.status === "running") {
        pauseTracking()
      } else if (stopwatch.status === "paused") {
        resumeTracking()
      } else {
        beginTracking("focus", "stopwatch", currentTask)
      }
      stopwatch.toggle()
    }
  }, [
    beginTracking,
    countdown,
    currentTask,
    mode,
    pauseTracking,
    pomodoro,
    resumeTracking,
    stopwatch,
  ])

  const handleToggleFavorite = React.useCallback(
    (id: string) => {
      const exists = favoriteBackgroundIds.includes(id)
      updateSettings({
        favoriteBackgroundIds: exists
          ? favoriteBackgroundIds.filter((item) => item !== id)
          : [id, ...favoriteBackgroundIds],
      })
    },
    [favoriteBackgroundIds, updateSettings]
  )

  const handleApplyProfile = React.useCallback(
    (profile: FocusProfile) => {
      updateSettings({
        mode: profile.mode,
        backgroundId: profile.backgroundId,
        backgroundFilter: profile.backgroundFilter,
        sound: {
          ...soundSettings,
          ambientSound: profile.ambientSound,
        },
      })
    },
    [soundSettings, updateSettings]
  )

  const handleReset = React.useCallback(() => {
    if (mode === "pomodoro") {
      if (pomodoro.status === "running" || pomodoro.status === "paused") {
        finishTracking(false)
      }
      pomodoro.reset()
    } else if (mode === "countdown") {
      if (countdown.status === "running" || countdown.status === "paused") {
        finishTracking(false)
      }
      countdown.reset(countdownMs)
    } else {
      if (stopwatch.status === "running" || stopwatch.status === "paused") {
        finishTracking(stopwatch.displayMs >= 1000)
      }
      stopwatch.reset()
    }
  }, [countdown, countdownMs, finishTracking, mode, pomodoro, stopwatch])

  const handleSelectMode = React.useCallback(
    (nextMode: TimerMode) => {
      if (nextMode === mode) return
      if (mode === "pomodoro" && pomodoro.status === "running") {
        pauseTracking()
        pomodoro.pause()
      } else if (mode === "countdown" && countdown.status === "running") {
        pauseTracking()
        countdown.pause()
      } else if (mode === "stopwatch" && stopwatch.status === "running") {
        pauseTracking()
        stopwatch.pause()
      }
      updateSettings({ mode: nextMode })
    },
    [
      countdown,
      mode,
      pauseTracking,
      pomodoro,
      stopwatch,
      updateSettings,
    ]
  )

  useKeyboardShortcuts({
    onTogglePlayPause: handleTogglePlayPause,
    onReset: handleReset,
    onToggleFullscreen: toggleFullscreen,
    onSelectMode: handleSelectMode,
    onOpenThemeSelector: () => setScenePopoverOpen((prev) => !prev),
    onEscape: () => {
      if (fullscreenFontOpen) {
        setFullscreenFontOpen(false)
      } else if (shortcutsOpen) {
        setShortcutsOpen(false)
      } else if (drawerOpen) {
        setDrawerOpen(false)
      } else if (scenePopoverOpen) {
        setScenePopoverOpen(false)
      } else if (isFullscreen) {
        void exitFullscreen()
      }
    },
  })

  const activeStatus =
    mode === "pomodoro"
      ? pomodoro.status
      : mode === "countdown"
        ? countdown.status
        : stopwatch.status
  const isMeterActive = activeStatus === "running" || activeStatus === "paused"
  const isMeterRunning = activeStatus === "running"
  const activeDisplayMs =
    mode === "pomodoro"
      ? pomodoro.displayMs
      : mode === "countdown"
        ? countdown.displayMs
        : stopwatch.displayMs
  const remainingProgress =
    mode === "pomodoro"
      ? Math.max(0, Math.min(1, 1 - pomodoro.progress))
      : mode === "countdown"
        ? countdownMs > 0
          ? Math.max(0, Math.min(1, countdown.displayMs / countdownMs))
          : 0
        : (stopwatch.displayMs % 60_000) / 60_000
  const formattedRemaining = isMeterActive
    ? msToTimeParts(activeDisplayMs, mode).formatted
    : undefined

  const pipPhaseLabel =
    mode === "pomodoro"
      ? pomodoro.phase === "focus"
        ? `Focus · ${pomodoro.currentSession}/${pomodoro.totalSessions}`
        : pomodoro.phase === "short-break"
          ? "Short Break"
          : "Long Break"
      : mode === "countdown"
        ? "Countdown"
        : "Stopwatch"

  const pipProgress =
    mode === "pomodoro"
      ? pomodoro.progress
      : mode === "countdown"
        ? countdownMs > 0
          ? 1 - countdown.displayMs / countdownMs
          : 0
        : (stopwatch.displayMs % 60_000) / 60_000

  const pip = usePictureInPictureTimer({
    formattedTime: msToTimeParts(activeDisplayMs, mode).formatted,
    mode,
    phaseLabel: pipPhaseLabel,
    status: activeStatus,
    progress: pipProgress,
    task: currentTask,
    onToggle: handleTogglePlayPause,
    onReset: handleReset,
  })

  return (
    <ThemeProvider
      themeId={themeId}
      sceneId={sceneId}
      backgroundId={backgroundId}
      backgroundFilter={backgroundFilter}
      fontId={fontId}
      fontScale={fontScale}
      fullscreenFontScale={fullscreenFontScale}
      reducedMotion={reducedMotion}
      isFullscreen={isFullscreen}
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Fullscreen Minimal Floating Chrome */}
      {isFullscreen && (
        <div
          className={cn(
            "fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4 transition-all duration-500 ease-out motion-reduce:transition-none sm:px-8 sm:py-6",
            !controlsVisible && "pointer-events-none -translate-y-1 opacity-0"
          )}
        >
          <Button
            type="button"
            variant="ghost"
            onClick={() => void exitFullscreen()}
            aria-label="Exit fullscreen"
            className="min-h-11 gap-2.5 rounded-full border px-3.5 text-xs font-medium backdrop-blur-md transition-opacity hover:opacity-100 sm:text-sm"
            style={{
              backgroundColor: "var(--timer-pill-bg)",
              borderColor: "var(--timer-border)",
              color: "var(--timer-fg)",
            }}
          >
            <kbd className="rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[11px] leading-none">
              Esc
            </kbd>
            <span>Exit Fullscreen</span>
          </Button>

          <div className="flex items-center gap-2">
            <Popover
              open={fullscreenFontOpen}
              onOpenChange={setFullscreenFontOpen}
            >
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Adjust fullscreen font size"
                    className="size-11 rounded-full border backdrop-blur-md"
                    style={{
                      backgroundColor: "var(--timer-pill-bg)",
                      borderColor: "var(--timer-border)",
                      color: "var(--timer-fg)",
                    }}
                  />
                }
              >
                <Type />
              </PopoverTrigger>
              <PopoverContent align="end" side="bottom" className="w-64">
                <PopoverHeader>
                  <PopoverTitle>Fullscreen Font Size</PopoverTitle>
                </PopoverHeader>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-muted-foreground">
                      Scale
                    </Label>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {Math.round(fullscreenFontScale * 100)}%
                    </span>
                  </div>
                  <Slider
                    value={[Math.round(fullscreenFontScale * 100)]}
                    min={Math.round(FULLSCREEN_FONT_SCALE_MIN * 100)}
                    max={Math.round(FULLSCREEN_FONT_SCALE_MAX * 100)}
                    step={Math.round(FONT_SCALE_STEP * 100)}
                    onValueChange={(val) => {
                      const nextPercent = Array.isArray(val) ? val[0] : val
                      if (typeof nextPercent === "number") {
                        updateSettings({
                          fullscreenFontScale: nextPercent / 100,
                        })
                      }
                    }}
                    aria-label="Fullscreen timer font size"
                  />
                </div>
              </PopoverContent>
            </Popover>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setShortcutsOpen(true)}
                    aria-label="Keyboard shortcuts"
                    className="size-11 rounded-full border backdrop-blur-md"
                    style={{
                      backgroundColor: "var(--timer-pill-bg)",
                      borderColor: "var(--timer-border)",
                      color: "var(--timer-fg)",
                    }}
                  />
                }
              >
                <Keyboard />
              </TooltipTrigger>
              <TooltipContent>Keyboard shortcuts</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setShortcutsOpen(true)}
                    aria-label="Focus mode help"
                    className="size-11 rounded-full border backdrop-blur-md"
                    style={{
                      backgroundColor: "var(--timer-pill-bg)",
                      borderColor: "var(--timer-border)",
                      color: "var(--timer-fg)",
                    }}
                  />
                }
              >
                <HelpCircle />
              </TooltipTrigger>
              <TooltipContent>Help & shortcuts</TooltipContent>
            </Tooltip>
          </div>
        </div>
      )}

      {/* Top Navigation Bar (Normal Mode) */}
      {!isFullscreen && (
        <header className="flex w-full items-center justify-between gap-3 px-5 py-4 transition-opacity duration-500 motion-reduce:transition-none sm:px-8 sm:py-6">
        {/* Top-left Logo */}
        <div className="flex items-center gap-2.5">
          <span
            className="size-5 rounded-full border-[3px]"
            style={{ borderColor: "var(--timer-accent)" }}
            aria-hidden="true"
          />
          <span className="text-base font-semibold tracking-tight sm:text-lg">
            Focusly
          </span>
        </div>

        {/* Top-center Dynamic Island Mode Switcher (desktop) */}
        <div className="hidden md:flex md:justify-center">
          <NotchModeNav
            mode={mode}
            isRunning={isMeterRunning}
            isActive={isMeterActive}
            remainingProgress={remainingProgress}
            formattedRemaining={formattedRemaining}
            onSelectMode={handleSelectMode}
          />
        </div>

        {/* Top-right Actions */}
        <div className="flex items-center gap-1.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setCommandOpen(true)}
                  aria-label="Open command palette"
                  className="hidden size-11 rounded-full opacity-80 hover:opacity-100 sm:inline-flex"
                  style={{ color: "var(--timer-fg)" }}
                />
              }
            >
              <CommandIcon />
            </TooltipTrigger>
            <TooltipContent>Command Palette (⌘K)</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Analytics"
                  className="size-11 rounded-full opacity-80 hover:opacity-100"
                  style={{ color: "var(--timer-fg)" }}
                  nativeButton={false}
                  render={<Link href="/analytics" />}
                />
              }
            >
              <BarChart3 />
            </TooltipTrigger>
            <TooltipContent>Analytics</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={pip.toggle}
                  aria-label={
                    pip.isOpen
                      ? "Close floating mini timer"
                      : "Pop out floating mini timer"
                  }
                  className={cn(
                    "size-11 rounded-full hover:opacity-100",
                    pip.isOpen ? "bg-white/15 opacity-100" : "opacity-80"
                  )}
                  style={{ color: "var(--timer-fg)" }}
                />
              }
            >
              <PictureInPicture2 />
            </TooltipTrigger>
            <TooltipContent>
              {pip.isOpen
                ? "Close floating timer"
                : "Pop out always-on-top timer"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={toggleFullscreen}
                  aria-label={
                    isFullscreen ? "Exit fullscreen" : "Enter fullscreen"
                  }
                  className="size-11 rounded-full opacity-80 hover:opacity-100"
                  style={{ color: "var(--timer-fg)" }}
                />
              }
            >
              {isFullscreen ? <Minimize2 /> : <Maximize2 />}
            </TooltipTrigger>
            <TooltipContent>
              {isFullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Open customization drawer"
                  className="size-11 rounded-full opacity-80 hover:opacity-100"
                  style={{ color: "var(--timer-fg)" }}
                />
              }
            >
              <Settings />
            </TooltipTrigger>
            <TooltipContent>Customize</TooltipContent>
          </Tooltip>
        </div>
        </header>
      )}

      {/* Mobile Mode Switcher (Normal Mode) */}
      {!isFullscreen && (
        <div className="flex justify-center px-4 pb-2 transition-opacity duration-500 motion-reduce:transition-none md:hidden">
          <NotchModeNav
            mode={mode}
            compact
            isRunning={isMeterRunning}
            isActive={isMeterActive}
            remainingProgress={remainingProgress}
            formattedRemaining={formattedRemaining}
            onSelectMode={handleSelectMode}
          />
        </div>
      )}

      {/* Main Centered Timer Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-6">
        {mode === "pomodoro" && (
          <PomodoroTimer
            pattern={pattern}
            settings={normalizedPomodoro}
            status={pomodoro.status}
            displayMs={pomodoro.displayMs}
            phase={pomodoro.phase}
            currentSession={pomodoro.currentSession}
            totalSessions={pomodoro.totalSessions}
            progress={pomodoro.progress}
            isFullscreen={isFullscreen}
            controlsVisible={controlsVisible}
            onUpdateSettings={(next) => updateSettings({ pomodoro: next })}
            onToggle={handleTogglePlayPause}
            onReset={handleReset}
            onSkip={() => {
              if (
                pomodoro.status === "running" ||
                pomodoro.status === "paused"
              ) {
                finishTracking(false)
              }
              pomodoro.skipPhase()
            }}
          />
        )}

        {mode === "countdown" && (
          <CountdownTimer
            pattern={pattern}
            duration={countdownDuration}
            status={countdown.status}
            displayMs={countdown.displayMs}
            isFullscreen={isFullscreen}
            controlsVisible={controlsVisible}
            onDurationChange={(next) => {
              updateSettings({ countdownDuration: next })
              countdown.reset(durationToMs(next))
            }}
            onToggle={handleTogglePlayPause}
            onReset={handleReset}
          />
        )}

        {mode === "stopwatch" && (
          <Stopwatch
            pattern={pattern}
            status={stopwatch.status}
            displayMs={stopwatch.displayMs}
            isFullscreen={isFullscreen}
            controlsVisible={controlsVisible}
            onToggle={handleTogglePlayPause}
            onReset={handleReset}
          />
        )}

        {/* Session Intention Pill */}
        {!isFullscreen && (
          <div className="mt-5 flex items-center justify-center">
            {editingTask ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  updateSettings({ currentTask: taskDraft.trim() })
                  setEditingTask(false)
                }}
                className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1 backdrop-blur-xl"
              >
                <input
                  autoFocus
                  value={taskDraft}
                  maxLength={80}
                  onChange={(e) => setTaskDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setTaskDraft(currentTask)
                      setEditingTask(false)
                    }
                  }}
                  onBlur={() => {
                    updateSettings({ currentTask: taskDraft.trim() })
                    setEditingTask(false)
                  }}
                  placeholder="What are you focusing on?"
                  aria-label="Session intention"
                  className="w-52 bg-transparent text-xs text-white placeholder:text-white/50 focus:outline-none sm:w-64"
                />
              </form>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-black/35 px-3 py-1 text-xs text-white/80 backdrop-blur-md transition hover:bg-black/50">
                <button
                  type="button"
                  onClick={() => {
                    setTaskDraft(currentTask)
                    setEditingTask(true)
                  }}
                  className="inline-flex items-center gap-1.5"
                >
                  <Pencil className="size-3 opacity-65" />
                  <span>
                    {currentTask ? currentTask : "Set focus intention..."}
                  </span>
                </button>
                {currentTask && (
                  <button
                    type="button"
                    aria-label="Clear focus intention"
                    onClick={() => updateSettings({ currentTask: "" })}
                    className="ml-0.5 rounded-full p-0.5 text-white/55 hover:text-white"
                  >
                    <X className="size-3" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Ambient Bar (Normal Mode) */}
      {!isFullscreen && (
        <footer className="flex w-full items-center justify-between px-5 py-4 transition-opacity duration-500 motion-reduce:transition-none sm:px-8 sm:py-6">
          <AmbientSound
            soundSettings={soundSettings}
            onUpdateSound={(next) => updateSettings({ sound: next })}
          />

          <BackgroundSelector
            open={scenePopoverOpen}
            onOpenChange={setScenePopoverOpen}
            backgroundId={backgroundId}
            favoriteBackgroundIds={favoriteBackgroundIds}
            backgroundRotation={backgroundRotation}
            backgroundFilter={backgroundFilter}
            onSelectBackground={(next) => updateSettings({ backgroundId: next })}
            onToggleFavorite={handleToggleFavorite}
            onChangeRotation={(next) =>
              updateSettings({ backgroundRotation: next })
            }
            onChangeFilter={(next) => updateSettings({ backgroundFilter: next })}
          />
        </footer>
      )}

      <KeyboardShortcutsDialog
        open={shortcutsOpen}
        onOpenChange={setShortcutsOpen}
      />

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        isRunning={isMeterRunning}
        isFullscreen={isFullscreen}
        onTogglePlayPause={handleTogglePlayPause}
        onReset={handleReset}
        onToggleFullscreen={toggleFullscreen}
        onTogglePip={pip.isSupported ? pip.toggle : undefined}
        onSelectMode={handleSelectMode}
        onShuffleBackground={() => {
          const pool = getBackgroundPool(
            backgroundRotation.source,
            backgroundRotation.category,
            favoriteBackgroundIds,
            customBackgrounds
          )
          const activePool = pool.length > 0 ? pool : backgrounds
          const candidates = activePool.filter((b) => b.id !== backgroundId)
          const pickFrom = candidates.length > 0 ? candidates : activePool
          const random = pickFrom[Math.floor(Math.random() * pickFrom.length)]
          if (random) updateSettings({ backgroundId: random.id })
        }}
        onOpenBackgrounds={() => setScenePopoverOpen(true)}
        onOpenCustomize={() => setDrawerOpen(true)}
        onApplyProfile={handleApplyProfile}
        onApplyFilterPreset={(filter) =>
          updateSettings({ backgroundFilter: filter })
        }
      />

      {/* Session Completion Experience */}
      <Dialog
        open={completionPrompt !== null}
        onOpenChange={(open) => {
          if (!open) setCompletionPrompt(null)
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader className="items-center text-center">
            <div className="mb-1 flex size-11 items-center justify-center rounded-full bg-primary/15 text-primary">
              <CheckCircle2 className="size-6" />
            </div>
            <DialogTitle>{completionPrompt?.title}</DialogTitle>
            <DialogDescription>
              {completionPrompt?.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center">
            {completionPrompt?.skipLabel && completionPrompt.onSkip ? (
              <Button
                type="button"
                variant="outline"
                onClick={completionPrompt.onSkip}
              >
                {completionPrompt.skipLabel}
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => setCompletionPrompt(null)}
              >
                Dismiss
              </Button>
            )}
            {completionPrompt?.actionLabel && completionPrompt.onAction && (
              <Button type="button" onClick={completionPrompt.onAction}>
                {completionPrompt.actionLabel}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Customization Drawer */}
      <CustomizationDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        pattern={pattern}
        fontId={fontId}
        fontScale={fontScale}
        fullscreenFontScale={fullscreenFontScale}
        pomodoroSettings={normalizedPomodoro}
        soundSettings={soundSettings}
        onSelectPattern={(next) => updateSettings({ pattern: next })}
        onSelectFont={(next) => updateSettings({ fontId: next })}
        onChangeFontScale={(next) => updateSettings({ fontScale: next })}
        onChangeFullscreenFontScale={(next) =>
          updateSettings({ fullscreenFontScale: next })
        }
        onUpdatePomodoroSettings={(next) => updateSettings({ pomodoro: next })}
        onResetPomodoroDefaults={() =>
          updateSettings({ pomodoro: DEFAULT_SETTINGS.pomodoro })
        }
        onUpdateSoundSettings={(next) => updateSettings({ sound: next })}
        onApplyProfile={handleApplyProfile}
      />
    </ThemeProvider>
  )
}

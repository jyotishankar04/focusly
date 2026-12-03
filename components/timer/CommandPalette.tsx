"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  BarChart3,
  CalendarDays,
  Clock,
  Flame,
  Image as ImageIcon,
  Maximize2,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  Settings,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Timer as TimerIcon,
} from "lucide-react"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { FOCUS_PROFILES, type FocusProfile } from "@/lib/focus-profiles"
import {
  BACKGROUND_FILTER_PRESETS,
  DEFAULT_BACKGROUND_FILTER,
  type BackgroundFilterSettings,
} from "@/lib/settings-storage"
import type { TimerMode } from "@/types/timer"

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  isRunning: boolean
  isFullscreen: boolean
  onTogglePlayPause: () => void
  onReset: () => void
  onToggleFullscreen: () => void
  onTogglePip?: () => void
  onSelectMode: (mode: TimerMode) => void
  onShuffleBackground: () => void
  onOpenBackgrounds: () => void
  onOpenCustomize: () => void
  onApplyProfile: (profile: FocusProfile) => void
  onApplyFilterPreset: (filter: BackgroundFilterSettings) => void
}

export function CommandPalette({
  open,
  onOpenChange,
  isRunning,
  isFullscreen,
  onTogglePlayPause,
  onReset,
  onToggleFullscreen,
  onTogglePip,
  onSelectMode,
  onShuffleBackground,
  onOpenBackgrounds,
  onOpenCustomize,
  onApplyProfile,
  onApplyFilterPreset,
}: CommandPaletteProps) {
  const router = useRouter()

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [onOpenChange, open])

  const run = (fn: () => void) => {
    fn()
    onOpenChange(false)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Command Palette"
      description="Quick actions, focus profiles, modes, and navigation"
    >
      <Command>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No matching commands.</CommandEmpty>

          <CommandGroup heading="Timer Controls">
            <CommandItem onSelect={() => run(onTogglePlayPause)}>
              {isRunning ? <Pause /> : <Play />}
              <span>{isRunning ? "Pause Timer" : "Start Timer"}</span>
              <CommandShortcut>Space</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run(onReset)}>
              <RotateCcw />
              <span>Reset Timer</span>
              <CommandShortcut>R</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run(onToggleFullscreen)}>
              <Maximize2 />
              <span>
                {isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              </span>
              <CommandShortcut>F</CommandShortcut>
            </CommandItem>
            {onTogglePip && (
              <CommandItem onSelect={() => run(onTogglePip)}>
                <PictureInPicture2 />
                <span>Pop Out Floating Mini Timer</span>
              </CommandItem>
            )}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Switch Mode">
            <CommandItem onSelect={() => run(() => onSelectMode("pomodoro"))}>
              <Flame />
              <span>Pomodoro</span>
              <CommandShortcut>1</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run(() => onSelectMode("countdown"))}>
              <Clock />
              <span>Countdown</span>
              <CommandShortcut>2</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run(() => onSelectMode("stopwatch"))}>
              <TimerIcon />
              <span>Stopwatch</span>
              <CommandShortcut>3</CommandShortcut>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Focus Profiles">
            {FOCUS_PROFILES.map((profile) => (
              <CommandItem
                key={profile.id}
                onSelect={() => run(() => onApplyProfile(profile))}
              >
                <Sparkles />
                <div className="flex flex-col">
                  <span>{profile.name}</span>
                  <span className="text-[11px] text-muted-foreground">
                    {profile.description}
                  </span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Background & Filters">
            <CommandItem onSelect={() => run(onShuffleBackground)}>
              <Shuffle />
              <span>Shuffle Background</span>
            </CommandItem>
            <CommandItem onSelect={() => run(onOpenBackgrounds)}>
              <ImageIcon />
              <span>Open Background Studio</span>
              <CommandShortcut>T</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run(onOpenCustomize)}>
              <SlidersHorizontal />
              <span>Open Customization Drawer</span>
            </CommandItem>
            {BACKGROUND_FILTER_PRESETS.map((preset) => (
              <CommandItem
                key={preset.id}
                onSelect={() => run(() => onApplyFilterPreset(preset.filter))}
              >
                <SlidersHorizontal />
                <span>Filter: {preset.label}</span>
              </CommandItem>
            ))}
            <CommandItem
              onSelect={() =>
                run(() => onApplyFilterPreset(DEFAULT_BACKGROUND_FILTER))
              }
            >
              <RotateCcw />
              <span>Reset Image Filters</span>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Navigate">
            <CommandItem onSelect={() => run(() => router.push("/analytics"))}>
              <BarChart3 />
              <span>Analytics Overview</span>
            </CommandItem>
            <CommandItem
              onSelect={() => run(() => router.push("/analytics/history"))}
            >
              <CalendarDays />
              <span>Daily History</span>
            </CommandItem>
            <CommandItem onSelect={() => run(() => router.push("/settings"))}>
              <Settings />
              <span>Settings</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}

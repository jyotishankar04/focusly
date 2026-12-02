"use client"

import {
  Check,
  ChevronDown,
  Headphones,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { useAmbientSound } from "@/hooks/useAmbientSound"
import { AMBIENT_SOUNDS } from "@/lib/sounds"
import { cn } from "@/lib/utils"
import type { SoundSettings } from "@/types/timer"

interface AmbientSoundProps {
  soundSettings: SoundSettings
  onUpdateSound: (next: SoundSettings) => void
}

export function AmbientSound({
  soundSettings,
  onUpdateSound,
}: AmbientSoundProps) {
  const { isPlaying, selectSound, togglePlay, setVolume } = useAmbientSound(
    soundSettings,
    onUpdateSound
  )

  const activeSound =
    AMBIENT_SOUNDS.find((s) => s.id === soundSettings.ambientSound) ??
    AMBIENT_SOUNDS[0]

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Ambient sound controls"
            className="gap-2 rounded-full px-3 text-sm font-medium opacity-85 hover:opacity-100"
            style={{ color: "var(--timer-fg)" }}
          />
        }
      >
        <Headphones className="size-4 opacity-80" />
        <span>{activeSound.id === "none" ? "Ambient" : activeSound.name}</span>
        {isPlaying && (
          <span
            className="size-1.5 rounded-full"
            style={{ backgroundColor: "var(--timer-accent)" }}
            aria-hidden="true"
          />
        )}
        <ChevronDown className="size-3.5 opacity-60" />
      </PopoverTrigger>

      <PopoverContent align="start" side="top" className="w-72">
        <PopoverHeader className="flex flex-row items-center justify-between gap-2">
          <PopoverTitle>Ambient Sound</PopoverTitle>
          {soundSettings.ambientSound !== "none" && (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause ambient sound" : "Play ambient sound"}
              className="gap-1.5 rounded-full px-2.5"
            >
              {isPlaying ? (
                <>
                  <Pause className="size-3" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="size-3" />
                  <span>Play</span>
                </>
              )}
            </Button>
          )}
        </PopoverHeader>

        <div
          role="radiogroup"
          aria-label="Select ambient sound"
          className="flex flex-col gap-1"
        >
          {AMBIENT_SOUNDS.map((sound) => {
            const isActive = sound.id === soundSettings.ambientSound
            return (
              <button
                key={sound.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => selectSound(sound.id)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition",
                  isActive
                    ? "bg-primary/15 font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                <span>{sound.name}</span>
                {isActive && <Check className="size-4 text-primary" />}
              </button>
            )
          })}
        </div>

        <Separator />

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">
              Volume ({Math.round(soundSettings.volume * 100)}%)
            </Label>
            <button
              type="button"
              aria-label={soundSettings.enabled ? "Mute audio" : "Unmute audio"}
              onClick={() =>
                onUpdateSound({
                  ...soundSettings,
                  enabled: !soundSettings.enabled,
                })
              }
              className="text-muted-foreground hover:text-foreground"
            >
              {soundSettings.enabled ? (
                <Volume2 className="size-4" />
              ) : (
                <VolumeX className="size-4" />
              )}
            </button>
          </div>

          <Slider
            value={[Math.round(soundSettings.volume * 100)]}
            min={0}
            max={100}
            step={5}
            aria-label="Ambient volume"
            onValueChange={(val) => {
              const nextVal = Array.isArray(val) ? val[0] : val
              if (typeof nextVal === "number") {
                setVolume(nextVal / 100)
              }
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}

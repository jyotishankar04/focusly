"use client"

import { Play, Square, Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { useAmbientSound } from "@/hooks/useAmbientSound"
import {
  AMBIENT_SOUNDS,
  COMPLETION_SOUNDS,
  playCompletionSound,
} from "@/lib/sounds"
import type {
  AmbientSoundId,
  CompletionSoundId,
  SoundSettings as SoundSettingsType,
} from "@/types/timer"

interface SoundSettingsProps {
  settings: SoundSettingsType
  onUpdateSettings: (next: SoundSettingsType) => void
}

export function SoundSettings({
  settings,
  onUpdateSettings,
}: SoundSettingsProps) {
  const { previewingId, setVolume, togglePreview } = useAmbientSound(
    settings,
    onUpdateSettings
  )

  const isPreviewingSelected =
    settings.ambientSound !== "none" && previewingId === settings.ambientSound

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <Label htmlFor="sound-enabled" className="text-sm font-medium">
            Enable sounds
          </Label>
          <p className="text-xs text-muted-foreground">
            Completion chimes and ambient audio
          </p>
        </div>
        <Switch
          id="sound-enabled"
          checked={settings.enabled}
          onCheckedChange={(checked) =>
            onUpdateSettings({ ...settings, enabled: checked })
          }
        />
      </div>

      <Separator />

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Completion sound</Label>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={!settings.enabled || settings.completionSound === "off"}
            onClick={() =>
              playCompletionSound(settings.completionSound, settings.volume)
            }
          >
            <Volume2 data-icon="inline-start" />
            Preview
          </Button>
        </div>

        <Select
          value={settings.completionSound}
          onValueChange={(value) => {
            if (!value) return
            onUpdateSettings({
              ...settings,
              completionSound: value as CompletionSoundId,
            })
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Choose chime" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {COMPLETION_SOUNDS.map((sound) => (
                <SelectItem key={sound.id} value={sound.id}>
                  {sound.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Ambient sound</Label>
          {settings.ambientSound !== "none" && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={!settings.enabled}
              onClick={() => togglePreview(settings.ambientSound)}
            >
              {isPreviewingSelected ? (
                <>
                  <Square data-icon="inline-start" />
                  Stop
                </>
              ) : (
                <>
                  <Play data-icon="inline-start" />
                  Preview
                </>
              )}
            </Button>
          )}
        </div>

        <Select
          value={settings.ambientSound}
          onValueChange={(value) => {
            if (!value) return
            onUpdateSettings({
              ...settings,
              ambientSound: value as AmbientSoundId,
            })
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Choose ambient sound" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {AMBIENT_SOUNDS.map((sound) => (
                <SelectItem key={sound.id} value={sound.id}>
                  {sound.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Master volume</Label>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {Math.round(settings.volume * 100)}%
          </span>
        </div>
        <Slider
          value={[Math.round(settings.volume * 100)]}
          min={0}
          max={100}
          step={5}
          disabled={!settings.enabled}
          aria-label="Master volume"
          onValueChange={(val) => {
            const nextVal = Array.isArray(val) ? val[0] : val
            if (typeof nextVal === "number") {
              setVolume(nextVal / 100)
            }
          }}
        />
      </div>
    </div>
  )
}

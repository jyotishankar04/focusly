"use client"

import { Check, LayoutGrid, Palette, Type } from "lucide-react"
import { ThemeSelector } from "@/components/theme/ThemeSelector"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import {
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  FONT_SCALE_STEP,
  FULLSCREEN_FONT_SCALE_MAX,
  FULLSCREEN_FONT_SCALE_MIN,
  TIMER_FONT_LIST,
} from "@/lib/fonts"
import { TIMER_PATTERNS } from "@/lib/timer-patterns"
import { cn } from "@/lib/utils"
import type { ThemeId } from "@/types/theme"
import type { TimerFontId, TimerPatternId } from "@/types/timer"

interface AppearanceSettingsProps {
  pattern: TimerPatternId
  themeId: ThemeId
  fontId: TimerFontId
  fontScale: number
  fullscreenFontScale: number
  onSelectPattern: (pattern: TimerPatternId) => void
  onSelectTheme: (themeId: ThemeId) => void
  onSelectFont: (fontId: TimerFontId) => void
  onChangeFontScale: (fontScale: number) => void
  onChangeFullscreenFontScale: (fullscreenFontScale: number) => void
}

function PatternPreview({ id }: { id: TimerPatternId }) {
  if (id === "ring") {
    return (
      <div className="relative flex size-12 items-center justify-center rounded-full border-2 border-primary/70">
        <span className="font-mono text-[11px] font-semibold">25:00</span>
      </div>
    )
  }
  if (id === "box") {
    return (
      <div className="flex h-10 w-20 items-center justify-center rounded-lg border border-foreground/25 bg-foreground/5">
        <span className="font-mono text-[11px] font-semibold">25:00</span>
      </div>
    )
  }
  if (id === "glass") {
    return (
      <div className="flex h-10 w-20 items-center justify-center rounded-full border border-foreground/20 bg-foreground/10 backdrop-blur-sm">
        <span className="font-mono text-[11px] font-semibold">25:00</span>
      </div>
    )
  }
  if (id === "minimal") {
    return (
      <div className="flex h-10 w-20 items-center justify-center">
        <span className="font-mono text-sm font-semibold tracking-tight">
          25:00
        </span>
      </div>
    )
  }
  if (id === "flip") {
    return (
      <div className="flex items-center gap-1">
        <span className="flex h-9 w-8 items-center justify-center rounded-md bg-foreground/10 font-mono text-xs font-semibold">
          25
        </span>
        <span className="flex h-9 w-8 items-center justify-center rounded-md bg-foreground/10 font-mono text-xs font-semibold">
          00
        </span>
      </div>
    )
  }
  // dumbbell
  return (
    <div className="relative flex h-10 w-20 items-center justify-center">
      <span className="absolute inset-y-1 left-0 w-2 rounded-l-md border-y border-l border-foreground/40" />
      <span className="font-mono text-[11px] font-semibold">25:00</span>
      <span className="absolute inset-y-1 right-0 w-2 rounded-r-md border-y border-r border-foreground/40" />
    </div>
  )
}

export function AppearanceSettings({
  pattern,
  themeId,
  fontId,
  fontScale,
  fullscreenFontScale,
  onSelectPattern,
  onSelectTheme,
  onSelectFont,
  onChangeFontScale,
  onChangeFullscreenFontScale,
}: AppearanceSettingsProps) {
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <div className="flex items-start gap-2.5">
          <LayoutGrid className="mt-0.5 size-4 text-primary" />
          <div className="flex flex-col gap-0.5">
            <h3 className="text-sm font-semibold">UI Pattern</h3>
            <p className="text-xs text-muted-foreground">
              Choose how your timer looks
            </p>
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label="Timer UI pattern"
          className="grid grid-cols-2 gap-2.5"
        >
          {TIMER_PATTERNS.map((item) => {
            const isSelected = item.id === pattern
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectPattern(item.id)}
                className={cn(
                  "relative flex flex-col items-center justify-between gap-2.5 rounded-2xl border p-3.5 text-center transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  isSelected
                    ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                    : "border-border/60 bg-muted/30 hover:bg-muted/60"
                )}
              >
                <div className="flex h-12 items-center justify-center">
                  <PatternPreview id={item.id} />
                </div>

                <span className="text-xs font-medium">{item.name}</span>

                {isSelected && (
                  <span className="absolute right-2.5 bottom-2.5 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-2.5" />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-start gap-2.5">
          <Palette className="mt-0.5 size-4 text-primary" />
          <div className="flex flex-col gap-0.5">
            <h3 className="text-sm font-semibold">Theme</h3>
            <p className="text-xs text-muted-foreground">
              Change the overall look and feel
            </p>
          </div>
        </div>

        <ThemeSelector
          selectedTheme={themeId}
          onSelectTheme={onSelectTheme}
          compact
        />
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-start gap-2.5">
          <Type className="mt-0.5 size-4 text-primary" />
          <div className="flex flex-col gap-0.5">
            <h3 className="text-sm font-semibold">Typography</h3>
            <p className="text-xs text-muted-foreground">
              Adjust timer font style and scale
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Font</Label>
            <Select
              value={fontId}
              onValueChange={(value) => {
                if (value) onSelectFont(value as TimerFontId)
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose font" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {TIMER_FONT_LIST.map((font) => (
                    <SelectItem key={font.id} value={font.id}>
                      <span style={{ fontFamily: font.cssVar }}>
                        {font.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Font size</Label>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {Math.round(fontScale * 100)}%
              </span>
            </div>
            <Slider
              value={[Math.round(fontScale * 100)]}
              min={Math.round(FONT_SCALE_MIN * 100)}
              max={Math.round(FONT_SCALE_MAX * 100)}
              step={Math.round(FONT_SCALE_STEP * 100)}
              onValueChange={(val) => {
                const nextPercent = Array.isArray(val) ? val[0] : val
                if (typeof nextPercent === "number") {
                  onChangeFontScale(nextPercent / 100)
                }
              }}
              aria-label="Timer font size"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">
                Fullscreen font size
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
                  onChangeFullscreenFontScale(nextPercent / 100)
                }
              }}
              aria-label="Fullscreen timer font size"
            />
          </div>
        </div>
      </section>
    </div>
  )
}

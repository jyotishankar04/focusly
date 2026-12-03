"use client"

import * as React from "react"
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  RefreshCw,
  RotateCcw,
  Search,
  Shuffle,
  SlidersHorizontal,
  X,
} from "lucide-react"
import { BackgroundThumbnail } from "@/components/background/BackgroundThumbnail"
import { ThemeSelector } from "@/components/theme/ThemeSelector"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BACKGROUND_CATEGORIES,
  backgrounds,
  getBackgroundById,
  type BackgroundCategory,
  type BackgroundId,
} from "@/lib/backgrounds"
import {
  BACKGROUND_FILTER_PRESETS,
  DEFAULT_BACKGROUND_FILTER,
  DEFAULT_BACKGROUND_ROTATION,
  hasActiveBackgroundFilter,
  type BackgroundFilterSettings,
  type BackgroundRotationSettings,
} from "@/lib/settings-storage"
import type { ThemeId } from "@/types/theme"

type FilterNumericKey = keyof BackgroundFilterSettings

interface FilterSliderConfig {
  key: FilterNumericKey
  label: string
  min: number
  max: number
  step: number
  unit: string
  ariaLabel: string
}

const FILTER_GROUPS: Array<{ title: string; items: FilterSliderConfig[] }> = [
  {
    title: "Atmosphere",
    items: [
      {
        key: "blur",
        label: "Blur",
        min: 0,
        max: 24,
        step: 1,
        unit: "px",
        ariaLabel: "Background blur",
      },
      {
        key: "fog",
        label: "Foggy Mist",
        min: 0,
        max: 100,
        step: 5,
        unit: "%",
        ariaLabel: "Background foggy effect",
      },
      {
        key: "dim",
        label: "Dim",
        min: 0,
        max: 80,
        step: 5,
        unit: "%",
        ariaLabel: "Background dim",
      },
      {
        key: "vignette",
        label: "Vignette",
        min: 0,
        max: 100,
        step: 5,
        unit: "%",
        ariaLabel: "Background vignette",
      },
      {
        key: "grain",
        label: "Film Grain",
        min: 0,
        max: 100,
        step: 5,
        unit: "%",
        ariaLabel: "Background film grain",
      },
      {
        key: "themeTint",
        label: "Theme Tint",
        min: 0,
        max: 60,
        step: 5,
        unit: "%",
        ariaLabel: "Background theme tint",
      },
    ],
  },
  {
    title: "Tone & Color",
    items: [
      {
        key: "brightness",
        label: "Brightness",
        min: 50,
        max: 130,
        step: 5,
        unit: "%",
        ariaLabel: "Background brightness",
      },
      {
        key: "contrast",
        label: "Contrast",
        min: 60,
        max: 140,
        step: 5,
        unit: "%",
        ariaLabel: "Background contrast",
      },
      {
        key: "saturation",
        label: "Saturation",
        min: 0,
        max: 150,
        step: 5,
        unit: "%",
        ariaLabel: "Background saturation",
      },
      {
        key: "sepia",
        label: "Warmth",
        min: 0,
        max: 100,
        step: 5,
        unit: "%",
        ariaLabel: "Background warmth",
      },
      {
        key: "hueRotate",
        label: "Hue Shift",
        min: -180,
        max: 180,
        step: 10,
        unit: "°",
        ariaLabel: "Background hue shift",
      },
      {
        key: "grayscale",
        label: "Monochrome",
        min: 0,
        max: 100,
        step: 5,
        unit: "%",
        ariaLabel: "Background monochrome",
      },
    ],
  },
]

function isPresetActive(
  current: BackgroundFilterSettings,
  preset: BackgroundFilterSettings
): boolean {
  return (Object.keys(preset) as FilterNumericKey[]).every(
    (key) => current[key] === preset[key]
  )
}

const ROTATION_INTERVAL_PRESETS = [
  { label: "15s", seconds: 15 },
  { label: "30s", seconds: 30 },
  { label: "1m", seconds: 60 },
  { label: "3m", seconds: 180 },
  { label: "5m", seconds: 300 },
  { label: "10m", seconds: 600 },
  { label: "15m", seconds: 900 },
  { label: "30m", seconds: 1800 },
  { label: "1h", seconds: 3600 },
]

function formatRotationInterval(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  if (seconds % 3600 === 0) return `${seconds / 3600}h`
  if (seconds % 60 === 0) return `${seconds / 60}m`
  const mins = Math.floor(seconds / 60)
  const rem = seconds % 60
  return `${mins}m ${rem}s`
}

interface BackgroundSelectorProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  themeId: ThemeId
  backgroundId: BackgroundId | null
  backgroundRotation?: BackgroundRotationSettings
  backgroundFilter: BackgroundFilterSettings
  onSelectTheme: (themeId: ThemeId) => void
  onSelectBackground: (backgroundId: BackgroundId | null) => void
  onChangeRotation?: (next: BackgroundRotationSettings) => void
  onChangeFilter: (next: BackgroundFilterSettings) => void
}

export function BackgroundSelector({
  open,
  onOpenChange,
  themeId,
  backgroundId,
  backgroundRotation = DEFAULT_BACKGROUND_ROTATION,
  backgroundFilter,
  onSelectTheme,
  onSelectBackground,
  onChangeRotation,
  onChangeFilter,
}: BackgroundSelectorProps) {
  const [category, setCategory] = React.useState<"all" | BackgroundCategory>(
    "all"
  )
  const [query, setQuery] = React.useState("")
  const [panelView, setPanelView] = React.useState<
    "browse" | "mode" | "filters"
  >("browse")

  const activeBg = backgroundId ? getBackgroundById(backgroundId) : null
  const hasActiveFilter = hasActiveBackgroundFilter(backgroundFilter)

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return backgrounds.filter((bg) => {
      if (category !== "all" && bg.category !== category) return false
      if (q && !bg.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [category, query])

  const stepBackground = React.useCallback(
    (delta: number) => {
      const pool = filtered.length > 0 ? filtered : backgrounds
      const currentIdx = pool.findIndex((b) => b.id === backgroundId)
      const nextIdx =
        currentIdx === -1
          ? 0
          : (currentIdx + delta + pool.length) % pool.length
      const next = pool[nextIdx]
      if (next) onSelectBackground(next.id)
    },
    [backgroundId, filtered, onSelectBackground]
  )

  const handleShuffle = React.useCallback(() => {
    const pool = filtered.length > 0 ? filtered : backgrounds
    const candidates = pool.filter((b) => b.id !== backgroundId)
    const pickPool = candidates.length > 0 ? candidates : pool
    const random = pickPool[Math.floor(Math.random() * pickPool.length)]
    if (random) onSelectBackground(random.id)
  }, [backgroundId, filtered, onSelectBackground])

  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={() => stepBackground(-1)}
        aria-label="Previous background"
        className="hidden rounded-full opacity-75 hover:opacity-100 sm:inline-flex"
        style={{ color: "var(--timer-fg)" }}
      >
        <ChevronLeft className="size-4" />
      </Button>

      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="Select background scene"
              className="gap-2 rounded-full px-3 text-sm font-medium opacity-85 hover:opacity-100"
              style={{ color: "var(--timer-fg)" }}
            />
          }
        >
          <ImageIcon className="size-4 opacity-80" />
          <span className="max-w-36 truncate sm:max-w-48">
            {activeBg ? activeBg.name : "Pure Gradient"}
          </span>
          {backgroundRotation.mode === "auto" && (
            <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-medium tracking-wide uppercase">
              Auto · {formatRotationInterval(backgroundRotation.intervalSeconds)}
            </span>
          )}
          <ChevronDown className="size-3.5 opacity-60" />
        </PopoverTrigger>

        <PopoverContent
          align="end"
          side="top"
          className="flex w-[min(94vw,510px)] flex-col gap-3 overflow-hidden"
          style={{ maxHeight: "calc(100dvh - 5.5rem)" }}
        >
          <PopoverHeader className="flex flex-row items-center justify-between gap-2">
            <PopoverTitle>
              {panelView === "filters"
                ? "Image Filters"
                : panelView === "mode"
                  ? "Background Mode"
                  : `Backgrounds (${filtered.length})`}
            </PopoverTitle>
            <div className="flex items-center gap-1">
              {onChangeRotation && (
                <Button
                  type="button"
                  variant={
                    panelView === "mode" || backgroundRotation.mode === "auto"
                      ? "secondary"
                      : "ghost"
                  }
                  size="xs"
                  onClick={() =>
                    setPanelView((v) => (v === "mode" ? "browse" : "mode"))
                  }
                  aria-label="Toggle background mode"
                  className="gap-1 rounded-full text-xs"
                >
                  <RefreshCw className="size-3" />
                  <span>
                    {backgroundRotation.mode === "auto"
                      ? `Auto ${formatRotationInterval(backgroundRotation.intervalSeconds)}`
                      : "Mode"}
                  </span>
                </Button>
              )}
              <Button
                type="button"
                variant={
                  panelView === "filters" || hasActiveFilter
                    ? "secondary"
                    : "ghost"
                }
                size="xs"
                onClick={() =>
                  setPanelView((v) => (v === "filters" ? "browse" : "filters"))
                }
                aria-label="Toggle image filters"
                className="gap-1 rounded-full text-xs"
              >
                <SlidersHorizontal className="size-3" />
                <span>Filters</span>
              </Button>
              {panelView === "browse" && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={handleShuffle}
                  aria-label="Random background"
                  className="gap-1 text-xs text-muted-foreground"
                >
                  <Shuffle className="size-3" />
                  <span>Shuffle</span>
                </Button>
              )}
              {panelView === "browse" && activeBg && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => onSelectBackground(null)}
                  className="text-xs text-muted-foreground"
                >
                  Gradient
                </Button>
              )}
            </div>
          </PopoverHeader>

          {panelView === "mode" && onChangeRotation ? (
            <div className="flex flex-col gap-4 py-1">
              <div className="flex flex-col gap-2">
                <Label className="text-xs text-muted-foreground">Mode</Label>
                <Tabs
                  value={backgroundRotation.mode}
                  onValueChange={(val) => {
                    if (val === "normal" || val === "auto") {
                      onChangeRotation({ ...backgroundRotation, mode: val })
                      if (val === "auto" && !backgroundId) {
                        handleShuffle()
                      }
                    }
                  }}
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="normal">Normal (Static)</TabsTrigger>
                    <TabsTrigger value="auto">Auto Change</TabsTrigger>
                  </TabsList>
                </Tabs>
                <p className="text-xs text-muted-foreground">
                  {backgroundRotation.mode === "auto"
                    ? "Automatically cycles through backgrounds on your chosen interval."
                    : "Keeps your selected background or gradient until you change it."}
                </p>
              </div>

              {backgroundRotation.mode === "auto" && (
                <>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-muted-foreground">
                        Change Every
                      </Label>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {formatRotationInterval(
                          backgroundRotation.intervalSeconds
                        )}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ROTATION_INTERVAL_PRESETS.map((preset) => (
                        <Button
                          key={preset.seconds}
                          type="button"
                          variant={
                            backgroundRotation.intervalSeconds ===
                            preset.seconds
                              ? "secondary"
                              : "outline"
                          }
                          size="xs"
                          onClick={() =>
                            onChangeRotation({
                              ...backgroundRotation,
                              intervalSeconds: preset.seconds,
                            })
                          }
                          className="rounded-full text-xs"
                        >
                          {preset.label}
                        </Button>
                      ))}
                    </div>
                    <Slider
                      value={[
                        Math.min(1800, backgroundRotation.intervalSeconds),
                      ]}
                      min={10}
                      max={1800}
                      step={10}
                      aria-label="Auto background interval"
                      onValueChange={(val) => {
                        const next = Array.isArray(val) ? val[0] : val
                        if (typeof next === "number") {
                          onChangeRotation({
                            ...backgroundRotation,
                            intervalSeconds: next,
                          })
                        }
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Label className="text-xs text-muted-foreground">
                        Order
                      </Label>
                      <Button
                        type="button"
                        variant={
                          backgroundRotation.order === "shuffle"
                            ? "secondary"
                            : "outline"
                        }
                        size="xs"
                        onClick={() =>
                          onChangeRotation({
                            ...backgroundRotation,
                            order: "shuffle",
                          })
                        }
                        className="rounded-full text-xs"
                      >
                        Shuffle
                      </Button>
                      <Button
                        type="button"
                        variant={
                          backgroundRotation.order === "sequential"
                            ? "secondary"
                            : "outline"
                        }
                        size="xs"
                        onClick={() =>
                          onChangeRotation({
                            ...backgroundRotation,
                            order: "sequential",
                          })
                        }
                        className="rounded-full text-xs"
                      >
                        Sequential
                      </Button>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() =>
                        backgroundRotation.order === "shuffle"
                          ? handleShuffle()
                          : stepBackground(1)
                      }
                      className="gap-1 text-xs"
                    >
                      <RefreshCw className="size-3" />
                      <span>Change Now</span>
                    </Button>
                  </div>
                </>
              )}
            </div>
          ) : panelView === "filters" ? (
            <div className="flex min-h-0 flex-col gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {BACKGROUND_FILTER_PRESETS.map((preset) => {
                  const active = isPresetActive(backgroundFilter, preset.filter)
                  return (
                    <Button
                      key={preset.id}
                      type="button"
                      variant={active ? "secondary" : "outline"}
                      size="xs"
                      onClick={() => onChangeFilter(preset.filter)}
                      className="rounded-full text-xs"
                    >
                      {preset.label}
                    </Button>
                  )
                })}
              </div>

              <ScrollArea
                className="min-h-0 shrink-0 overflow-hidden"
                style={{ height: "min(40dvh, 290px)" }}
              >
                <div className="flex flex-col gap-4 py-1 pr-3">
                  {FILTER_GROUPS.map((group) => (
                    <div key={group.title} className="flex flex-col gap-3">
                      <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                        {group.title}
                      </span>
                      {group.items.map((item) => {
                        const value = backgroundFilter[item.key]
                        const displayValue =
                          item.key === "hueRotate" && value > 0
                            ? `+${value}${item.unit}`
                            : `${value}${item.unit}`
                        return (
                          <div key={item.key} className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs text-muted-foreground">
                                {item.label}
                              </Label>
                              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                                {displayValue}
                              </span>
                            </div>
                            <Slider
                              value={[value]}
                              min={item.min}
                              max={item.max}
                              step={item.step}
                              aria-label={item.ariaLabel}
                              onValueChange={(val) => {
                                const next = Array.isArray(val) ? val[0] : val
                                if (typeof next === "number") {
                                  onChangeFilter({
                                    ...backgroundFilter,
                                    [item.key]: next,
                                  })
                                }
                              }}
                            />
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="flex justify-end border-t border-border/60 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  disabled={!hasActiveFilter}
                  onClick={() => onChangeFilter(DEFAULT_BACKGROUND_FILTER)}
                  className="gap-1.5 text-xs"
                >
                  <RotateCcw className="size-3" />
                  <span>Reset Filters</span>
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex h-9 items-center gap-2 rounded-3xl bg-input/50 px-3 focus-within:ring-2 focus-within:ring-ring/40">
                <Search className="size-3.5 shrink-0 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter backgrounds..."
                  aria-label="Filter backgrounds"
                  className="h-7 border-0 bg-transparent px-0 text-xs focus-visible:ring-0"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear filter"
                    onClick={() => setQuery("")}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              <Tabs
                value={category}
                onValueChange={(v) => setCategory(v as "all" | BackgroundCategory)}
                className="w-full"
              >
                <TabsList className="flex! h-9 w-full flex-row! items-center gap-0.5 rounded-full p-1">
                  {BACKGROUND_CATEGORIES.map((cat) => (
                    <TabsTrigger
                      key={cat.id}
                      value={cat.id}
                      className="flex-1 rounded-full px-1.5 text-[11px]"
                    >
                      {cat.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              <ScrollArea
                className="min-h-0 shrink-0 overflow-hidden"
                style={{ height: "min(46dvh, 330px)" }}
              >
                {filtered.length === 0 ? (
                  <p className="py-10 text-center text-xs text-muted-foreground">
                    No backgrounds match &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  <div
                    role="radiogroup"
                    aria-label="Background scenes"
                    className="grid grid-cols-2 gap-2.5 pr-3 sm:grid-cols-3"
                  >
                    {filtered.map((bg) => (
                      <BackgroundThumbnail
                        key={bg.id}
                        background={bg}
                        selected={backgroundId === bg.id}
                        onSelect={onSelectBackground}
                      />
                    ))}
                  </div>
                )}
              </ScrollArea>
            </>
          )}

          <Separator />

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Theme</Label>
            <ThemeSelector
              selectedTheme={themeId}
              onSelectTheme={onSelectTheme}
              mini
            />
          </div>
        </PopoverContent>
      </Popover>

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={() => stepBackground(1)}
        aria-label="Next background"
        className="hidden rounded-full opacity-75 hover:opacity-100 sm:inline-flex"
        style={{ color: "var(--timer-fg)" }}
      >
        <ChevronRight className="size-4" />
      </Button>
    </div>
  )
}

"use client"

import * as React from "react"
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Image as ImageIcon,
  RefreshCw,
  RotateCcw,
  Search,
  Shuffle,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react"
import { BackgroundThumbnail } from "@/components/background/BackgroundThumbnail"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BACKGROUND_CATEGORIES,
  BACKGROUND_MEDIA_COUNTS,
  backgrounds,
  getBackgroundById,
  getBackgroundPool,
  type BackgroundCategory,
  type BackgroundId,
  type BackgroundMediaFilter,
} from "@/lib/backgrounds"
import {
  deleteCustomBackground,
  saveCustomBackground,
  useCustomBackgrounds,
} from "@/lib/custom-backgrounds"
import {
  BACKGROUND_FILTER_PRESETS,
  DEFAULT_BACKGROUND_FILTER,
  DEFAULT_BACKGROUND_ROTATION,
  hasActiveBackgroundFilter,
  type BackgroundFilterSettings,
  type BackgroundRotationSettings,
} from "@/lib/settings-storage"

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
  backgroundId: BackgroundId | null
  favoriteBackgroundIds?: string[]
  backgroundRotation?: BackgroundRotationSettings
  backgroundFilter: BackgroundFilterSettings
  onSelectBackground: (backgroundId: BackgroundId | null) => void
  onToggleFavorite?: (backgroundId: string) => void
  onChangeRotation?: (next: BackgroundRotationSettings) => void
  onChangeFilter: (next: BackgroundFilterSettings) => void
}

const BATCH_SIZE = 18

export function BackgroundSelector({
  open,
  onOpenChange,
  backgroundId,
  favoriteBackgroundIds = [],
  backgroundRotation = DEFAULT_BACKGROUND_ROTATION,
  backgroundFilter,
  onSelectBackground,
  onToggleFavorite,
  onChangeRotation,
  onChangeFilter,
}: BackgroundSelectorProps) {
  const [category, setCategory] = React.useState<"all" | BackgroundCategory>(
    "all"
  )
  const [mediaFilter, setMediaFilter] =
    React.useState<BackgroundMediaFilter>("all")
  const [favoritesOnly, setFavoritesOnly] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [visibleCount, setVisibleCount] = React.useState(BATCH_SIZE)
  const [panelView, setPanelView] = React.useState<
    "browse" | "mode" | "filters"
  >("browse")
  const loadMoreRef = React.useRef<HTMLDivElement>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const customBackgrounds = useCustomBackgrounds()

  const allBackgrounds = React.useMemo(
    () => [...customBackgrounds, ...backgrounds],
    [customBackgrounds]
  )

  const favoriteSet = React.useMemo(
    () => new Set(favoriteBackgroundIds),
    [favoriteBackgroundIds]
  )

  const activeBg = React.useMemo(() => {
    if (!backgroundId) return null
    if (backgroundId.startsWith("custom_")) {
      return customBackgrounds.find((c) => c.id === backgroundId) ?? null
    }
    return getBackgroundById(backgroundId)
  }, [backgroundId, customBackgrounds])
  const hasActiveFilter = hasActiveBackgroundFilter(backgroundFilter)

  const mediaPool = React.useMemo(() => {
    return allBackgrounds.filter((bg) => {
      if (favoritesOnly && !favoriteSet.has(bg.id)) return false
      if (mediaFilter !== "all" && bg.type !== mediaFilter) return false
      return true
    })
  }, [allBackgrounds, favoriteSet, favoritesOnly, mediaFilter])

  const categoryCounts = React.useMemo(() => {
    const counts: Record<"all" | BackgroundCategory, number> = {
      all: mediaPool.length,
      lofi: 0,
      cozy: 0,
      nature: 0,
      night: 0,
      minimal: 0,
      gaming: 0,
    }
    for (const bg of mediaPool) {
      counts[bg.category] += 1
    }
    return counts
  }, [mediaPool])

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return mediaPool.filter((bg) => {
      if (category !== "all" && bg.category !== category) return false
      if (q && !bg.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [category, mediaPool, query])

  const visibleItems = React.useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  )

  const autoSourceCounts = React.useMemo(
    () => ({
      combined: allBackgrounds.length,
      images: allBackgrounds.filter((b) => b.type === "image").length,
      videos: allBackgrounds.filter((b) => b.type === "video").length,
      favorites: allBackgrounds.filter((b) => favoriteSet.has(b.id)).length,
    }),
    [allBackgrounds, favoriteSet]
  )

  const autoCategoryCounts = React.useMemo(() => {
    const sourcePool = getBackgroundPool(
      backgroundRotation.source,
      "all",
      favoriteBackgroundIds,
      customBackgrounds
    )
    const counts: Record<"all" | BackgroundCategory, number> = {
      all: sourcePool.length,
      lofi: 0,
      cozy: 0,
      nature: 0,
      night: 0,
      minimal: 0,
      gaming: 0,
    }
    for (const bg of sourcePool) {
      counts[bg.category] += 1
    }
    return counts
  }, [backgroundRotation.source, customBackgrounds, favoriteBackgroundIds])

  const applyPoolIfNeeded = React.useCallback(
    (
      nextRotation: BackgroundRotationSettings,
      forceSwitch: boolean = false
    ) => {
      const pool = getBackgroundPool(
        nextRotation.source,
        nextRotation.category,
        favoriteBackgroundIds,
        customBackgrounds
      )
      if (pool.length === 0) return
      const alreadyInPool =
        backgroundId !== null && pool.some((b) => b.id === backgroundId)
      if (!forceSwitch && alreadyInPool) return

      if (nextRotation.order === "sequential") {
        const idx = pool.findIndex((b) => b.id === backgroundId)
        const next = pool[(idx + 1) % pool.length]
        if (next) onSelectBackground(next.id)
      } else {
        const candidates = pool.filter((b) => b.id !== backgroundId)
        const pickFrom = candidates.length > 0 ? candidates : pool
        const random = pickFrom[Math.floor(Math.random() * pickFrom.length)]
        if (random) onSelectBackground(random.id)
      }
    },
    [
      backgroundId,
      customBackgrounds,
      favoriteBackgroundIds,
      onSelectBackground,
    ]
  )

  React.useEffect(() => {
    const sentinel = loadMoreRef.current
    if (!sentinel || visibleCount >= filtered.length) return
    if (typeof IntersectionObserver === "undefined") return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) =>
            Math.min(filtered.length, prev + BATCH_SIZE)
          )
        }
      },
      { rootMargin: "120px" }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [filtered.length, visibleCount])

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
          className="flex w-[min(94vw,540px)] flex-col gap-3 overflow-hidden"
          style={{ maxHeight: "calc(100dvh - 5.5rem)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Background studio sections"
              className="inline-flex items-center gap-0.5 rounded-full bg-input/50 p-1"
            >
              <Button
                type="button"
                role="tab"
                aria-selected={panelView === "browse"}
                variant={panelView === "browse" ? "secondary" : "ghost"}
                size="xs"
                onClick={() => setPanelView("browse")}
                className="h-7 gap-1.5 rounded-full px-3 text-xs"
              >
                <ImageIcon className="size-3" />
                <span>Library ({filtered.length})</span>
              </Button>
              <Button
                type="button"
                role="tab"
                aria-selected={panelView === "filters"}
                variant={panelView === "filters" ? "secondary" : "ghost"}
                size="xs"
                onClick={() => setPanelView("filters")}
                className="h-7 gap-1.5 rounded-full px-3 text-xs"
              >
                <SlidersHorizontal className="size-3" />
                <span>Filters</span>
                {hasActiveFilter && (
                  <span className="size-1.5 rounded-full bg-primary" />
                )}
              </Button>
              {onChangeRotation && (
                <Button
                  type="button"
                  role="tab"
                  aria-selected={panelView === "mode"}
                  variant={panelView === "mode" ? "secondary" : "ghost"}
                  size="xs"
                  onClick={() => setPanelView("mode")}
                  className="h-7 gap-1.5 rounded-full px-3 text-xs"
                >
                  <RefreshCw className="size-3" />
                  <span>
                    {backgroundRotation.mode === "auto"
                      ? `Auto · ${formatRotationInterval(backgroundRotation.intervalSeconds)}`
                      : "Auto"}
                  </span>
                </Button>
              )}
            </div>

            <div className="flex items-center gap-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/mp4,video/webm"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ""
                  if (!file) return
                  const saved = await saveCustomBackground(file)
                  onSelectBackground(saved.id as BackgroundId)
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload custom background"
                className="gap-1 text-xs text-muted-foreground"
              >
                <Upload className="size-3" />
                <span>Upload</span>
              </Button>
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
              {activeBg && (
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
          </div>

          {panelView === "mode" && onChangeRotation ? (
            <div className="flex flex-col gap-3.5 py-0.5">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-muted-foreground">Mode</Label>
                <Tabs
                  value={backgroundRotation.mode}
                  onValueChange={(val) => {
                    if (val === "normal" || val === "auto") {
                      const nextRotation = {
                        ...backgroundRotation,
                        mode: val,
                      } as const
                      onChangeRotation(nextRotation)
                      if (val === "auto") {
                        applyPoolIfNeeded(nextRotation, !backgroundId)
                      }
                    }
                  }}
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="normal">Normal (Static)</TabsTrigger>
                    <TabsTrigger value="auto">Auto Change</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              {backgroundRotation.mode === "auto" && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">
                      Rotation Pool (Separate or Combined)
                    </Label>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                      {(
                        [
                          { id: "combined", label: "Combined" },
                          { id: "images", label: "Photos" },
                          { id: "videos", label: "Live" },
                          { id: "favorites", label: "Favorites" },
                        ] as const
                      ).map((opt) => {
                        const count = autoSourceCounts[opt.id]
                        const active = backgroundRotation.source === opt.id
                        return (
                          <Button
                            key={opt.id}
                            type="button"
                            variant={active ? "secondary" : "outline"}
                            size="xs"
                            disabled={count === 0 && !active}
                            onClick={() => {
                              const nextSourcePool = getBackgroundPool(
                                opt.id,
                                backgroundRotation.category,
                                favoriteBackgroundIds,
                                customBackgrounds
                              )
                              const nextCategory =
                                nextSourcePool.length > 0
                                  ? backgroundRotation.category
                                  : "all"
                              const nextRotation: BackgroundRotationSettings = {
                                ...backgroundRotation,
                                source: opt.id,
                                category: nextCategory,
                              }
                              onChangeRotation(nextRotation)
                              applyPoolIfNeeded(nextRotation)
                            }}
                            className="rounded-full text-xs"
                          >
                            <span>{opt.label}</span>
                            <span className="ml-1 font-mono text-[10px] opacity-60 tabular-nums">
                              {count}
                            </span>
                          </Button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">
                      Category Filter
                    </Label>
                    <div className="flex flex-wrap gap-1">
                      {BACKGROUND_CATEGORIES.map((cat) => {
                        const count = autoCategoryCounts[cat.id]
                        const active = backgroundRotation.category === cat.id
                        return (
                          <Button
                            key={cat.id}
                            type="button"
                            variant={active ? "secondary" : "outline"}
                            size="xs"
                            disabled={count === 0 && !active}
                            onClick={() => {
                              const nextRotation: BackgroundRotationSettings = {
                                ...backgroundRotation,
                                category: cat.id,
                              }
                              onChangeRotation(nextRotation)
                              applyPoolIfNeeded(nextRotation)
                            }}
                            className="rounded-full text-[11px]"
                          >
                            <span>{cat.label}</span>
                            <span className="ml-1 font-mono text-[10px] opacity-60 tabular-nums">
                              {count}
                            </span>
                          </Button>
                        )
                      })}
                    </div>
                  </div>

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
                    <div className="flex flex-wrap gap-1">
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
                      onClick={() => applyPoolIfNeeded(backgroundRotation, true)}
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
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap items-center gap-1">
                  {BACKGROUND_FILTER_PRESETS.map((preset) => {
                    const active = isPresetActive(
                      backgroundFilter,
                      preset.filter
                    )
                    return (
                      <Button
                        key={preset.id}
                        type="button"
                        variant={active ? "secondary" : "outline"}
                        size="xs"
                        onClick={() => onChangeFilter(preset.filter)}
                        className="rounded-full text-[11px]"
                      >
                        {preset.label}
                      </Button>
                    )
                  })}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  disabled={!hasActiveFilter}
                  onClick={() => onChangeFilter(DEFAULT_BACKGROUND_FILTER)}
                  className="gap-1 text-xs"
                >
                  <RotateCcw className="size-3" />
                  <span>Reset</span>
                </Button>
              </div>

              <ScrollArea
                className="min-h-0 shrink-0 overflow-hidden"
                style={{ height: "min(44dvh, 330px)" }}
              >
                <div className="flex flex-col gap-4 py-1 pr-3">
                  {FILTER_GROUPS.map((group) => (
                    <div key={group.title} className="flex flex-col gap-2.5">
                      <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                        {group.title}
                      </span>
                      <div className="grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2">
                        {group.items.map((item) => {
                          const value = backgroundFilter[item.key]
                          const displayValue =
                            item.key === "hueRotate" && value > 0
                              ? `+${value}${item.unit}`
                              : `${value}${item.unit}`
                          return (
                            <div
                              key={item.key}
                              className="flex flex-col gap-1.5"
                            >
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
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex h-9 min-w-[180px] flex-1 items-center gap-2 rounded-3xl bg-input/50 px-3 focus-within:ring-2 focus-within:ring-ring/40">
                  <Search className="size-3.5 shrink-0 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value)
                      setVisibleCount(BATCH_SIZE)
                    }}
                    placeholder="Filter backgrounds..."
                    aria-label="Filter backgrounds"
                    className="h-7 border-0 bg-transparent px-0 text-xs focus-visible:ring-0"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear filter"
                      onClick={() => {
                        setQuery("")
                        setVisibleCount(BATCH_SIZE)
                      }}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>

                <div
                  role="group"
                  aria-label="Media type"
                  className="inline-flex h-9 items-center gap-0.5 rounded-full bg-input/50 p-1"
                >
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "image", label: "Photos" },
                      { id: "video", label: "Live" },
                    ] as const
                  ).map((opt) => (
                    <Button
                      key={opt.id}
                      type="button"
                      variant={mediaFilter === opt.id ? "secondary" : "ghost"}
                      size="xs"
                      onClick={() => {
                        setMediaFilter(opt.id)
                        setVisibleCount(BATCH_SIZE)
                      }}
                      className="h-7 rounded-full px-2.5 text-[11px]"
                    >
                      {opt.label} (
                      {opt.id === "all"
                        ? BACKGROUND_MEDIA_COUNTS.all + customBackgrounds.length
                        : opt.id === "image"
                          ? BACKGROUND_MEDIA_COUNTS.image +
                            customBackgrounds.filter((c) => c.type === "image")
                              .length
                          : BACKGROUND_MEDIA_COUNTS.video +
                            customBackgrounds.filter((c) => c.type === "video")
                              .length}
                      )
                    </Button>
                  ))}
                  <Button
                    type="button"
                    variant={favoritesOnly ? "secondary" : "ghost"}
                    size="xs"
                    onClick={() => {
                      setFavoritesOnly((v) => !v)
                      setVisibleCount(BATCH_SIZE)
                    }}
                    aria-label="Filter favorites"
                    className="h-7 gap-1 rounded-full px-2 text-[11px]"
                  >
                    <Heart
                      className={
                        favoritesOnly ? "size-3 fill-rose-400 text-rose-400" : "size-3"
                      }
                    />
                    <span>{favoriteBackgroundIds.length}</span>
                  </Button>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Background categories"
                className="flex flex-wrap items-center gap-1"
              >
                {BACKGROUND_CATEGORIES.map((cat) => {
                  const count = categoryCounts[cat.id]
                  const active = category === cat.id
                  return (
                    <Button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      variant={active ? "secondary" : "ghost"}
                      size="xs"
                      disabled={count === 0 && !active}
                      onClick={() => {
                        setCategory(cat.id)
                        setVisibleCount(BATCH_SIZE)
                      }}
                      className="h-7 rounded-full px-2.5 text-[11px]"
                    >
                      <span>{cat.label}</span>
                      <span className="ml-1 font-mono text-[10px] opacity-60 tabular-nums">
                        {count}
                      </span>
                    </Button>
                  )
                })}
              </div>

              <ScrollArea
                className="min-h-0 shrink-0 overflow-hidden"
                style={{ height: "min(44dvh, 320px)" }}
              >
                {filtered.length === 0 ? (
                  <p className="py-10 text-center text-xs text-muted-foreground">
                    No backgrounds match &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  <div className="pr-3">
                    <div
                      role="radiogroup"
                      aria-label="Background scenes"
                      className="grid grid-cols-2 gap-2.5 sm:grid-cols-3"
                    >
                      {visibleItems.map((bg) => (
                        <BackgroundThumbnail
                          key={bg.id}
                          background={bg}
                          selected={backgroundId === bg.id}
                          isFavorite={favoriteSet.has(bg.id)}
                          isCustom={"isCustom" in bg}
                          onSelect={onSelectBackground}
                          onToggleFavorite={onToggleFavorite}
                          onDeleteCustom={async (id) => {
                            await deleteCustomBackground(id)
                            if (backgroundId === id) {
                              onSelectBackground(null)
                            }
                          }}
                        />
                      ))}
                    </div>
                    {visibleCount < filtered.length && (
                      <div
                        ref={loadMoreRef}
                        className="flex justify-center py-3"
                      >
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() =>
                            setVisibleCount((prev) =>
                              Math.min(filtered.length, prev + BATCH_SIZE)
                            )
                          }
                          className="text-xs text-muted-foreground"
                        >
                          Show more ({filtered.length - visibleCount} left)
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </ScrollArea>
            </>
          )}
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

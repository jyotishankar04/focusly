"use client"

import * as React from "react"
import { ChevronDown, Image as ImageIcon } from "lucide-react"
import { BackgroundThumbnail } from "@/components/background/BackgroundThumbnail"
import { ThemeSelector } from "@/components/theme/ThemeSelector"
import { Button } from "@/components/ui/button"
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BACKGROUND_CATEGORIES,
  backgrounds,
  getBackgroundById,
  type BackgroundCategory,
  type BackgroundId,
} from "@/lib/backgrounds"
import type { ThemeId } from "@/types/theme"

interface BackgroundSelectorProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  themeId: ThemeId
  backgroundId: BackgroundId | null
  onSelectTheme: (themeId: ThemeId) => void
  onSelectBackground: (backgroundId: BackgroundId | null) => void
}

export function BackgroundSelector({
  open,
  onOpenChange,
  themeId,
  backgroundId,
  onSelectTheme,
  onSelectBackground,
}: BackgroundSelectorProps) {
  const [category, setCategory] = React.useState<"all" | BackgroundCategory>(
    "all"
  )

  const activeBg = backgroundId ? getBackgroundById(backgroundId) : null
  const filtered =
    category === "all"
      ? backgrounds
      : backgrounds.filter((bg) => bg.category === category)

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-2 rounded-full px-3 text-sm font-medium opacity-85 hover:opacity-100"
            style={{ color: "var(--timer-fg)" }}
          />
        }
      >
        <ImageIcon className="size-4 opacity-80" />
        <span>{activeBg ? activeBg.name : "Pure Gradient"}</span>
        <ChevronDown className="size-3.5 opacity-60" />
      </PopoverTrigger>

      <PopoverContent align="end" side="top" className="w-[min(92vw,390px)]">
        <PopoverHeader className="flex flex-row items-center justify-between gap-2">
          <PopoverTitle>Backgrounds</PopoverTitle>
          {activeBg && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onSelectBackground(null)}
              className="text-xs text-muted-foreground"
            >
              Use Gradient
            </Button>
          )}
        </PopoverHeader>

        <Tabs
          value={category}
          onValueChange={(v) => setCategory(v as "all" | BackgroundCategory)}
        >
          <TabsList className="grid w-full grid-cols-5 rounded-full p-1">
            {BACKGROUND_CATEGORIES.map((cat) => (
              <TabsTrigger
                key={cat.id}
                value={cat.id}
                className="rounded-full px-1 text-[11px]"
              >
                {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <ScrollArea className="h-56">
          <div
            role="radiogroup"
            aria-label="Background scenes"
            className="grid grid-cols-2 gap-2.5 pr-3"
          >
            {filtered.map((bg) => (
              <BackgroundThumbnail
                key={bg.id}
                background={bg}
                selected={backgroundId === bg.id}
                onSelect={() => onSelectBackground(bg.id)}
              />
            ))}
          </div>
        </ScrollArea>

        <Separator />

        <div className="flex flex-col gap-2">
          <Label className="text-xs text-muted-foreground">Theme</Label>
          <ThemeSelector
            selectedTheme={themeId}
            onSelectTheme={onSelectTheme}
            compact
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}

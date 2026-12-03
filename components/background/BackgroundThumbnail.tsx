"use client"

import * as React from "react"
import { Check, Play } from "lucide-react"
import { preloadBackground } from "@/components/background/BackgroundLayer"
import type { BackgroundConfig } from "@/lib/backgrounds"
import { cn } from "@/lib/utils"

interface BackgroundThumbnailProps {
  background: BackgroundConfig
  selected: boolean
  onSelect: (id: BackgroundConfig["id"]) => void
}

export const BackgroundThumbnail = React.memo(function BackgroundThumbnail({
  background,
  selected,
  onSelect,
}: BackgroundThumbnailProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(background.id)}
      onMouseEnter={() => preloadBackground(background.src, background.type)}
      onFocus={() => preloadBackground(background.src, background.type)}
      className={cn(
        "group relative aspect-video w-full overflow-hidden rounded-xl border text-left transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        selected
          ? "border-primary ring-2 ring-primary/40"
          : "border-border/60 opacity-90 hover:opacity-100"
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={background.thumbSrc}
        alt={background.name}
        loading="lazy"
        decoding="async"
        className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
        style={{ objectPosition: background.position }}
      />

      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
        aria-hidden="true"
      />

      <span className="absolute inset-x-2 bottom-1.5 truncate text-[11px] font-medium text-white">
        {background.name}
      </span>

      {background.type === "video" && (
        <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
          <Play className="size-2.5 fill-current" />
          <span>Live</span>
        </span>
      )}

      {selected && (
        <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
          <Check className="size-3" />
        </span>
      )}
    </button>
  )
})

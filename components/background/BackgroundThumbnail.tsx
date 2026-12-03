"use client"

import * as React from "react"
import { Check, Heart, Play, Trash2 } from "lucide-react"
import { preloadBackground } from "@/components/background/BackgroundLayer"
import type { BackgroundConfig } from "@/lib/backgrounds"
import { cn } from "@/lib/utils"

interface BackgroundThumbnailProps {
  background: BackgroundConfig
  selected: boolean
  isFavorite?: boolean
  isCustom?: boolean
  onSelect: (id: BackgroundConfig["id"]) => void
  onToggleFavorite?: (id: BackgroundConfig["id"]) => void
  onDeleteCustom?: (id: BackgroundConfig["id"]) => void
}

export const BackgroundThumbnail = React.memo(function BackgroundThumbnail({
  background,
  selected,
  isFavorite = false,
  isCustom = false,
  onSelect,
  onToggleFavorite,
  onDeleteCustom,
}: BackgroundThumbnailProps) {
  return (
    <div
      className={cn(
        "group relative aspect-video w-full overflow-hidden rounded-xl border text-left transition-all",
        selected
          ? "border-primary ring-2 ring-primary/40"
          : "border-border/60 opacity-90 hover:opacity-100"
      )}
    >
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={() => onSelect(background.id)}
        onMouseEnter={() =>
          !isCustom && preloadBackground(background.src, background.type)
        }
        onFocus={() =>
          !isCustom && preloadBackground(background.src, background.type)
        }
        className="size-full text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {background.thumbSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={background.thumbSrc}
            alt={background.name}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
            style={{ objectPosition: background.position }}
          />
        ) : (
          <video
            src={background.src}
            muted
            playsInline
            preload="metadata"
            className="size-full object-cover"
          />
        )}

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
      </button>

      <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
        {onToggleFavorite && (
          <button
            type="button"
            aria-label={
              isFavorite ? `Unfavorite ${background.name}` : `Favorite ${background.name}`
            }
            onClick={(e) => {
              e.stopPropagation()
              onToggleFavorite(background.id)
            }}
            className={cn(
              "flex size-5 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition",
              isFavorite
                ? "opacity-100 text-rose-400"
                : "opacity-0 group-hover:opacity-100 hover:text-rose-300"
            )}
          >
            <Heart className={cn("size-3", isFavorite && "fill-current")} />
          </button>
        )}
        {isCustom && onDeleteCustom && (
          <button
            type="button"
            aria-label={`Delete ${background.name}`}
            onClick={(e) => {
              e.stopPropagation()
              onDeleteCustom(background.id)
            }}
            className="flex size-5 items-center justify-center rounded-full bg-black/60 text-white/80 opacity-0 backdrop-blur-sm transition group-hover:opacity-100 hover:text-destructive"
          >
            <Trash2 className="size-3" />
          </button>
        )}
        {selected && (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
            <Check className="size-3" />
          </span>
        )}
      </div>
    </div>
  )
})

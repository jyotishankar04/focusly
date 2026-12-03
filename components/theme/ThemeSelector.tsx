"use client"

import { Check } from "lucide-react"
import { THEME_LIST } from "@/lib/themes"
import { cn } from "@/lib/utils"
import type { ThemeId } from "@/types/theme"

interface ThemeSelectorProps {
  selectedTheme: ThemeId
  onSelectTheme: (themeId: ThemeId) => void
  compact?: boolean
  mini?: boolean
}

export function ThemeSelector({
  selectedTheme,
  onSelectTheme,
  compact = false,
  mini = false,
}: ThemeSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={cn(
        "grid",
        mini
          ? "grid-cols-6 gap-2"
          : compact
            ? "grid-cols-3 gap-2.5"
            : "grid-cols-3 gap-2.5 sm:grid-cols-5"
      )}
    >
      {THEME_LIST.map((theme) => {
        const isSelected = theme.id === selectedTheme
        return (
          <button
            key={theme.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={theme.name}
            title={theme.name}
            onClick={() => onSelectTheme(theme.id)}
            className="group flex flex-col items-center gap-1 text-center focus-visible:outline-none"
          >
            <div
              className={cn(
                "relative flex w-full items-center justify-center border transition-all",
                mini ? "h-8 rounded-lg" : "aspect-square rounded-xl",
                isSelected
                  ? "border-primary ring-2 ring-primary/40"
                  : "border-border/60 opacity-85 group-hover:opacity-100"
              )}
              style={{ background: theme.previewGradient }}
            >
              {isSelected && (
                <span
                  className={cn(
                    "flex items-center justify-center rounded-full bg-primary text-primary-foreground shadow",
                    mini ? "size-4" : "size-5"
                  )}
                >
                  <Check className={mini ? "size-2.5" : "size-3"} />
                </span>
              )}
            </div>
            <span
              className={cn(
                mini ? "text-[10px]" : "text-xs",
                isSelected ? "font-medium text-foreground" : "text-muted-foreground"
              )}
            >
              {theme.name}
            </span>
          </button>
        )
      })}
    </div>
  )
}

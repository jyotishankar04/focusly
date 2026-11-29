"use client"

import { Check } from "lucide-react"
import { THEME_LIST } from "@/lib/themes"
import { cn } from "@/lib/utils"
import type { ThemeId } from "@/types/theme"

interface ThemeSelectorProps {
  selectedTheme: ThemeId
  onSelectTheme: (themeId: ThemeId) => void
  compact?: boolean
}

export function ThemeSelector({
  selectedTheme,
  onSelectTheme,
  compact = false,
}: ThemeSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={cn(
        "grid gap-2.5",
        compact ? "grid-cols-3" : "grid-cols-3 sm:grid-cols-5"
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
            onClick={() => onSelectTheme(theme.id)}
            className="group flex flex-col items-center gap-1.5 text-center focus-visible:outline-none"
          >
            <div
              className={cn(
                "relative flex aspect-square w-full items-center justify-center rounded-xl border transition-all",
                isSelected
                  ? "border-primary ring-2 ring-primary/40"
                  : "border-border/60 opacity-85 group-hover:opacity-100"
              )}
              style={{ background: theme.previewGradient }}
            >
              {isSelected && (
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                  <Check className="size-3" />
                </span>
              )}
            </div>
            <span
              className={cn(
                "text-xs",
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

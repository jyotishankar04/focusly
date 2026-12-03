"use client"

import Link from "next/link"
import * as React from "react"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AppearanceSettings } from "@/components/customization/AppearanceSettings"
import { SoundSettings } from "@/components/customization/SoundSettings"
import { TimerSettings } from "@/components/customization/TimerSettings"
import type { ThemeId } from "@/types/theme"
import type {
  PomodoroSettings,
  SoundSettings as SoundSettingsType,
  TimerFontId,
  TimerPatternId,
} from "@/types/timer"

interface CustomizationDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  pattern: TimerPatternId
  themeId: ThemeId
  fontId: TimerFontId
  fontScale: number
  fullscreenFontScale: number
  pomodoroSettings: PomodoroSettings
  soundSettings: SoundSettingsType
  onSelectPattern: (pattern: TimerPatternId) => void
  onSelectTheme: (themeId: ThemeId) => void
  onSelectFont: (fontId: TimerFontId) => void
  onChangeFontScale: (fontScale: number) => void
  onChangeFullscreenFontScale: (fullscreenFontScale: number) => void
  onUpdatePomodoroSettings: (next: PomodoroSettings) => void
  onResetPomodoroDefaults: () => void
  onUpdateSoundSettings: (next: SoundSettingsType) => void
}

function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false)

  React.useEffect(() => {
    const mql = window.matchMedia("(max-width: 767px)")
    const update = () => setIsMobile(mql.matches)
    update()
    mql.addEventListener("change", update)
    return () => mql.removeEventListener("change", update)
  }, [])

  return isMobile
}

export function CustomizationDrawer({
  open,
  onOpenChange,
  pattern,
  themeId,
  fontId,
  fontScale,
  fullscreenFontScale,
  pomodoroSettings,
  soundSettings,
  onSelectPattern,
  onSelectTheme,
  onSelectFont,
  onChangeFontScale,
  onChangeFullscreenFontScale,
  onUpdatePomodoroSettings,
  onResetPomodoroDefaults,
  onUpdateSoundSettings,
}: CustomizationDrawerProps) {
  const isMobile = useIsMobile()

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={
          isMobile
            ? "max-h-[85dvh] overflow-y-auto rounded-t-3xl px-5 pb-8"
            : "w-full overflow-y-auto px-5 pb-8 sm:max-w-[380px]"
        }
      >
        <SheetHeader className="px-0 pt-5 pb-3">
          <SheetTitle className="text-lg font-semibold">Customize</SheetTitle>
          <SheetDescription className="sr-only">
            Customize timer appearance, durations, and sound settings.
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="appearance" className="flex flex-col gap-5">
          <TabsList className="grid w-full grid-cols-3 rounded-full p-1">
            <TabsTrigger value="appearance" className="rounded-full">
              Appearance
            </TabsTrigger>
            <TabsTrigger value="timer" className="rounded-full">
              Timer
            </TabsTrigger>
            <TabsTrigger value="sound" className="rounded-full">
              Sound
            </TabsTrigger>
          </TabsList>

          <TabsContent value="appearance" className="mt-0">
            <AppearanceSettings
              pattern={pattern}
              themeId={themeId}
              fontId={fontId}
              fontScale={fontScale}
              fullscreenFontScale={fullscreenFontScale}
              onSelectPattern={onSelectPattern}
              onSelectTheme={onSelectTheme}
              onSelectFont={onSelectFont}
              onChangeFontScale={onChangeFontScale}
              onChangeFullscreenFontScale={onChangeFullscreenFontScale}
            />
          </TabsContent>

          <TabsContent value="timer" className="mt-0">
            <TimerSettings
              settings={pomodoroSettings}
              onUpdateSettings={onUpdatePomodoroSettings}
              onResetDefaults={onResetPomodoroDefaults}
            />
          </TabsContent>

          <TabsContent value="sound" className="mt-0">
            <SoundSettings
              settings={soundSettings}
              onUpdateSettings={onUpdateSoundSettings}
            />
          </TabsContent>
        </Tabs>

        <div className="mt-auto flex flex-col gap-2 border-t border-border/60 pt-4">
          <Button
            nativeButton={false}
            render={<Link href="/settings" />}
            variant="ghost"
            size="sm"
            className="w-full justify-between rounded-xl"
          >
            <span>All Settings</span>
            <ArrowRight data-icon="inline-end" />
          </Button>
          <div className="flex items-center justify-between px-3 text-[11px] text-muted-foreground">
            <Link href="/about" className="hover:text-foreground">
              About Focusly
            </Link>
            <a
              href="https://p99engineering.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              by P99 Engineering
            </a>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

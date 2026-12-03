"use client"

import * as React from "react"
import {
  AlertTriangle,
  Bell,
  Check,
  Database,
  Download,
  Keyboard,
  Palette,
  Settings,
  Timer as TimerIcon,
  Upload,
  Volume2,
} from "lucide-react"
import { BackgroundSelector } from "@/components/background/BackgroundSelector"
import { AppearanceSettings } from "@/components/customization/AppearanceSettings"
import { SoundSettings } from "@/components/customization/SoundSettings"
import { TimerSettings } from "@/components/customization/TimerSettings"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { useAnalytics } from "@/hooks/useAnalytics"
import { usePwaInstall } from "@/hooks/usePwaInstall"
import { useSettings } from "@/hooks/useSettings"
import {
  parseImportedAnalytics,
  toDateKey,
} from "@/lib/analytics-utils"
import {
  getNotificationPermission,
  requestNotificationPermission,
} from "@/lib/notifications"
import {
  clearAllFocuslyData,
  DEFAULT_SETTINGS,
  sanitizeSettings,
  type FocuslySettings,
  type SettingsStorage,
} from "@/lib/settings-storage"
import { TIMER_PATTERNS } from "@/lib/timer-patterns"
import { cn } from "@/lib/utils"
import type { AnalyticsData, AnalyticsStorage } from "@/types/analytics"
import type { TimerMode, TimerPatternId } from "@/types/timer"

type SettingsSection =
  | "general"
  | "pomodoro"
  | "appearance"
  | "sound"
  | "keyboard"
  | "data"

const NAV_ITEMS: Array<{
  id: SettingsSection
  label: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  { id: "general", label: "General", icon: Settings },
  { id: "pomodoro", label: "Pomodoro", icon: TimerIcon },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "sound", label: "Sound", icon: Volume2 },
  { id: "keyboard", label: "Keyboard", icon: Keyboard },
  { id: "data", label: "Data", icon: Database },
]

const SHORTCUTS = [
  { key: "Space", action: "Start / Pause" },
  { key: "R", action: "Reset Timer" },
  { key: "F", action: "Toggle Fullscreen" },
  { key: "1", action: "Pomodoro" },
  { key: "2", action: "Countdown" },
  { key: "3", action: "Stopwatch" },
  { key: "T", action: "Open Theme Selector" },
  { key: "Esc", action: "Exit Fullscreen / Close Drawer" },
]

interface CombinedBackup {
  version: 1
  exportedAt?: string
  settings?: SettingsStorage
  analytics?: AnalyticsStorage
}

export function SettingsView() {
  const { settings, updateSettings } = useSettings()
  const { data: analyticsData, importAnalyticsData } = useAnalytics()
  const { canInstall, promptInstall } = usePwaInstall()
  const [section, setSection] = React.useState<SettingsSection>("general")
  const [bgPopoverOpen, setBgPopoverOpen] = React.useState(false)
  const [savedVisible, setSavedVisible] = React.useState(false)
  const [resetAllOpen, setResetAllOpen] = React.useState(false)
  const [pendingImport, setPendingImport] = React.useState<{
    settings?: FocuslySettings
    analytics?: AnalyticsData
  } | null>(null)
  const [importError, setImportError] = React.useState<string | null>(null)

  const fileInputRef = React.useRef<HTMLInputElement | null>(null)
  const savedTimerRef = React.useRef<number | null>(null)

  const saveWithFeedback = React.useCallback(
    (patch: Partial<FocuslySettings>) => {
      updateSettings(patch)
      setSavedVisible(true)
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current)
      }
      savedTimerRef.current = window.setTimeout(() => {
        setSavedVisible(false)
      }, 1600)
    },
    [updateSettings]
  )

  const handleToggleNotifications = async (checked: boolean) => {
    if (!checked) {
      saveWithFeedback({ notificationsEnabled: false })
      return
    }
    const perm = await requestNotificationPermission()
    saveWithFeedback({ notificationsEnabled: perm === "granted" })
  }

  const handleExportAll = () => {
    const payload: CombinedBackup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: { version: 1, data: settings },
      analytics: { version: 1, data: analyticsData },
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `focusly-backup-${toDateKey()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as Partial<CombinedBackup> &
        Partial<AnalyticsStorage>

      if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
        setImportError(
          "Unsupported or invalid Focusly backup file (expected version 1)."
        )
        return
      }

      // Support either combined backup or standalone analytics export
      if (parsed.settings || parsed.analytics) {
        const nextSettings =
          parsed.settings?.version === 1 && parsed.settings.data
            ? sanitizeSettings(parsed.settings.data)
            : undefined
        const nextAnalytics = parsed.analytics
          ? parseImportedAnalytics(JSON.stringify(parsed.analytics)) ?? undefined
          : undefined

        if (!nextSettings && !nextAnalytics) {
          setImportError("No valid settings or analytics found in file.")
          return
        }
        setImportError(null)
        setPendingImport({ settings: nextSettings, analytics: nextAnalytics })
        return
      }

      const standaloneAnalytics = parseImportedAnalytics(text)
      if (standaloneAnalytics) {
        setImportError(null)
        setPendingImport({ analytics: standaloneAnalytics })
        return
      }

      setImportError("Invalid Focusly JSON backup format.")
    } catch {
      setImportError("Could not parse JSON file.")
    }
  }

  const handleConfirmImport = () => {
    if (!pendingImport) return
    if (pendingImport.settings) {
      updateSettings(pendingImport.settings)
    }
    if (pendingImport.analytics) {
      importAnalyticsData(pendingImport.analytics)
    }
    setPendingImport(null)
    setSavedVisible(true)
  }

  const handleResetAllData = () => {
    clearAllFocuslyData()
    setResetAllOpen(false)
    window.location.reload()
  }

  return (
    <>
      <div className="flex shrink-0 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Settings
            className="size-6"
            style={{ color: "var(--timer-accent)" }}
          />
          <div className="flex flex-col">
            <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
            <p className="text-xs" style={{ color: "var(--timer-muted-fg)" }}>
              Customize how Focusly works for you.
            </p>
          </div>
        </div>

        {savedVisible && (
          <Badge variant="secondary" className="gap-1 rounded-full px-3 py-1">
            <Check className="size-3" />
            Saved
          </Badge>
        )}
      </div>

      {/* Two-Column Settings Layout */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 md:grid-cols-12">
        {/* Left Navigation (Desktop sidebar / Mobile pills) */}
        <nav
          aria-label="Settings sections"
          className="flex flex-row gap-1.5 overflow-x-auto pb-1 md:col-span-4 md:flex-col md:overflow-visible md:pb-0 lg:col-span-3"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = section === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  isActive
                    ? "bg-foreground/12 opacity-100"
                    : "border-transparent opacity-75 hover:bg-foreground/8 hover:opacity-100"
                )}
                style={{
                  borderColor: isActive
                    ? "var(--timer-border)"
                    : "transparent",
                }}
              >
                <Icon className="size-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Right Selected Settings Section */}
        <ScrollArea className="min-h-0 flex-1 md:col-span-8 lg:col-span-9">
          <div
            className="flex flex-col gap-6 rounded-2xl border p-6 backdrop-blur-xl"
            style={{
              backgroundColor: "var(--timer-glass-bg)",
              borderColor: "var(--timer-glass-border)",
            }}
          >
            {section === "general" && (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-base font-semibold">General</h2>
                  <p className="text-xs text-muted-foreground">
                    Default startup mode, pattern, background, and behavior
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">
                      Default Timer Mode
                    </Label>
                    <Select
                      value={settings.mode}
                      onValueChange={(v) => {
                        if (v) saveWithFeedback({ mode: v as TimerMode })
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="pomodoro">Pomodoro</SelectItem>
                          <SelectItem value="countdown">Countdown</SelectItem>
                          <SelectItem value="stopwatch">Stopwatch</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">
                      Default Timer Pattern
                    </Label>
                    <Select
                      value={settings.pattern}
                      onValueChange={(v) => {
                        if (v)
                          saveWithFeedback({ pattern: v as TimerPatternId })
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose pattern" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {TIMER_PATTERNS.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <Label className="text-sm font-medium">
                      Default Background
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Choose from Focusly&apos;s background library
                    </p>
                  </div>
                  <BackgroundSelector
                    open={bgPopoverOpen}
                    onOpenChange={setBgPopoverOpen}
                    backgroundId={settings.backgroundId}
                    favoriteBackgroundIds={settings.favoriteBackgroundIds}
                    backgroundRotation={settings.backgroundRotation}
                    backgroundFilter={settings.backgroundFilter}
                    onSelectBackground={(next) =>
                      saveWithFeedback({ backgroundId: next })
                    }
                    onToggleFavorite={(id) => {
                      const exists = settings.favoriteBackgroundIds.includes(id)
                      saveWithFeedback({
                        favoriteBackgroundIds: exists
                          ? settings.favoriteBackgroundIds.filter(
                              (item) => item !== id
                            )
                          : [id, ...settings.favoriteBackgroundIds],
                      })
                    }}
                    onChangeRotation={(next) =>
                      saveWithFeedback({ backgroundRotation: next })
                    }
                    onChangeFilter={(next) =>
                      saveWithFeedback({ backgroundFilter: next })
                    }
                  />
                </div>

                <Separator />

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <Label className="text-sm font-medium">
                        Daily Focus Goal
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Target daily focus duration shown in Analytics
                      </p>
                    </div>
                    <span className="font-mono text-xs font-medium tabular-nums">
                      {settings.dailyGoalMinutes >= 60
                        ? `${Math.floor(settings.dailyGoalMinutes / 60)}h ${
                            settings.dailyGoalMinutes % 60
                              ? `${settings.dailyGoalMinutes % 60}m`
                              : ""
                          }`.trim()
                        : `${settings.dailyGoalMinutes}m`}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[60, 120, 180, 240, 360, 480].map((mins) => (
                      <Button
                        key={mins}
                        type="button"
                        variant={
                          settings.dailyGoalMinutes === mins
                            ? "secondary"
                            : "outline"
                        }
                        size="xs"
                        onClick={() =>
                          saveWithFeedback({ dailyGoalMinutes: mins })
                        }
                        className="rounded-full text-xs"
                      >
                        {mins / 60}h
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <Label
                      htmlFor="general-auto-break"
                      className="text-sm font-medium"
                    >
                      Auto-start breaks
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Begin break automatically when a focus session finishes
                    </p>
                  </div>
                  <Switch
                    id="general-auto-break"
                    checked={settings.pomodoro.autoStartBreak}
                    onCheckedChange={(checked) =>
                      saveWithFeedback({
                        pomodoro: {
                          ...settings.pomodoro,
                          autoStartBreak: checked,
                        },
                      })
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <Label
                      htmlFor="general-auto-focus"
                      className="text-sm font-medium"
                    >
                      Auto-start focus sessions
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Begin next focus session automatically when break ends
                    </p>
                  </div>
                  <Switch
                    id="general-auto-focus"
                    checked={settings.pomodoro.autoStartFocus}
                    onCheckedChange={(checked) =>
                      saveWithFeedback({
                        pomodoro: {
                          ...settings.pomodoro,
                          autoStartFocus: checked,
                        },
                      })
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <Label
                      htmlFor="general-remember"
                      className="text-sm font-medium"
                    >
                      Remember Timer State
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Preserve mode and configured durations when reopening
                      Focusly
                    </p>
                  </div>
                  <Switch
                    id="general-remember"
                    checked={settings.rememberTimerState}
                    onCheckedChange={(checked) =>
                      saveWithFeedback({ rememberTimerState: checked })
                    }
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <Label className="flex items-center gap-2 text-sm font-medium">
                      <Bell className="size-4" />
                      Browser notifications
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      {getNotificationPermission() === "unsupported"
                        ? "Notifications are not supported in this browser."
                        : getNotificationPermission() === "denied"
                          ? "Notifications are blocked by your browser. Enable them from your browser settings."
                          : settings.notificationsEnabled &&
                              getNotificationPermission() === "granted"
                            ? "Notifications enabled — you will be notified when timers finish."
                            : "Get notified when a focus or break session completes."}
                    </p>
                  </div>
                  {getNotificationPermission() === "granted" ? (
                    <Button
                      type="button"
                      variant={
                        settings.notificationsEnabled ? "outline" : "default"
                      }
                      size="sm"
                      onClick={() =>
                        void handleToggleNotifications(
                          !settings.notificationsEnabled
                        )
                      }
                    >
                      {settings.notificationsEnabled
                        ? "Disable Notifications"
                        : "Enable Notifications"}
                    </Button>
                  ) : getNotificationPermission() === "default" ? (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => void handleToggleNotifications(true)}
                    >
                      Enable Notifications
                    </Button>
                  ) : null}
                </div>

                {canInstall && (
                  <>
                    <Separator />
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-col gap-0.5">
                        <Label className="text-sm font-medium">
                          Install Focusly
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Install Focusly on your device for a faster,
                          distraction-free experience.
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => void promptInstall()}
                      >
                        Install Focusly
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}

            {section === "pomodoro" && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-base font-semibold">Pomodoro</h2>
                  <p className="text-xs text-muted-foreground">
                    Changes apply to new sessions without interrupting an active
                    timer.
                  </p>
                </div>
                <TimerSettings
                  settings={settings.pomodoro}
                  onUpdateSettings={(next) =>
                    saveWithFeedback({ pomodoro: next })
                  }
                  onResetDefaults={() =>
                    saveWithFeedback({ pomodoro: DEFAULT_SETTINGS.pomodoro })
                  }
                />
              </div>
            )}

            {section === "appearance" && (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-base font-semibold">Appearance</h2>
                  <p className="text-xs text-muted-foreground">
                    Theme, timer visualization, typography, and motion
                  </p>
                </div>

                <AppearanceSettings
                  pattern={settings.pattern}
                  fontId={settings.fontId}
                  fontScale={settings.fontScale}
                  fullscreenFontScale={settings.fullscreenFontScale}
                  onSelectPattern={(next) =>
                    saveWithFeedback({ pattern: next })
                  }
                  onSelectFont={(next) => saveWithFeedback({ fontId: next })}
                  onChangeFontScale={(next) =>
                    saveWithFeedback({ fontScale: next })
                  }
                  onChangeFullscreenFontScale={(next) =>
                    saveWithFeedback({ fullscreenFontScale: next })
                  }
                />

                <Separator />

                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <Label
                      htmlFor="appearance-reduced-motion"
                      className="text-sm font-medium"
                    >
                      Reduced Motion
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Reduce animations and transitions throughout Focusly.
                    </p>
                  </div>
                  <Switch
                    id="appearance-reduced-motion"
                    checked={settings.reducedMotion}
                    onCheckedChange={(checked) =>
                      saveWithFeedback({ reducedMotion: checked })
                    }
                  />
                </div>
              </div>
            )}

            {section === "sound" && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-base font-semibold">Sound</h2>
                  <p className="text-xs text-muted-foreground">
                    Completion chimes and ambient study soundscapes
                  </p>
                </div>
                <SoundSettings
                  settings={settings.sound}
                  onUpdateSettings={(next) => saveWithFeedback({ sound: next })}
                />
              </div>
            )}

            {section === "keyboard" && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-base font-semibold">
                    Keyboard Shortcuts
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Quick controls on the timer screen
                  </p>
                </div>
                <div className="flex flex-col gap-2.5">
                  {SHORTCUTS.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4 rounded-xl border px-4 py-2.5 text-sm"
                      style={{
                        backgroundColor: "var(--timer-pill-bg)",
                        borderColor: "var(--timer-border)",
                      }}
                    >
                      <span className="opacity-85">{item.action}</span>
                      <kbd className="rounded-lg border border-foreground/15 bg-foreground/8 px-2.5 py-1 font-mono text-xs font-medium">
                        {item.key}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === "data" && (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-base font-semibold">Data</h2>
                  <p className="text-xs text-muted-foreground">
                    Export, restore, or clear your local settings and analytics
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-sm font-medium">
                      Export Focusly Data
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Download your settings and analytics as a JSON file.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleExportAll}
                  >
                    <Download data-icon="inline-start" />
                    Export Data
                  </Button>
                </div>

                <Separator />

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-sm font-medium">
                      Import Focusly Data
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Restore previously exported Focusly settings or analytics.
                    </p>
                  </div>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json"
                      className="sr-only"
                      onChange={handleFileChange}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload data-icon="inline-start" />
                      Import Data
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Danger Zone */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-destructive/40 bg-destructive/10 p-4">
                  <div className="flex flex-col gap-1">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-destructive">
                      <AlertTriangle className="size-4" />
                      Danger Zone — Reset Focusly Data
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      This will permanently remove your settings, analytics,
                      session history, and preferences.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => setResetAllOpen(true)}
                  >
                    Reset All Data
                  </Button>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Reset All Confirmation */}
      <Dialog open={resetAllOpen} onOpenChange={setResetAllOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset all Focusly data?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. All settings, analytics, and session
              history will be removed from this browser.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetAllOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleResetAllData}
            >
              Reset Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Confirmation */}
      <Dialog
        open={pendingImport !== null}
        onOpenChange={(open) => {
          if (!open) setPendingImport(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Import Focusly data?</DialogTitle>
            <DialogDescription>
              This will replace your current{" "}
              {pendingImport?.settings && pendingImport?.analytics
                ? "settings and analytics"
                : pendingImport?.settings
                  ? "settings"
                  : "analytics"}{" "}
              with the imported backup.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingImport(null)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleConfirmImport}>
              Import
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Error */}
      <Dialog
        open={importError !== null}
        onOpenChange={(open) => {
          if (!open) setImportError(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Unable to import file</DialogTitle>
            <DialogDescription>{importError}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" onClick={() => setImportError(null)}>
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

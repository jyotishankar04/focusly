"use client"

import { AnalyticsActions } from "@/components/analytics/AnalyticsActions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { normalizePomodoroSettings } from "@/lib/timer-engine"
import type { PomodoroSettings } from "@/types/timer"

interface TimerSettingsProps {
  settings: PomodoroSettings
  onUpdateSettings: (next: PomodoroSettings) => void
  onResetDefaults: () => void
}

function clampInt(raw: string, min: number, max: number, fallback: number) {
  const n = Number.parseInt(raw, 10)
  if (Number.isNaN(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

export function TimerSettings({
  settings: rawSettings,
  onUpdateSettings,
  onResetDefaults,
}: TimerSettingsProps) {
  const settings = normalizePomodoroSettings(rawSettings)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <h3 className="text-sm font-semibold">Pomodoro Durations</h3>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pomo-focus" className="text-xs text-muted-foreground">
              Focus (min)
            </Label>
            <Input
              id="pomo-focus"
              type="number"
              min={1}
              max={180}
              value={settings.focusMinutes}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  focusMinutes: clampInt(e.target.value, 1, 180, 25),
                })
              }
              className="text-center font-mono tabular-nums"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pomo-short-break" className="text-xs text-muted-foreground">
              Short break (min)
            </Label>
            <Input
              id="pomo-short-break"
              type="number"
              min={1}
              max={60}
              value={settings.shortBreakMinutes}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  shortBreakMinutes: clampInt(e.target.value, 1, 60, 5),
                })
              }
              className="text-center font-mono tabular-nums"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pomo-long-break" className="text-xs text-muted-foreground">
              Long break (min)
            </Label>
            <Input
              id="pomo-long-break"
              type="number"
              min={1}
              max={90}
              value={settings.longBreakMinutes}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  longBreakMinutes: clampInt(e.target.value, 1, 90, 15),
                })
              }
              className="text-center font-mono tabular-nums"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="pomo-sessions"
              className="text-xs text-muted-foreground"
            >
              Sessions / cycle
            </Label>
            <Input
              id="pomo-sessions"
              type="number"
              min={1}
              max={12}
              value={settings.sessionsBeforeLongBreak}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  sessionsBeforeLongBreak: clampInt(e.target.value, 1, 12, 4),
                })
              }
              className="text-center font-mono tabular-nums"
            />
          </div>
        </div>
      </div>

      <Separator />

      <div className="flex flex-col gap-4">
        <h3 className="text-sm font-semibold">Flow</h3>

        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <Label htmlFor="auto-start-break" className="text-sm font-medium">
              Auto-start break
            </Label>
            <p className="text-xs text-muted-foreground">
              Begin break automatically when focus ends
            </p>
          </div>
          <Switch
            id="auto-start-break"
            checked={settings.autoStartBreak}
            onCheckedChange={(checked) =>
              onUpdateSettings({ ...settings, autoStartBreak: checked })
            }
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <Label htmlFor="auto-start-focus" className="text-sm font-medium">
              Auto-start focus
            </Label>
            <p className="text-xs text-muted-foreground">
              Begin next focus session when break ends
            </p>
          </div>
          <Switch
            id="auto-start-focus"
            checked={settings.autoStartFocus}
            onCheckedChange={(checked) =>
              onUpdateSettings({ ...settings, autoStartFocus: checked })
            }
          />
        </div>
      </div>

      <Separator />

      <div className="flex justify-end">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onResetDefaults}
        >
          Reset to defaults (25 / 5 / 4)
        </Button>
      </div>

      <Separator />

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-sm font-semibold">Analytics</h3>
          <p className="text-xs text-muted-foreground">
            Export, restore, or clear your local focus history
          </p>
        </div>
        <AnalyticsActions />
      </div>
    </div>
  )
}

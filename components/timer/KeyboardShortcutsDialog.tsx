"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface KeyboardShortcutsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const SHORTCUTS = [
  { key: "Space", action: "Start / Pause timer" },
  { key: "R", action: "Reset current timer" },
  { key: "F", action: "Toggle fullscreen mode" },
  { key: "1", action: "Switch to Pomodoro" },
  { key: "2", action: "Switch to Countdown" },
  { key: "3", action: "Switch to Stopwatch" },
  { key: "T", action: "Open Theme & Scene selector" },
  { key: "Esc", action: "Exit fullscreen or close panel" },
]

export function KeyboardShortcutsDialog({
  open,
  onOpenChange,
}: KeyboardShortcutsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
          <DialogDescription>
            Quick controls for distraction-free studying.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2.5 pt-2">
          {SHORTCUTS.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 rounded-xl bg-muted/40 px-3.5 py-2 text-sm"
            >
              <span className="text-muted-foreground">{item.action}</span>
              <kbd className="rounded-lg border border-border bg-background px-2.5 py-1 font-mono text-xs font-medium text-foreground shadow-xs">
                {item.key}
              </kbd>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

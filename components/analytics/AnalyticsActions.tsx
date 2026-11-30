"use client"

import * as React from "react"
import { Download, RotateCcw, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAnalytics } from "@/hooks/useAnalytics"
import { parseImportedAnalytics, toDateKey } from "@/lib/analytics-utils"
import type { AnalyticsData } from "@/types/analytics"

interface AnalyticsActionsProps {
  showImport?: boolean
  showReset?: boolean
}

export function AnalyticsActions({
  showImport = true,
  showReset = true,
}: AnalyticsActionsProps) {
  const { resetAnalytics, exportAnalyticsJson, importAnalyticsData } =
    useAnalytics()
  const [resetOpen, setResetOpen] = React.useState(false)
  const [pendingImport, setPendingImport] = React.useState<AnalyticsData | null>(
    null
  )
  const [importError, setImportError] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)

  const handleExport = () => {
    const json = exportAnalyticsJson()
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `focusly-analytics-${toDateKey()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    const text = await file.text()
    const parsed = parseImportedAnalytics(text)
    if (!parsed) {
      setImportError(
        "Invalid Focusly analytics file. Please select a valid v1 JSON export."
      )
      return
    }
    setImportError(null)
    setPendingImport(parsed)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {showImport && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="sr-only"
            onChange={handleFileChange}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-full border px-3.5 backdrop-blur-md"
            style={{
              backgroundColor: "var(--timer-pill-bg)",
              borderColor: "var(--timer-border)",
              color: "var(--timer-fg)",
            }}
          >
            <Upload data-icon="inline-start" />
            Import
          </Button>
        </>
      )}

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleExport}
        className="rounded-full border px-3.5 backdrop-blur-md"
        style={{
          backgroundColor: "var(--timer-pill-bg)",
          borderColor: "var(--timer-border)",
          color: "var(--timer-fg)",
        }}
      >
        <Download data-icon="inline-start" />
        Export
      </Button>

      {showReset && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setResetOpen(true)}
          className="rounded-full border px-3.5 backdrop-blur-md"
          style={{
            backgroundColor: "var(--timer-pill-bg)",
            borderColor: "var(--timer-border)",
            color: "var(--timer-fg)",
          }}
        >
          <RotateCcw data-icon="inline-start" />
          Reset
        </Button>
      )}

      {/* Reset Confirmation Dialog */}
      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset analytics?</DialogTitle>
            <DialogDescription>
              This will permanently delete your focus history and statistics.
              Your timer settings will not be affected. This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                resetAnalytics()
                setResetOpen(false)
              }}
            >
              Reset Analytics
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Confirmation Dialog */}
      <Dialog
        open={pendingImport !== null}
        onOpenChange={(open) => {
          if (!open) setPendingImport(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Import analytics?</DialogTitle>
            <DialogDescription>
              This will replace your current local analytics data with the
              selected backup.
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
            <Button
              type="button"
              onClick={() => {
                if (pendingImport) {
                  importAnalyticsData(pendingImport)
                  setPendingImport(null)
                }
              }}
            >
              Import
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Error Dialog */}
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
    </div>
  )
}

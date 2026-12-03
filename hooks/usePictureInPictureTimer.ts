"use client"

import * as React from "react"
import type { TimerMode, TimerStatus } from "@/types/timer"

interface DocumentPictureInPictureApi {
  window: Window | null
  requestWindow: (options?: {
    width?: number
    height?: number
  }) => Promise<Window>
}

interface UsePictureInPictureTimerOptions {
  formattedTime: string
  mode: TimerMode
  phaseLabel: string
  status: TimerStatus
  progress: number
  task?: string
  onToggle: () => void
  onReset: () => void
}

function getDocPip(): DocumentPictureInPictureApi | undefined {
  if (typeof window === "undefined") return undefined
  return (
    window as unknown as {
      documentPictureInPicture?: DocumentPictureInPictureApi
    }
  ).documentPictureInPicture
}

export function usePictureInPictureTimer({
  formattedTime,
  mode,
  phaseLabel,
  status,
  progress,
  task,
  onToggle,
  onReset,
}: UsePictureInPictureTimerOptions) {
  const [isOpen, setIsOpen] = React.useState(false)
  const pipWindowRef = React.useRef<Window | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const videoRef = React.useRef<HTMLVideoElement | null>(null)

  const onToggleRef = React.useRef(onToggle)
  const onResetRef = React.useRef(onReset)
  React.useEffect(() => {
    onToggleRef.current = onToggle
    onResetRef.current = onReset
  }, [onReset, onToggle])

  const isSupported = React.useMemo(() => {
    if (typeof window === "undefined") return false
    if (getDocPip()) return true
    return (
      typeof document !== "undefined" &&
      "pictureInPictureEnabled" in document &&
      document.pictureInPictureEnabled
    )
  }, [])

  const drawCanvasFrame = React.useCallback(
    (
      canvas: HTMLCanvasElement,
      opts: {
        formattedTime: string
        phaseLabel: string
        status: TimerStatus
        progress: number
        task?: string
      }
    ) => {
      const ctx = canvas.getContext("2d")
      if (!ctx) return
      const w = canvas.width
      const h = canvas.height

      const grad = ctx.createLinearGradient(0, 0, w, h)
      grad.addColorStop(0, "#121324")
      grad.addColorStop(1, "#09090d")
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)

      // Top label
      ctx.fillStyle = "rgba(248, 247, 252, 0.68)"
      ctx.font = "600 18px Inter, system-ui, sans-serif"
      ctx.textAlign = "center"
      ctx.fillText(opts.phaseLabel.toUpperCase(), w / 2, 46)

      // Main time
      ctx.fillStyle = "#ffffff"
      ctx.font = "700 84px Inter, system-ui, sans-serif"
      ctx.fillText(opts.formattedTime, w / 2, 136)

      // Task or status
      ctx.fillStyle = "rgba(196, 181, 253, 0.9)"
      ctx.font = "500 17px Inter, system-ui, sans-serif"
      const subtitle =
        opts.task?.trim() ||
        (opts.status === "running"
          ? "Running"
          : opts.status === "paused"
            ? "Paused"
            : "Ready")
      ctx.fillText(subtitle.slice(0, 38), w / 2, 178)

      // Progress bar
      const barW = w - 80
      const barX = 40
      const barY = 204
      ctx.fillStyle = "rgba(255, 255, 255, 0.14)"
      ctx.fillRect(barX, barY, barW, 6)
      ctx.fillStyle = "#c4b5fd"
      const clamped = Math.max(0, Math.min(1, opts.progress))
      ctx.fillRect(barX, barY, barW * clamped, 6)
    },
    []
  )

  const syncDocumentPip = React.useCallback(
    (
      win: Window,
      opts: {
        formattedTime: string
        mode: TimerMode
        phaseLabel: string
        status: TimerStatus
        progress: number
        task?: string
      }
    ) => {
      const doc = win.document
      const timeEl = doc.getElementById("pip-time")
      const phaseEl = doc.getElementById("pip-phase")
      const taskEl = doc.getElementById("pip-task")
      const toggleEl = doc.getElementById("pip-toggle")
      const barEl = doc.getElementById("pip-bar")

      if (timeEl) timeEl.textContent = opts.formattedTime
      if (phaseEl) phaseEl.textContent = `${opts.mode.toUpperCase()} · ${opts.phaseLabel}`
      if (taskEl) {
        taskEl.textContent = opts.task?.trim() || ""
        taskEl.style.display = opts.task?.trim() ? "block" : "none"
      }
      if (toggleEl) {
        toggleEl.textContent =
          opts.status === "running"
            ? "Pause"
            : opts.status === "paused"
              ? "Resume"
              : "Start"
      }
      if (barEl) {
        const pct = Math.max(0, Math.min(100, Math.round(opts.progress * 100)))
        barEl.style.width = `${pct}%`
      }
    },
    []
  )

  // Keep open PiP window synced on every tick
  React.useEffect(() => {
    if (!isOpen) return
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      syncDocumentPip(pipWindowRef.current, {
        formattedTime,
        mode,
        phaseLabel,
        status,
        progress,
        task,
      })
    }
    if (canvasRef.current) {
      drawCanvasFrame(canvasRef.current, {
        formattedTime,
        phaseLabel,
        status,
        progress,
        task,
      })
    }
  }, [
    drawCanvasFrame,
    formattedTime,
    isOpen,
    mode,
    phaseLabel,
    progress,
    status,
    syncDocumentPip,
    task,
  ])

  const close = React.useCallback(async () => {
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      pipWindowRef.current.close()
    }
    pipWindowRef.current = null

    if (
      typeof document !== "undefined" &&
      document.pictureInPictureElement &&
      document.exitPictureInPicture
    ) {
      await document.exitPictureInPicture().catch(() => {})
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
      videoRef.current.remove()
      videoRef.current = null
    }
    canvasRef.current = null
    setIsOpen(false)
  }, [])

  const open = React.useCallback(async () => {
    if (typeof window === "undefined") return

    const docPip = getDocPip()
    if (docPip) {
      const pipWin = await docPip.requestWindow({ width: 320, height: 190 })
      pipWindowRef.current = pipWin

      const doc = pipWin.document
      doc.title = "Focusly Mini Timer"
      doc.body.style.cssText =
        "margin:0;height:100vh;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(145deg,#131426,#09090d);color:#f8f7fc;font-family:Inter,system-ui,-apple-system,sans-serif;padding:16px 18px;box-sizing:border-box;user-select:none;"

      doc.body.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span id="pip-phase" style="font-size:11px;font-weight:600;letter-spacing:0.06em;color:rgba(248,247,252,0.65);text-transform:uppercase;"></span>
          <span style="width:7px;height:7px;border-radius:999px;background:#c4b5fd;box-shadow:0 0 8px #c4b5fd;"></span>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
          <div id="pip-time" style="font-size:46px;font-weight:700;line-height:1;letter-spacing:-0.03em;font-variant-numeric:tabular-nums;"></div>
          <div id="pip-task" style="font-size:11px;color:#c4b5fd;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:none;"></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div style="height:4px;width:100%;border-radius:999px;background:rgba(255,255,255,0.12);overflow:hidden;">
            <div id="pip-bar" style="height:100%;width:0%;border-radius:999px;background:#c4b5fd;transition:width 0.3s ease;"></div>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:8px;">
            <button id="pip-toggle" type="button" style="flex:1;cursor:pointer;border:0;border-radius:999px;background:#f8f7fc;color:#09090d;font-size:12px;font-weight:600;padding:7px 14px;"></button>
            <button id="pip-reset" type="button" style="cursor:pointer;border:1px solid rgba(255,255,255,0.16);border-radius:999px;background:rgba(255,255,255,0.06);color:#f8f7fc;font-size:12px;font-weight:500;padding:7px 12px;">Reset</button>
          </div>
        </div>
      `

      doc
        .getElementById("pip-toggle")
        ?.addEventListener("click", () => onToggleRef.current())
      doc
        .getElementById("pip-reset")
        ?.addEventListener("click", () => onResetRef.current())

      pipWin.addEventListener("pagehide", () => {
        pipWindowRef.current = null
        setIsOpen(false)
      })

      syncDocumentPip(pipWin, {
        formattedTime,
        mode,
        phaseLabel,
        status,
        progress,
        task,
      })
      setIsOpen(true)
      return
    }

    // Fallback: Canvas Video Picture-in-Picture
    if (
      typeof document !== "undefined" &&
      document.pictureInPictureEnabled
    ) {
      const canvas = document.createElement("canvas")
      canvas.width = 480
      canvas.height = 240
      canvasRef.current = canvas
      drawCanvasFrame(canvas, {
        formattedTime,
        phaseLabel,
        status,
        progress,
        task,
      })

      const video = document.createElement("video")
      video.muted = true
      video.playsInline = true
      video.style.position = "fixed"
      video.style.opacity = "0"
      video.style.pointerEvents = "none"
      video.style.width = "1px"
      video.style.height = "1px"
      document.body.appendChild(video)
      videoRef.current = video

      video.srcObject = canvas.captureStream(2)
      await video.play()
      await video.requestPictureInPicture()

      video.addEventListener("leavepictureinpicture", () => {
        video.srcObject = null
        video.remove()
        videoRef.current = null
        canvasRef.current = null
        setIsOpen(false)
      })

      setIsOpen(true)
    }
  }, [
    drawCanvasFrame,
    formattedTime,
    mode,
    phaseLabel,
    progress,
    status,
    syncDocumentPip,
    task,
  ])

  const toggle = React.useCallback(() => {
    if (isOpen) {
      void close()
    } else {
      void open()
    }
  }, [close, isOpen, open])

  React.useEffect(() => {
    return () => {
      if (pipWindowRef.current && !pipWindowRef.current.closed) {
        pipWindowRef.current.close()
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null
        videoRef.current.remove()
      }
    }
  }, [])

  return {
    isSupported,
    isOpen,
    toggle,
  }
}

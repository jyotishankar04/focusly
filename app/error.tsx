"use client"

import { AlertTriangle, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#1b1c36] px-6 text-center text-[#f8f7fc]">
      <div className="flex max-w-sm flex-col items-center gap-4 rounded-3xl border border-white/15 bg-white/8 p-8 backdrop-blur-xl">
        <div className="flex size-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
          <AlertTriangle className="size-5 text-[#c4b5fd]" />
        </div>
        <h1 className="text-xl font-semibold">Something went wrong.</h1>
        <p className="text-sm text-white/70">
          Your focus settings and analytics are safely stored locally.
        </p>
        <div className="mt-2 flex items-center gap-2.5">
          <Button
            type="button"
            onClick={() => reset()}
            className="rounded-full bg-[#f3e8ff] px-5 text-[#19172b]"
          >
            <RotateCcw data-icon="inline-start" />
            Reload Focusly
          </Button>
        </div>
      </div>
    </main>
  )
}

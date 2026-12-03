import Link from "next/link"
import { WifiOff } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#1b1c36] px-6 text-center text-[#f8f7fc]">
      <div className="flex max-w-sm flex-col items-center gap-4 rounded-3xl border border-white/15 bg-white/8 p-8 backdrop-blur-xl">
        <div className="flex size-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
          <WifiOff className="size-5 text-[#c4b5fd]" />
        </div>
        <h1 className="text-xl font-semibold">You&apos;re offline.</h1>
        <p className="text-sm text-white/70">
          Focusly still works without an internet connection.
        </p>
        <Button
          nativeButton={false}
          render={<Link href="/" />}
          className="mt-2 rounded-full bg-[#f3e8ff] px-6 text-[#19172b]"
        >
          Go to Timer
        </Button>
      </div>
    </main>
  )
}

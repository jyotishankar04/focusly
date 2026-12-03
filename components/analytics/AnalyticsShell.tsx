"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  CalendarDays,
  Clock,
  Info,
  LayoutDashboard,
  Settings,
} from "lucide-react"
import { ThemeProvider } from "@/components/theme/ThemeProvider"
import { useSettings } from "@/hooks/useSettings"
import { cn } from "@/lib/utils"

export function AnalyticsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { settings } = useSettings()

  const isHistory = pathname === "/analytics/history"
  const isSettings = pathname === "/settings"
  const isAbout = pathname === "/about"
  const isAnalytics = pathname.startsWith("/analytics")

  return (
    <ThemeProvider
      themeId={settings.theme}
      sceneId={settings.sceneId}
      backgroundId={settings.backgroundId}
      backgroundFilter={settings.backgroundFilter}
      fontId={settings.fontId}
      fontScale={settings.fontScale}
      fullscreenFontScale={settings.fullscreenFontScale}
      reducedMotion={settings.reducedMotion}
    >
      <div
        className="flex min-h-dvh w-full flex-col lg:h-dvh lg:flex-row lg:overflow-hidden"
        style={
          {
            "--timer-surface":
              "color-mix(in srgb, var(--popover) 90%, transparent)",
            "--timer-glass-bg":
              "color-mix(in srgb, var(--popover) 84%, transparent)",
            "--timer-glass-border":
              "color-mix(in srgb, var(--foreground) 12%, transparent)",
            "--timer-border":
              "color-mix(in srgb, var(--foreground) 12%, transparent)",
            "--timer-pill-bg":
              "color-mix(in srgb, var(--popover) 80%, transparent)",
          } as React.CSSProperties
        }
      >
        {/* Desktop Sidebar (Fixed) */}
        <aside
          className="hidden w-60 shrink-0 flex-col justify-between border-r p-5 backdrop-blur-xl lg:flex lg:h-dvh"
          style={{
            backgroundColor: "var(--timer-surface)",
            borderColor: "var(--timer-border)",
          }}
        >
          <div className="flex flex-col gap-6">
            <Link href="/" className="flex items-center gap-2.5 px-2">
              <span
                className="size-5 rounded-full border-[3px]"
                style={{ borderColor: "var(--timer-accent)" }}
                aria-hidden="true"
              />
              <span className="text-lg font-semibold tracking-tight">
                Focusly
              </span>
            </Link>

            <nav className="flex flex-col gap-1.5" aria-label="Primary">
              <Link
                href="/"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium opacity-75 transition hover:bg-foreground/8 hover:opacity-100"
              >
                <Clock className="size-4" />
                <span>Timer</span>
              </Link>

              <Link
                href="/analytics"
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isAnalytics && !isHistory
                    ? "bg-foreground/12 opacity-100"
                    : "opacity-80 hover:bg-foreground/8 hover:opacity-100"
                )}
              >
                <BarChart3 className="size-4" />
                <span>Analytics</span>
              </Link>

              <div className="ml-4 flex flex-col gap-1 border-l border-foreground/12 pl-3">
                <Link
                  href="/analytics"
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
                    isAnalytics && !isHistory
                      ? "bg-foreground/10 opacity-100"
                      : "opacity-70 hover:opacity-100"
                  )}
                >
                  <LayoutDashboard className="size-3.5" />
                  <span>Overview</span>
                </Link>
                <Link
                  href="/analytics/history"
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
                    isHistory
                      ? "bg-foreground/10 opacity-100"
                      : "opacity-70 hover:opacity-100"
                  )}
                >
                  <CalendarDays className="size-3.5" />
                  <span>Daily History</span>
                </Link>
              </div>

              <Link
                href="/settings"
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isSettings
                    ? "bg-foreground/12 opacity-100"
                    : "opacity-80 hover:bg-foreground/8 hover:opacity-100"
                )}
              >
                <Settings className="size-4" />
                <span>Settings</span>
              </Link>

              <Link
                href="/about"
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isAbout
                    ? "bg-foreground/12 opacity-100"
                    : "opacity-80 hover:bg-foreground/8 hover:opacity-100"
                )}
              >
                <Info className="size-4" />
                <span>About</span>
              </Link>
            </nav>
          </div>

          <div className="flex flex-col gap-1 px-2">
            <p
              className="text-xs leading-relaxed italic"
              style={{ color: "var(--timer-muted-fg)" }}
            >
              &ldquo;Consistent focus builds real progress.&rdquo;
            </p>
            <a
              href="https://p99engineering.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-medium opacity-70 transition hover:opacity-100"
            >
              A product by P99 Engineering
            </a>
          </div>
        </aside>

        {/* Mobile Top Nav */}
        <header
          className="flex items-center justify-between border-b px-4 py-3 backdrop-blur-xl lg:hidden"
          style={{
            backgroundColor: "var(--timer-surface)",
            borderColor: "var(--timer-border)",
          }}
        >
          <Link href="/" className="flex items-center gap-2">
            <span
              className="size-4 rounded-full border-[2.5px]"
              style={{ borderColor: "var(--timer-accent)" }}
              aria-hidden="true"
            />
            <span className="text-base font-semibold">Focusly</span>
          </Link>

          <nav className="flex items-center gap-1.5" aria-label="Mobile navigation">
            <Link
              href="/"
              className="rounded-full px-3 py-1.5 text-xs font-medium opacity-75 hover:bg-foreground/8 hover:opacity-100"
            >
              Timer
            </Link>
            <Link
              href="/analytics"
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium",
                isAnalytics && !isHistory
                  ? "bg-foreground/12"
                  : "opacity-75 hover:bg-foreground/8"
              )}
            >
              Overview
            </Link>
            <Link
              href="/analytics/history"
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium",
                isHistory ? "bg-foreground/12" : "opacity-75 hover:bg-foreground/8"
              )}
            >
              History
            </Link>
            <Link
              href="/settings"
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium",
                isSettings ? "bg-foreground/12" : "opacity-75 hover:bg-foreground/8"
              )}
            >
              Settings
            </Link>
            <Link
              href="/about"
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium",
                isAbout ? "bg-foreground/12" : "opacity-75 hover:bg-foreground/8"
              )}
            >
              About
            </Link>
          </nav>
        </header>

        {/* Main Content (Fixed frame on desktop, cards scroll internally) */}
        <main
          className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-6 backdrop-blur-[2px] sm:px-8 sm:py-8 lg:overflow-hidden"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--popover) 24%, transparent)",
          }}
        >
          <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-6">
            {children}
          </div>
        </main>
      </div>
    </ThemeProvider>
  )
}

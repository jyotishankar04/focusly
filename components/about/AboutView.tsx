"use client"

import Link from "next/link"
import { ArrowLeft, ExternalLink, Info, Layers, ShieldCheck, Sparkles } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

const PRINCIPLES = [
  {
    title: "Understanding before building",
    description:
      "Clarifying the core problem, target audience, and essential features for a focused initial version.",
  },
  {
    title: "The practical path",
    description:
      "Choosing sensible architectures that support the product reliably without unnecessary complexity.",
  },
  {
    title: "Showing the work",
    description:
      "Direct collaboration, transparent milestones, clear ownership, and complete source code handover.",
  },
]

const SERVICES = [
  "SaaS Products & MVPs",
  "Web Applications",
  "AI Applications",
  "Mobile Apps",
  "Backend & APIs",
  "Internal Tools & Automation",
]

const PROCESS = ["Discover", "Plan", "Design", "Engineer", "Test", "Launch"]

export function AboutView() {
  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Info
            className="size-6"
            style={{ color: "var(--timer-accent)" }}
          />
          <div className="flex flex-col">
            <h1 className="text-2xl font-semibold tracking-tight">
              About Focusly
            </h1>
            <p className="text-xs" style={{ color: "var(--timer-muted-fg)" }}>
              A calm, local-first study timer built by P99 Engineering
            </p>
          </div>
        </div>

        <Button
          nativeButton={false}
          render={<Link href="/" />}
          variant="ghost"
          size="sm"
          className="rounded-full border px-4 backdrop-blur-md"
          style={{
            backgroundColor: "var(--timer-pill-bg)",
            borderColor: "var(--timer-border)",
            color: "var(--timer-fg)",
          }}
        >
          <ArrowLeft data-icon="inline-start" />
          Back to Timer
        </Button>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-5 pr-3 pb-4">
          {/* About Focusly */}
          <section
            className="flex flex-col gap-4 rounded-2xl border p-6 backdrop-blur-xl"
            style={{
              backgroundColor: "var(--timer-glass-bg)",
              borderColor: "var(--timer-glass-border)",
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles
                  className="size-4"
                  style={{ color: "var(--timer-accent)" }}
                />
                <h2 className="text-base font-semibold">
                  Designed for Deep Focus
                </h2>
              </div>
              <Badge variant="secondary" className="rounded-full">
                Local-First PWA
              </Badge>
            </div>

            <p
              className="text-sm leading-relaxed"
              style={{ color: "var(--timer-muted-fg)" }}
            >
              Focusly is an ambient study and focus timer built around one
              simple workflow: open the app, choose Pomodoro, Countdown, or
              Stopwatch, and focus without distractions. All settings, session
              history, and analytics stay private on your device in{" "}
              <code className="rounded bg-foreground/10 px-1.5 py-0.5 font-mono text-xs text-foreground">
                localStorage
              </code>{" "}
              and work offline.
            </p>
          </section>

          {/* P99 Engineering */}
          <section
            className="flex flex-col gap-5 rounded-2xl border p-6 backdrop-blur-xl"
            style={{
              backgroundColor: "var(--timer-glass-bg)",
              borderColor: "var(--timer-glass-border)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <Layers
                    className="size-4"
                    style={{ color: "var(--timer-accent)" }}
                  />
                  <h2 className="text-base font-semibold">P99 Engineering</h2>
                </div>
                <p
                  className="text-xs"
                  style={{ color: "var(--timer-muted-fg)" }}
                >
                  Product engineering studio based in India · p99engineering.com
                </p>
              </div>

              <Button
                nativeButton={false}
                render={
                  <a
                    href="https://p99engineering.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
                size="sm"
                className="rounded-full px-4"
                style={{
                  backgroundColor: "var(--timer-accent-tip)",
                  color: "var(--timer-accent-fg)",
                }}
              >
                <span>Visit p99engineering.com</span>
                <ExternalLink data-icon="inline-end" />
              </Button>
            </div>

            <p
              className="text-sm leading-relaxed"
              style={{ color: "var(--timer-muted-fg)" }}
            >
              P99 Engineering builds software for startups, founders, and
              growing teams—focused on shipping products that feel{" "}
              <span className="italic text-foreground">
                &ldquo;considered, all the way through&rdquo;
              </span>{" "}
              by aligning interface craft, clean architecture, and long-term
              reliability.
            </p>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {PRINCIPLES.map((item) => (
                <div
                  key={item.title}
                  className="flex flex-col gap-1.5 rounded-xl border p-4"
                  style={{
                    backgroundColor: "var(--timer-pill-bg)",
                    borderColor: "var(--timer-border)",
                  }}
                >
                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--timer-muted-fg)" }}
                  >
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <Separator />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-2.5">
                <h3 className="text-xs font-semibold tracking-wider uppercase opacity-75">
                  Engineering Services
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {SERVICES.map((service) => (
                    <Badge
                      key={service}
                      variant="secondary"
                      className="rounded-full px-3 py-1 text-xs font-normal"
                    >
                      {service}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="text-xs font-semibold tracking-wider uppercase opacity-75">
                  How We Work
                </h3>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {PROCESS.map((step, idx) => (
                    <span key={step} className="flex items-center gap-1.5">
                      <span
                        className="rounded-full border px-2.5 py-0.5 font-medium"
                        style={{
                          backgroundColor: "var(--timer-pill-bg)",
                          borderColor: "var(--timer-border)",
                        }}
                      >
                        {step}
                      </span>
                      {idx < PROCESS.length - 1 && (
                        <span className="opacity-40">→</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Privacy Note */}
          <section
            className="flex items-center gap-3 rounded-2xl border px-5 py-4 text-xs backdrop-blur-xl"
            style={{
              backgroundColor: "var(--timer-glass-bg)",
              borderColor: "var(--timer-glass-border)",
              color: "var(--timer-muted-fg)",
            }}
          >
            <ShieldCheck
              className="size-4 shrink-0"
              style={{ color: "var(--timer-accent)" }}
            />
            <span>
              Zero telemetry, zero accounts, and zero external tracking. Export
              or reset your local data anytime in{" "}
              <Link href="/settings" className="underline hover:text-foreground">
                Settings → Data
              </Link>
              .
            </span>
          </section>
        </div>
      </ScrollArea>
    </>
  )
}

import type { Metadata, Viewport } from "next"
import {
  Geist,
  Geist_Mono,
  Inter,
  Lora,
  Nunito,
  Space_Grotesk,
} from "next/font/google"
import { PwaManager } from "@/components/pwa/PwaManager"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
})

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
})

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://focusly.app"
  ),
  title: "Focusly — Focus Timer by P99 Engineering",
  description:
    "A beautiful, distraction-free focus timer built by P99 Engineering (p99engineering.com).",
  creator: "P99 Engineering",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icons/icon-192.png",
  },
  openGraph: {
    title: "Focusly — Focus Timer by P99 Engineering",
    description:
      "A beautiful, distraction-free focus timer built by P99 Engineering.",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Focusly — Focus Timer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Focusly — Focus Timer by P99 Engineering",
    description:
      "A beautiful, distraction-free focus timer built by P99 Engineering.",
    images: ["/og-image.png"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Focusly",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1b1c36",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full antialiased",
        geistSans.variable,
        geistMono.variable,
        spaceGrotesk.variable,
        lora.variable,
        nunito.variable,
        "font-sans",
        inter.variable
      )}
    >
      <body className="min-h-full flex flex-col">
        <TooltipProvider>
          {children}
          <PwaManager />
        </TooltipProvider>
      </body>
    </html>
  )
}

"use client"

import * as React from "react"

export interface ViewportSize {
  width: number
  height: number
}

export function useViewportSize(): ViewportSize {
  const [size, setSize] = React.useState<ViewportSize>({
    width: 1280,
    height: 800,
  })

  React.useEffect(() => {
    const update = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }
    update()
    window.addEventListener("resize", update, { passive: true })
    return () => window.removeEventListener("resize", update)
  }, [])

  return size
}

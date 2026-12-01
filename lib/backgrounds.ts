export type BackgroundId =
  | "ocean-sunrise"
  | "forest-mist"
  | "cozy-cafe"
  | "fireplace-cabin"
  | "rainy-window"
  | "minimalist-workspace"
  | "ocean-sunset"
  | "misty-mountains"
  | "mountain-sunset"
  | "moonlit-desert"
  | "rainy-city"
  | "teal-forest"

export type BackgroundCategory = "nature" | "cozy" | "minimal" | "night"

export type OverlayStrength = "dark" | "medium" | "light"

export interface BackgroundConfig {
  id: BackgroundId
  name: string
  src: string
  thumbSrc: string
  category: BackgroundCategory
  overlay: OverlayStrength
  position: string
}

export const DEFAULT_BACKGROUND_ID: BackgroundId = "ocean-sunset"

export const BACKGROUND_CATEGORIES: Array<{
  id: "all" | BackgroundCategory
  label: string
}> = [
  { id: "all", label: "All" },
  { id: "nature", label: "Nature" },
  { id: "cozy", label: "Cozy" },
  { id: "minimal", label: "Minimal" },
  { id: "night", label: "Night" },
]

export const backgrounds: BackgroundConfig[] = [
  {
    id: "ocean-sunset",
    name: "Ocean Sunset",
    src: "/backgrounds/ocean-sunset.webp",
    thumbSrc: "/backgrounds/thumbs/ocean-sunset-thumb.webp",
    category: "nature",
    overlay: "medium",
    position: "center 60%",
  },
  {
    id: "ocean-sunrise",
    name: "Ocean Sunrise",
    src: "/backgrounds/ocean-sunrise.webp",
    thumbSrc: "/backgrounds/thumbs/ocean-sunrise-thumb.webp",
    category: "nature",
    overlay: "medium",
    position: "center 60%",
  },
  {
    id: "misty-mountains",
    name: "Misty Mountains",
    src: "/backgrounds/misty-mountains.webp",
    thumbSrc: "/backgrounds/thumbs/misty-mountains-thumb.webp",
    category: "nature",
    overlay: "light",
    position: "center 45%",
  },
  {
    id: "mountain-sunset",
    name: "Mountain Sunset",
    src: "/backgrounds/mountain-sunset.webp",
    thumbSrc: "/backgrounds/thumbs/mountain-sunset-thumb.webp",
    category: "nature",
    overlay: "medium",
    position: "center 55%",
  },
  {
    id: "forest-mist",
    name: "Forest Mist",
    src: "/backgrounds/forest-mist.webp",
    thumbSrc: "/backgrounds/thumbs/forest-mist-thumb.webp",
    category: "nature",
    overlay: "medium",
    position: "center center",
  },
  {
    id: "teal-forest",
    name: "Teal Forest",
    src: "/backgrounds/teal-forest.webp",
    thumbSrc: "/backgrounds/thumbs/teal-forest-thumb.webp",
    category: "nature",
    overlay: "medium",
    position: "center center",
  },
  {
    id: "cozy-cafe",
    name: "Cozy Cafe",
    src: "/backgrounds/cozy-cafe.webp",
    thumbSrc: "/backgrounds/thumbs/cozy-cafe-thumb.webp",
    category: "cozy",
    overlay: "light",
    position: "center 55%",
  },
  {
    id: "fireplace-cabin",
    name: "Fireplace Cabin",
    src: "/backgrounds/fireplace-cabin.webp",
    thumbSrc: "/backgrounds/thumbs/fireplace-cabin-thumb.webp",
    category: "cozy",
    overlay: "dark",
    position: "center 55%",
  },
  {
    id: "rainy-window",
    name: "Rainy Window",
    src: "/backgrounds/rainy-window.webp",
    thumbSrc: "/backgrounds/thumbs/rainy-window-thumb.webp",
    category: "cozy",
    overlay: "dark",
    position: "center center",
  },
  {
    id: "rainy-city",
    name: "Rainy City",
    src: "/backgrounds/rainy-city.webp",
    thumbSrc: "/backgrounds/thumbs/rainy-city-thumb.webp",
    category: "cozy",
    overlay: "dark",
    position: "center center",
  },
  {
    id: "minimalist-workspace",
    name: "Minimal Workspace",
    src: "/backgrounds/minimalist-workspace.webp",
    thumbSrc: "/backgrounds/thumbs/minimalist-workspace-thumb.webp",
    category: "minimal",
    overlay: "light",
    position: "center 55%",
  },
  {
    id: "moonlit-desert",
    name: "Moonlit Desert",
    src: "/backgrounds/moonlit-desert.webp",
    thumbSrc: "/backgrounds/thumbs/moonlit-desert-thumb.webp",
    category: "night",
    overlay: "dark",
    position: "center 40%",
  },
]

export function getBackgroundById(id?: string | null): BackgroundConfig {
  return (
    backgrounds.find((bg) => bg.id === id) ??
    backgrounds.find((bg) => bg.id === DEFAULT_BACKGROUND_ID) ??
    backgrounds[0]
  )
}

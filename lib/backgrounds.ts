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
  | "sunset-library-study"
  | "midnight-coding-by-the-rainy-window"
  | "cozy-winter-study-by-lamplight"
  | "rainy-train-ride-study"
  | "sunlit-morning-study-by-the-window"
  | "rainy-cafe-study-by-amber-light"
  | "late-night-balcony-study"
  | "rainy-study-in-amber-light"
  | "two-friends-studying-at-sunset"
  | "sunset-study-by-the-window"
  | "cozy-rainy-night-study"
  | "sunset-watcher-on-the-ridge"
  | "headphones-over-a-blue-hour-city"
  | "quiet-cafe-by-the-rainy-window"
  | "quiet-cafe-by-the-rainy-window-2"
  | "rival-beneath-the-crimson-moon"
  | "moonlit-mountain-lake-retreat"
  | "neon-cherry-blossom-cat-cafe"
  | "rainy-anime-bedroom-with-sleeping-cat"
  | "sunset-wanderer-beneath-autumn-skies"
  | "twilight-sakura-street-with-fuji-views"
  | "rainy-autumn-cafe-street-at-night"
  | "sunset-cove-between-rocky-cliffs"
  | "cozy-moonlit-bedroom-workspace"
  | "whimsical-twilight-forest-lantern-clearing"
  | "cozy-cat-desk-under-moonlit-skies"
  | "neon-shadows-in-the-parking-garage"
  | "moonlit-coastal-drive"
  | "midnight-muscle-on-the-desert-road"
  | "neon-rainy-city-sports-car"
  | "dusky-charcoal-wave-vignette"
  | "misty-mountain-lake-at-twilight"
  | "rainy-window-cafe-glow"
  | "warm-geometric-facets-with-cream-glow"
  | "misty-evergreen-valley-at-dawn"
  | "cozy-amber-reading-nook"
  | "rainy-night-bokeh-through-glass"
  | "soft-central-glow-on-dark-gradient"
  | "calm-starry-night-nebula"
  | "warm-amber-glow-in-deep-brown"
  | "misty-midnight-blue-vignette"

export type BackgroundCategory =
  | "nature"
  | "cozy"
  | "lofi"
  | "minimal"
  | "night"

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
  { id: "lofi", label: "Lo-fi" },
  { id: "cozy", label: "Cozy" },
  { id: "nature", label: "Nature" },
  { id: "night", label: "Night" },
  { id: "minimal", label: "Minimal" },
]

function bg(
  id: BackgroundId,
  name: string,
  category: BackgroundCategory,
  overlay: OverlayStrength = "medium",
  position: string = "center center"
): BackgroundConfig {
  return {
    id,
    name,
    src: `/backgrounds/${id}.webp`,
    thumbSrc: `/backgrounds/thumbs/${id}-thumb.webp`,
    category,
    overlay,
    position,
  }
}

export const backgrounds: BackgroundConfig[] = [
  bg("ocean-sunset", "Ocean Sunset", "nature", "medium", "center 60%"),
  bg("ocean-sunrise", "Ocean Sunrise", "nature", "medium", "center 60%"),
  bg("misty-mountains", "Misty Mountains", "nature", "light", "center 45%"),
  bg("mountain-sunset", "Mountain Sunset", "nature", "medium", "center 55%"),
  bg("forest-mist", "Forest Mist", "nature", "medium"),
  bg("teal-forest", "Teal Forest", "nature", "medium"),
  bg("cozy-cafe", "Cozy Cafe", "cozy", "light", "center 55%"),
  bg("fireplace-cabin", "Fireplace Cabin", "cozy", "dark", "center 55%"),
  bg("rainy-window", "Rainy Window", "cozy", "dark"),
  bg("rainy-city", "Rainy City", "cozy", "dark"),
  bg("minimalist-workspace", "Minimal Workspace", "minimal", "light", "center 55%"),
  bg("moonlit-desert", "Moonlit Desert", "night", "dark", "center 40%"),

  // Lo-fi Study & Anime Scenes
  bg("sunset-library-study", "Sunset Library Study", "lofi", "medium"),
  bg("midnight-coding-by-the-rainy-window", "Midnight Coding", "lofi", "dark"),
  bg("cozy-winter-study-by-lamplight", "Winter Study by Lamplight", "cozy", "dark"),
  bg("rainy-train-ride-study", "Rainy Train Ride Study", "lofi", "dark"),
  bg("sunlit-morning-study-by-the-window", "Sunlit Morning Study", "cozy", "light"),
  bg("rainy-cafe-study-by-amber-light", "Rainy Cafe Amber Light", "cozy", "dark"),
  bg("late-night-balcony-study", "Late-Night Balcony Study", "night", "dark"),
  bg("rainy-study-in-amber-light", "Rainy Study Amber Light", "cozy", "dark"),
  bg("two-friends-studying-at-sunset", "Two Friends at Sunset", "lofi", "medium"),
  bg("sunset-study-by-the-window", "Sunset Study Window", "lofi", "medium"),
  bg("cozy-rainy-night-study", "Cozy Rainy Night Study", "cozy", "dark"),
  bg("sunset-watcher-on-the-ridge", "Sunset Watcher Ridge", "nature", "medium"),
  bg("headphones-over-a-blue-hour-city", "Blue-Hour City", "lofi", "dark"),
  bg("quiet-cafe-by-the-rainy-window", "Quiet Cafe Rainy Window", "cozy", "dark"),
  bg("quiet-cafe-by-the-rainy-window-2", "Quiet Cafe Dusk", "cozy", "dark"),
  bg("rival-beneath-the-crimson-moon", "Crimson Moon", "lofi", "dark"),
  bg("moonlit-mountain-lake-retreat", "Moonlit Mountain Lake", "night", "dark"),
  bg("neon-cherry-blossom-cat-cafe", "Neon Sakura Cat Cafe", "lofi", "dark"),
  bg("rainy-anime-bedroom-with-sleeping-cat", "Rainy Bedroom & Cat", "lofi", "dark"),
  bg("sunset-wanderer-beneath-autumn-skies", "Autumn Skies Wanderer", "lofi", "medium"),
  bg("twilight-sakura-street-with-fuji-views", "Twilight Sakura & Fuji", "lofi", "medium"),
  bg("rainy-autumn-cafe-street-at-night", "Rainy Autumn Cafe Street", "cozy", "dark"),
  bg("sunset-cove-between-rocky-cliffs", "Sunset Cove Cliffs", "nature", "medium"),
  bg("cozy-moonlit-bedroom-workspace", "Moonlit Bedroom Desk", "lofi", "dark"),
  bg("whimsical-twilight-forest-lantern-clearing", "Twilight Lantern Forest", "lofi", "dark"),
  bg("cozy-cat-desk-under-moonlit-skies", "Cat Desk Moonlit Skies", "lofi", "dark"),
  bg("neon-shadows-in-the-parking-garage", "Neon Garage", "night", "dark"),
  bg("moonlit-coastal-drive", "Moonlit Coastal Drive", "night", "dark"),
  bg("midnight-muscle-on-the-desert-road", "Midnight Desert Road", "night", "dark"),
  bg("neon-rainy-city-sports-car", "Neon Rainy City", "night", "dark"),
  bg("dusky-charcoal-wave-vignette", "Charcoal Wave Vignette", "minimal", "dark"),
  bg("misty-mountain-lake-at-twilight", "Misty Twilight Lake", "nature", "dark"),
  bg("rainy-window-cafe-glow", "Rainy Window Cafe Glow", "cozy", "dark"),
  bg("warm-geometric-facets-with-cream-glow", "Warm Geometric Facets", "minimal", "light"),
  bg("misty-evergreen-valley-at-dawn", "Misty Evergreen Valley", "nature", "medium"),
  bg("cozy-amber-reading-nook", "Amber Reading Nook", "cozy", "dark"),
  bg("rainy-night-bokeh-through-glass", "Rainy Night Bokeh", "cozy", "dark"),
  bg("soft-central-glow-on-dark-gradient", "Soft Central Glow", "minimal", "dark"),
  bg("calm-starry-night-nebula", "Starry Night Nebula", "night", "dark"),
  bg("warm-amber-glow-in-deep-brown", "Warm Amber Gradient", "minimal", "dark"),
  bg("misty-midnight-blue-vignette", "Midnight Blue Vignette", "minimal", "dark"),
]

export function getBackgroundById(id?: string | null): BackgroundConfig {
  return (
    backgrounds.find((bgItem) => bgItem.id === id) ??
    backgrounds.find((bgItem) => bgItem.id === DEFAULT_BACKGROUND_ID) ??
    backgrounds[0]
  )
}

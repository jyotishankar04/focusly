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
  // Matte-black images
  | "bluerays"
  | "boy-resting-in-a-sunset-meadow-4k"
  | "cat-at-night-bus-stop-4k"
  | "cats-at-a-window-over-the-bay-4k"
  | "cats-watching-the-sea-4k"
  | "cat-with-headphones-on-a-rainy-day-4k"
  | "cherry-blossom-tokyo-skyline-4k"
  | "cherry-blossom-train-crossing-4k"
  | "cherrypop"
  | "cliffside-castle-above-the-clouds-4k"
  | "colorful-townhouses-at-twilight-4k"
  | "display"
  | "glassmorphism-4"
  | "glowing-torii-gate-forest-4k"
  | "hillside-cafe-over-city-at-night-4k"
  | "japanese-street-at-dusk-4k"
  | "lazy-cats-on-a-sunny-wall-4k"
  | "matte-37-4k"
  | "matte-45-4k"
  | "matte-54-4k"
  | "matte-62-4k"
  | "mediterranean-bay-cliff-town-4k"
  | "mediterranean-coastal-village-4k"
  | "pirate-ship-tropical-beach-4k"
  | "quiet-japanese-street-summer-4k"
  | "red-cabin-alpine-lake-4k"
  | "rocket-launch-into-a-starry-sky-4k"
  | "samurai-maple-waterfall-4k"
  | "samurai-under-a-red-maple-facing-mount-fuji-4k"
  | "sequoia-blue"
  | "shin-chan-and-shiro-on-a-rainy-street-4k"
  | "sports-car-country-road-4k"
  | "sunset-over-misty-hills-4k"
  | "tahoe-light"
  | "ventura-dark"
  // Matte-black live video wallpapers
  | "black-cat-looking-at-you-live"
  | "but-why-frozen-journey-live"
  | "call-of-duty-ghost-operator-live"
  | "call-of-duty-sound-live-wallpaper-live"
  | "cat-sunlight-garden-live"
  | "cod-ghosts-live"
  | "cod-ghost-smoke-live"
  | "ferrari-f1-live"
  | "flower-bookstore-live"
  | "furry-lofi-study-break-live"
  | "mclaren-765lt-spider-blossom-street-live"
  | "miles-morales-in-the-snow-spider-man-live"
  | "miles-morales-lonely-winter-street-spiderman-live"
  | "minecraft-sakura-blossom-house-live"
  | "mystery-shack-sunny-forest-gravity-falls-live"
  | "shinchan-and-shiro-relaxing-on-water-lily-live"
  | "spider-man-hanging-on-wall-marvels-spider-man-live"
  | "spiderman-marvel-rivals-live"
  | "spider-man-night-city-watcher-live"
  | "spider-man-x-venom-live"
  | "summer-village-coastal-live"
  | "supercar-under-sakura-blossoms-live"
  | "torii-gate-forest-live"

export type BackgroundCategory =
  | "nature"
  | "cozy"
  | "lofi"
  | "minimal"
  | "night"
  | "gaming"

export type BackgroundMediaFilter = "all" | "image" | "video"

export type OverlayStrength = "dark" | "medium" | "light"

export interface BackgroundConfig {
  id: BackgroundId
  name: string
  src: string
  thumbSrc: string
  type: "image" | "video"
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
  { id: "gaming", label: "Gaming & Auto" },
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
    type: "image",
    category,
    overlay,
    position,
  }
}

function liveBg(
  id: BackgroundId,
  name: string,
  category: BackgroundCategory,
  overlay: OverlayStrength = "dark",
  position: string = "center center"
): BackgroundConfig {
  return {
    id,
    name,
    src: `/backgrounds/videos/${id}.mp4`,
    thumbSrc: `/backgrounds/thumbs/${id}-thumb.webp`,
    type: "video",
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
  bg("neon-shadows-in-the-parking-garage", "Neon Garage", "gaming", "dark"),
  bg("moonlit-coastal-drive", "Moonlit Coastal Drive", "gaming", "dark"),
  bg("midnight-muscle-on-the-desert-road", "Midnight Desert Road", "gaming", "dark"),
  bg("neon-rainy-city-sports-car", "Neon Rainy City", "gaming", "dark"),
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

  // Matte-Black Collection (Optimized WebP)
  bg("bluerays", "Blue Rays", "minimal", "dark"),
  bg("cherrypop", "Cherry Pop", "minimal", "medium"),
  bg("display", "Display Abstract", "minimal", "dark"),
  bg("glassmorphism-4", "Glassmorphism", "minimal", "medium"),
  bg("sequoia-blue", "Sequoia Blue", "nature", "dark"),
  bg("tahoe-light", "Tahoe Light", "nature", "light"),
  bg("ventura-dark", "Ventura Dark", "minimal", "dark"),
  bg("matte-37-4k", "Matte Abstract 37", "minimal", "dark"),
  bg("matte-45-4k", "Matte Abstract 45", "minimal", "dark"),
  bg("matte-54-4k", "Matte Abstract 54", "minimal", "dark"),
  bg("matte-62-4k", "Matte Abstract 62", "minimal", "dark"),
  bg("boy-resting-in-a-sunset-meadow-4k", "Sunset Meadow", "lofi", "medium"),
  bg("cat-at-night-bus-stop-4k", "Night Bus Stop Cat", "lofi", "dark"),
  bg("cats-at-a-window-over-the-bay-4k", "Cats Over the Bay", "cozy", "medium"),
  bg("cats-watching-the-sea-4k", "Cats Watching Sea", "cozy", "medium"),
  bg("cat-with-headphones-on-a-rainy-day-4k", "Rainy Headphones Cat", "lofi", "dark"),
  bg("cherry-blossom-tokyo-skyline-4k", "Tokyo Sakura Skyline", "lofi", "medium"),
  bg("cherry-blossom-train-crossing-4k", "Sakura Train Crossing", "lofi", "medium"),
  bg("cliffside-castle-above-the-clouds-4k", "Cliffside Castle", "nature", "medium"),
  bg("colorful-townhouses-at-twilight-4k", "Twilight Townhouses", "cozy", "dark"),
  bg("glowing-torii-gate-forest-4k", "Glowing Torii Forest", "night", "dark"),
  bg("hillside-cafe-over-city-at-night-4k", "Hillside Night Cafe", "cozy", "dark"),
  bg("japanese-street-at-dusk-4k", "Japanese Street Dusk", "lofi", "dark"),
  bg("lazy-cats-on-a-sunny-wall-4k", "Lazy Cats Sunny Wall", "cozy", "light"),
  bg("mediterranean-bay-cliff-town-4k", "Mediterranean Cliff Town", "nature", "light"),
  bg("mediterranean-coastal-village-4k", "Coastal Village", "nature", "light"),
  bg("pirate-ship-tropical-beach-4k", "Tropical Beach Ship", "nature", "medium"),
  bg("quiet-japanese-street-summer-4k", "Quiet Summer Street", "lofi", "medium"),
  bg("red-cabin-alpine-lake-4k", "Red Cabin Alpine Lake", "nature", "medium"),
  bg("rocket-launch-into-a-starry-sky-4k", "Starry Rocket Launch", "night", "dark"),
  bg("samurai-maple-waterfall-4k", "Samurai Maple Falls", "lofi", "dark"),
  bg("samurai-under-a-red-maple-facing-mount-fuji-4k", "Samurai & Mt. Fuji", "lofi", "dark"),
  bg("shin-chan-and-shiro-on-a-rainy-street-4k", "Rainy Street Walk", "lofi", "dark"),
  bg("sports-car-country-road-4k", "Country Road Drive", "gaming", "medium"),
  bg("sunset-over-misty-hills-4k", "Sunset Misty Hills", "nature", "medium"),

  // Matte-Black Live Video Wallpapers (Optimized MP4)
  liveBg("black-cat-looking-at-you-live", "Black Cat Live", "cozy", "dark"),
  liveBg("but-why-frozen-journey-live", "Frozen Journey Live", "nature", "dark"),
  liveBg("call-of-duty-ghost-operator-live", "Ghost Operator Live", "gaming", "dark"),
  liveBg("call-of-duty-sound-live-wallpaper-live", "Tactical Sound Live", "gaming", "dark"),
  liveBg("cat-sunlight-garden-live", "Cat Sunlight Garden", "cozy", "medium"),
  liveBg("cod-ghosts-live", "Ghosts Tactical Live", "gaming", "dark"),
  liveBg("cod-ghost-smoke-live", "Ghost Smoke Live", "gaming", "dark"),
  liveBg("ferrari-f1-live", "Ferrari F1 Live", "gaming", "dark"),
  liveBg("flower-bookstore-live", "Flower Bookstore Live", "cozy", "medium"),
  liveBg("furry-lofi-study-break-live", "Lo-Fi Study Break", "lofi", "dark"),
  liveBg("mclaren-765lt-spider-blossom-street-live", "Blossom Street Supercar", "gaming", "dark"),
  liveBg("miles-morales-in-the-snow-spider-man-live", "Winter Spider-Man Live", "gaming", "dark"),
  liveBg("miles-morales-lonely-winter-street-spiderman-live", "Lonely Winter Street", "gaming", "dark"),
  liveBg("minecraft-sakura-blossom-house-live", "Sakura House Live", "gaming", "medium"),
  liveBg("mystery-shack-sunny-forest-gravity-falls-live", "Mystery Shack Forest", "lofi", "medium"),
  liveBg("shinchan-and-shiro-relaxing-on-water-lily-live", "Water Lily Relax Live", "lofi", "medium"),
  liveBg("spider-man-hanging-on-wall-marvels-spider-man-live", "City Wall Watcher", "gaming", "dark"),
  liveBg("spiderman-marvel-rivals-live", "Rivals Skyline Live", "gaming", "dark"),
  liveBg("spider-man-night-city-watcher-live", "Night City Watcher", "gaming", "dark"),
  liveBg("spider-man-x-venom-live", "Symbiote Night Live", "gaming", "dark"),
  liveBg("summer-village-coastal-live", "Summer Coastal Village", "nature", "medium"),
  liveBg("supercar-under-sakura-blossoms-live", "Sakura Supercar Live", "gaming", "dark"),
  liveBg("torii-gate-forest-live", "Torii Forest Live", "nature", "dark"),
]

const BACKGROUND_BY_ID = new Map<string, BackgroundConfig>(
  backgrounds.map((item) => [item.id, item])
)

export const BACKGROUND_MEDIA_COUNTS: Record<BackgroundMediaFilter, number> = {
  all: backgrounds.length,
  image: backgrounds.filter((b) => b.type === "image").length,
  video: backgrounds.filter((b) => b.type === "video").length,
}

export function getBackgroundPool(
  source: "combined" | "images" | "videos" | "favorites" = "combined",
  category: "all" | BackgroundCategory = "all",
  favoriteIds: string[] = [],
  extraBackgrounds: BackgroundConfig[] = []
): BackgroundConfig[] {
  const favSet = source === "favorites" ? new Set(favoriteIds) : null
  const combined =
    extraBackgrounds.length > 0
      ? [...extraBackgrounds, ...backgrounds]
      : backgrounds
  return combined.filter((item) => {
    if (source === "images" && item.type !== "image") return false
    if (source === "videos" && item.type !== "video") return false
    if (favSet && !favSet.has(item.id)) return false
    if (category !== "all" && item.category !== category) return false
    return true
  })
}

export function getBackgroundById(id?: string | null): BackgroundConfig {
  if (id) {
    const found = BACKGROUND_BY_ID.get(id)
    if (found) return found
  }
  return BACKGROUND_BY_ID.get(DEFAULT_BACKGROUND_ID) ?? backgrounds[0]
}

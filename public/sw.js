const STATIC_CACHE = "focusly-static-v3"
const MEDIA_CACHE = "focusly-media-v2"
const ACTIVE_CACHES = new Set([STATIC_CACHE, MEDIA_CACHE])

const CORE_ASSETS = [
  "/",
  "/analytics",
  "/analytics/history",
  "/settings",
  "/about",
  "/offline",
  "/manifest.webmanifest",
  "/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-192.png",
  "/icons/icon-maskable-512.png",
]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(CORE_ASSETS))
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !ACTIVE_CACHES.has(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting()
  }
})

function isMediaAsset(url) {
  return (
    url.pathname.startsWith("/backgrounds/") ||
    url.pathname.startsWith("/sounds/") ||
    /\.(webp|png|jpg|jpeg|mp3|wav|mp4|webm)$/i.test(url.pathname)
  )
}

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    /\.(svg|ico|woff2|css|js)$/i.test(url.pathname)
  )
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy))
          return response
        })
        .catch(async () => {
          const cached = await caches.match(request)
          if (cached) return cached
          const offlineFallback = await caches.match("/offline")
          return offlineFallback || caches.match("/")
        })
    )
    return
  }

  if (isMediaAsset(url) || isStaticAsset(url)) {
    if (request.headers.has("range")) return
    const targetCache = isMediaAsset(url) ? MEDIA_CACHE : STATIC_CACHE
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached
        return fetch(request).then((response) => {
          if (response.status === 200) {
            const copy = response.clone()
            caches.open(targetCache).then((cache) => cache.put(request, copy))
          }
          return response
        })
      })
    )
  }
})

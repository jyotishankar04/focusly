"use client"

import * as React from "react"
import type { BackgroundConfig, BackgroundId } from "@/lib/backgrounds"

const DB_NAME = "focusly-custom-backgrounds"
const STORE_NAME = "items"
const DB_VERSION = 1
const CUSTOM_BG_EVENT = "focusly:custom-backgrounds-updated"

export interface StoredCustomBackground {
  id: string
  name: string
  type: "image" | "video"
  blob: Blob
  createdAt: number
}

export interface CustomBackgroundItem extends BackgroundConfig {
  isCustom: true
  createdAt: number
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function listCustomBackgrounds(): Promise<
  StoredCustomBackground[]
> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return []
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly")
    const store = tx.objectStore(STORE_NAME)
    const req = store.getAll()
    req.onsuccess = () => {
      const items = (req.result as StoredCustomBackground[]) ?? []
      items.sort((a, b) => b.createdAt - a.createdAt)
      resolve(items)
    }
    req.onerror = () => reject(req.error)
  })
}

export async function saveCustomBackground(
  file: File
): Promise<StoredCustomBackground> {
  const isVideo = file.type.startsWith("video/")
  const cleanName =
    file.name.replace(/\.[^.]+$/, "").slice(0, 40) || "Custom Background"
  const item: StoredCustomBackground = {
    id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    type: isVideo ? "video" : "image",
    blob: file,
    createdAt: Date.now(),
  }
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    tx.objectStore(STORE_NAME).put(item)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
  window.dispatchEvent(new Event(CUSTOM_BG_EVENT))
  return item
}

export async function deleteCustomBackground(id: string): Promise<void> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    tx.objectStore(STORE_NAME).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
  window.dispatchEvent(new Event(CUSTOM_BG_EVENT))
}

export function useCustomBackgrounds(): CustomBackgroundItem[] {
  const [items, setItems] = React.useState<CustomBackgroundItem[]>([])

  React.useEffect(() => {
    let active = true
    let createdUrls: string[] = []

    const load = async () => {
      try {
        const stored = await listCustomBackgrounds()
        if (!active) return
        for (const u of createdUrls) URL.revokeObjectURL(u)
        createdUrls = []

        const mapped: CustomBackgroundItem[] = stored.map((entry) => {
          const url = URL.createObjectURL(entry.blob)
          createdUrls.push(url)
          return {
            id: entry.id as BackgroundId,
            name: entry.name,
            src: url,
            thumbSrc: entry.type === "image" ? url : "",
            type: entry.type,
            category: "minimal",
            overlay: "dark",
            position: "center center",
            isCustom: true,
            createdAt: entry.createdAt,
          }
        })
        setItems(mapped)
      } catch {
        // Ignore IndexedDB unavailability
      }
    }

    load()
    window.addEventListener(CUSTOM_BG_EVENT, load)
    return () => {
      active = false
      window.removeEventListener(CUSTOM_BG_EVENT, load)
      for (const u of createdUrls) URL.revokeObjectURL(u)
    }
  }, [])

  return items
}

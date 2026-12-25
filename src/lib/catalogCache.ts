// src/lib/catalogCache.ts
// Keeps the last price list in localStorage: a returning client sees prices at
// once, even while the API is waking up, and the fresh list replaces it silently.

import type { QueryClient } from "@tanstack/react-query"

const KEYS = ["services", "branches"] as const
const MAX_AGE_MS = 7 * 24 * 3600_000

const storageKey = (key: string) => `karolina:cache:${key}`

export function restoreCatalog(client: QueryClient) {
  for (const key of KEYS) {
    if (client.getQueryData([key])) continue
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey(key)) ?? "null")
      if (!Array.isArray(saved?.data) || saved.data.length === 0) continue
      if (Date.now() - saved.at > MAX_AGE_MS) continue
      client.setQueryData([key], saved.data, { updatedAt: saved.at })
    } catch {
      // storage is blocked or broken: the network copy is on its way anyway
    }
  }
}

/** Starts saving every fresh copy; returns the unsubscribe function. */
export function persistCatalog(client: QueryClient) {
  return client.getQueryCache().subscribe((event) => {
    if (event.type !== "updated" || event.action.type !== "success") return
    if (event.action.manual) return // our own restore
    const key = event.query.queryKey[0]
    if (!(KEYS as readonly unknown[]).includes(key)) return
    try {
      localStorage.setItem(
        storageKey(String(key)),
        JSON.stringify({ at: Date.now(), data: event.query.state.data })
      )
    } catch {
      // private mode or quota
    }
  })
}

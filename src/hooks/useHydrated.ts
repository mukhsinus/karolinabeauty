// src/hooks/useHydrated.ts
import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/**
 * False while React attaches to the prerendered HTML, true right after.
 * Anything the build could not know (URL parameters, the clock) waits for it.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

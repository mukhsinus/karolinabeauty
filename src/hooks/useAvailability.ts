// src/hooks/useAvailability.ts

import {
  queryOptions,
  useQueries,
  useQuery,
  useQueryClient
} from "@tanstack/react-query"
import {
  fetchAvailability,
  type AvailabilityPayload,
  type AvailabilitySlot
} from "@/lib/api"
import { filterSlotsAfterNow, getNextDays } from "@/utils/booking"

/** What exactly is being booked; null while something is not chosen yet. */
export interface SlotTarget {
  branchId: string
  serviceId: string
  level: string
}

export const DAYS_AHEAD = 14
const LIVE_INTERVAL_MS = 20_000

const availabilityQuery = (target: SlotTarget | null, date: string) =>
  queryOptions({
    queryKey: [
      "availability",
      target?.branchId,
      target?.serviceId,
      target?.level,
      date
    ],
    queryFn: () =>
      fetchAvailability(
        target!.branchId,
        target!.serviceId,
        target!.level,
        date
      ),
    staleTime: LIVE_INTERVAL_MS
  })

export function freeSlots(
  date: string,
  payload: AvailabilityPayload | undefined
): AvailabilitySlot[] {
  if (payload?.type !== "slots") return []
  return filterSlotsAfterNow(date, payload.slots).filter((s) => s.available)
}

/** The day on screen: refreshed while the client is looking at it. */
export const useDayAvailability = (
  target: SlotTarget | null,
  date: string | undefined
) =>
  useQuery({
    ...availabilityQuery(target, date ?? ""),
    enabled: Boolean(target && date),
    refetchInterval: LIVE_INTERVAL_MS,
    refetchOnWindowFocus: "always"
  })

/** Free time of the next days; the second week loads after the first one. */
export function useDaysAvailability(target: SlotTarget | null, days: string[]) {
  const week = 7
  const first = useQueries({
    queries: days.slice(0, week).map((date) => ({
      ...availabilityQuery(target, date),
      enabled: Boolean(target)
    }))
  })
  const firstIsDone = first.every((q) => !q.isPending || q.isError)
  const rest = useQueries({
    queries: days.slice(week).map((date) => ({
      ...availabilityQuery(target, date),
      enabled: Boolean(target) && firstIsDone
    }))
  })

  return [...first, ...rest].map((query, i) => ({
    date: days[i],
    isManual: query.data?.type === "manual",
    isLoading: query.isPending,
    isFailed: query.isError && !query.data,
    slots: freeSlots(days[i], query.data)
  }))
}

export interface NearestTime {
  date: string
  slots: AvailabilitySlot[]
}

const NEAREST_DAYS = 7

/**
 * The first day with regular (non-VIP) free time, looking a week ahead.
 * `null` data = nothing free. Days are asked one by one: today or tomorrow is
 * almost always enough.
 */
export function useNearestTime(target: SlotTarget | null, enabled = true) {
  const client = useQueryClient()
  return useQuery<NearestTime | null>({
    queryKey: ["nearest", target?.branchId, target?.serviceId, target?.level],
    enabled: Boolean(target) && enabled,
    staleTime: LIVE_INTERVAL_MS,
    refetchInterval: 60_000,
    queryFn: async () => {
      for (const date of getNextDays(NEAREST_DAYS)) {
        const payload = await client.fetchQuery(availabilityQuery(target, date))
        const slots = freeSlots(date, payload).filter((s) => !s.isVip)
        if (slots.length > 0) return { date, slots }
      }
      return null
    }
  })
}

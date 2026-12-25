// src/utils/booking.ts

/** Salon calendar & slot math (Uzbekistan, no DST). */
export const BOOKING_TIMEZONE = "Asia/Tashkent"

/** Calendar YYYY-MM-DD in BOOKING_TIMEZONE for a given instant. */
export function formatYmdInBookingTz(instant: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BOOKING_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(instant)
}

function addCalendarDaysYmd(ymd: string, delta: number): string {
  const [y, m, d] = ymd.split("-").map(Number)
  const t = Date.UTC(y, m - 1, d + delta, 12, 0, 0, 0)
  return formatYmdInBookingTz(new Date(t))
}

/**
 * Next `count` selectable days starting with **today** (in BOOKING_TIMEZONE).
 * Avoids `toISOString().split("T")[0]` UTC drift.
 */
export const getNextDays = (count: number) => {
  const days: string[] = []
  let ymd = formatYmdInBookingTz(new Date())
  for (let i = 0; i < count; i++) {
    days.push(ymd)
    ymd = addCalendarDaysYmd(ymd, 1)
  }
  return days
}

/** UTC ms for slot start: wall clock in Tashkent on calendar day `ymd`. */
export function parseSlotInstantUtcMs(ymd: string, timeHHmm: string): number {
  const [Y, M, D] = ymd.split("-").map(Number)
  const [hStr, mStr] = timeHHmm.split(":")
  const h = Number(hStr)
  const mi = Number(mStr ?? 0)
  return Date.UTC(Y, M - 1, D, h - 5, mi, 0, 0)
}

export function isYmdTodayInBookingTz(
  ymd: string,
  now: Date = new Date()
): boolean {
  return ymd === formatYmdInBookingTz(now)
}

/**
 * For **today** only: drop slots whose start time is not strictly after `now`.
 * Other dates: unchanged (server is source of truth).
 */
export function filterSlotsAfterNow<T extends { time: string }>(
  ymd: string,
  slots: T[],
  now: Date = new Date()
): T[] {
  if (!ymd || !Array.isArray(slots) || slots.length === 0) return slots
  if (!isYmdTodayInBookingTz(ymd, now)) return slots
  const nowMs = now.getTime()
  return slots.filter((s) => parseSlotInstantUtcMs(ymd, s.time) > nowMs)
}

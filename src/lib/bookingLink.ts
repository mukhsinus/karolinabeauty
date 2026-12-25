// src/lib/bookingLink.ts
// Booking state travels in the URL: every "book" button carries what the client
// has already chosen, the phone's Back button steps through the wizard, and the
// same links work in ads and Instagram, e.g. /booking?service=manicure_plus

export interface BookingParams {
  /** Open category on the service step. */
  cat?: string
  service?: string
  level?: string
  branch?: string
  date?: string
  time?: string
  /** A finished step the client has reopened. */
  edit?: string
}

const ORDER = [
  "cat",
  "service",
  "level",
  "branch",
  "date",
  "time",
  "edit"
] as const

/** "services.manicure_plus" → "manicure_plus" */
export const serviceParam = (nameKey: string) =>
  nameKey.replace(/^services\./, "")

export function bookingHref(params: BookingParams = {}): string {
  const query = new URLSearchParams()
  for (const key of ORDER) {
    const value = params[key]
    if (value) query.set(key, value)
  }
  const search = query.toString()
  return search ? `/booking?${search}` : "/booking"
}

const VALID: Partial<Record<keyof BookingParams, RegExp>> = {
  date: /^\d{4}-\d{2}-\d{2}$/,
  time: /^\d{2}:\d{2}$/
}

export function readBookingParams(search: URLSearchParams): BookingParams {
  const params: BookingParams = {}
  for (const key of ORDER) {
    const value = search.get(key)
    if (value && (!VALID[key] || VALID[key].test(value))) params[key] = value
  }
  return params
}

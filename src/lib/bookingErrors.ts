// src/lib/bookingErrors.ts
// The API answers in English. The client needs to know what to do next.

import { ApiError } from "@/lib/api"
import { isDuplicateBookingError } from "@/utils/bookingGuard"

export type BookingProblem =
  /** The same booking already exists — good news for the client. */
  | "duplicate"
  /** Somebody was faster: pick another time. */
  | "slot_taken"
  /** This service can't be booked online at this salon: write or call. */
  | "unavailable"
  /** No answer from the server: check the connection and retry. */
  | "network"
  | "unknown"

export function toBookingProblem(error: unknown): BookingProblem {
  if (isDuplicateBookingError(error)) return "duplicate"
  if (!(error instanceof ApiError)) return "network"

  const { message, status } = error
  if (/^Time slot|VIP time not allowed/.test(message)) return "slot_taken"
  if (/not available|booked manually|not found/i.test(message)) {
    return "unavailable"
  }
  return status === 502 || status === 503 || status === 504
    ? "network"
    : "unknown"
}

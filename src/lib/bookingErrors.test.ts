import { describe, expect, it } from "vitest"
import { ApiError } from "./api"
import { toBookingProblem } from "./bookingErrors"

// Messages: backend/src/controllers/booking.controller.js
describe("toBookingProblem", () => {
  it.each([
    ["Duplicate client booking", 409, "DUPLICATE_BOOKING", "duplicate"],
    ["Time slot already booked for this level", 409, undefined, "slot_taken"],
    ["Time slot is full", 409, undefined, "slot_taken"],
    ["Time slot is blocked", 409, undefined, "slot_taken"],
    ["VIP time not allowed for this service", 400, undefined, "slot_taken"],
    ["Branch not found", 404, undefined, "unavailable"],
    ["Service not available", 400, undefined, "unavailable"],
    [
      "This service is booked manually — contact the salon",
      400,
      undefined,
      "unavailable"
    ],
    ["HTTP 503", 503, undefined, "network"],
    ["Internal server error", 500, undefined, "unknown"]
  ])("%s → %4$s", (message, status, code, problem) => {
    expect(toBookingProblem(new ApiError(message, status, code))).toBe(problem)
  })

  it("treats a missing answer as a connection problem", () => {
    expect(toBookingProblem(new TypeError("Failed to fetch"))).toBe("network")
  })
})

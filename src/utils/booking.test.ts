import { afterEach, describe, expect, it, vi } from "vitest"
import { filterSlotsAfterNow, getNextDays, parseSlotInstantUtcMs } from "./booking"

describe("salon calendar", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("starts from today in Tashkent and crosses the new year", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-12-30T20:00:00Z")) // 01:00 on the 31st
    expect(getNextDays(3)).toEqual(["2026-12-31", "2027-01-01", "2027-01-02"])
  })

  it("reads slot times by the salon's clock", () => {
    expect(new Date(parseSlotInstantUtcMs("2026-12-26", "10:00")).toISOString()).toBe(
      "2026-12-26T05:00:00.000Z"
    )
  })

  it("hides the hours of today that have passed", () => {
    const slots = [{ time: "10:00" }, { time: "15:00" }, { time: "15:30" }]
    const now = new Date("2026-12-26T10:00:00Z") // 15:00 in Tashkent
    expect(filterSlotsAfterNow("2026-12-26", slots, now)).toEqual([
      { time: "15:30" }
    ])
    expect(filterSlotsAfterNow("2026-12-27", slots, now)).toEqual(slots)
  })
})

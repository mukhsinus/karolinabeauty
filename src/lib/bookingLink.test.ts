import { describe, expect, it } from "vitest"
import { bookingHref, readBookingParams, serviceParam } from "./bookingLink"

const read = (href: string) =>
  readBookingParams(new URL(href, "https://karolinabeauty.uz").searchParams)

describe("booking links", () => {
  it("carry the whole choice there and back", () => {
    const choice = {
      service: serviceParam("services.manicure_plus"),
      level: "master",
      branch: "yunusabad",
      date: "2026-12-26",
      time: "15:30"
    }
    const href = bookingHref(choice)
    expect(href).toBe(
      "/booking?service=manicure_plus&level=master&branch=yunusabad&date=2026-12-26&time=15%3A30"
    )
    expect(read(href)).toEqual(choice)
  })

  it("stay short when nothing is chosen", () => {
    expect(bookingHref()).toBe("/booking")
    expect(bookingHref({ service: undefined })).toBe("/booking")
  })

  it("ignore broken dates and foreign parameters", () => {
    expect(
      read("/booking?date=tomorrow&time=7pm&utm_source=instagram&service=manicure")
    ).toEqual({ service: "manicure" })
  })
})

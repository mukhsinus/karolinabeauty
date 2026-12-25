import { describe, expect, it } from "vitest"
import {
  dayParts,
  formatDate,
  formatDayLabel,
  formatDuration,
  formatPrice
} from "./format"

const plain = (text: string) => text.replace(/\u00a0/g, " ")

describe("prices", () => {
  it("groups thousands the way each language does", () => {
    expect(plain(formatPrice(250000, "ru"))).toBe("250 000")
    expect(plain(formatPrice(1500000, "uz"))).toBe("1 500 000")
    expect(formatPrice(250000, "en")).toBe("250,000")
    expect(formatPrice(NaN, "ru")).toBe("—")
  })
})

describe("durations", () => {
  it("shows hours and minutes without zeros", () => {
    expect(plain(formatDuration(30, "ru"))).toBe("30 мин")
    expect(plain(formatDuration(60, "ru"))).toBe("1 ч")
    expect(plain(formatDuration(150, "uz"))).toBe("2 soat 30 daq")
  })
})

describe("dates", () => {
  it("does not depend on the locale data of the phone", () => {
    expect(plain(formatDate("2026-12-26", "ru"))).toBe("сб, 26 декабря")
    expect(plain(formatDate("2026-12-26", "uz"))).toBe("shan, 26-dekabr")
    expect(plain(formatDate("2026-12-26", "en"))).toBe("Sat, 26 December")
    expect(dayParts("2026-12-27", "ru").isWeekend).toBe(true)
  })

  it("names today and tomorrow by the salon's clock", () => {
    const t = (key: string) => key
    // 19:30 UTC is already the next day in Tashkent
    const now = new Date("2026-12-24T19:30:00Z")
    expect(formatDayLabel("2026-12-25", "ru", t, now)).toBe("common.today")
    expect(formatDayLabel("2026-12-26", "ru", t, now)).toBe("common.tomorrow")
    expect(plain(formatDayLabel("2026-12-27", "ru", t, now))).toBe(
      "вс, 27 декабря"
    )
  })
})

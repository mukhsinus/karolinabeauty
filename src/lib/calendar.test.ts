import { describe, expect, it } from "vitest"
import { buildIcs, googleCalendarUrl } from "./calendar"

const event = {
  title: "Маникюр, Karolina",
  details: "Телефон: +998 90 912 00 26\nдо встречи",
  location: "ул. Фурката 15/1",
  date: "2026-12-26",
  time: "15:30",
  durationMin: 90
}

describe("calendar", () => {
  it("converts Tashkent time to UTC", () => {
    const query = new URL(googleCalendarUrl(event)).searchParams
    expect(query.get("dates")).toBe("20261226T103000Z/20261226T120000Z")
    expect(query.get("location")).toBe(event.location)
  })

  it("escapes text and reminds two hours ahead", () => {
    const ics = buildIcs(event, new Date("2026-12-25T08:00:00Z"))
    expect(ics).toContain("DTSTART:20261226T103000Z")
    expect(ics).toContain("SUMMARY:Маникюр\\, Karolina")
    expect(ics).toContain("+998 90 912 00 26\\nдо встречи")
    expect(ics).toContain("TRIGGER:-PT2H")
    expect(ics.split("\r\n").at(-1)).toBe("END:VCALENDAR")
  })
})

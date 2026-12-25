// src/lib/calendar.ts

import { parseSlotInstantUtcMs } from "@/utils/booking"

export interface CalendarEvent {
  title: string
  details: string
  location: string
  date: string
  time: string
  durationMin: number
}

const utcStamp = (ms: number) =>
  new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "")

const range = (event: CalendarEvent) => {
  const start = parseSlotInstantUtcMs(event.date, event.time)
  return [start, start + event.durationMin * 60_000].map(utcStamp)
}

export function googleCalendarUrl(event: CalendarEvent): string {
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: range(event).join("/"),
    details: event.details,
    location: event.location
  })
  return `https://calendar.google.com/calendar/render?${query}`
}

const escapeIcs = (text: string) =>
  text.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n")

export function buildIcs(event: CalendarEvent, now: Date = new Date()): string {
  const [start, end] = range(event)
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Karolina Beauty Room//Booking//RU",
    "BEGIN:VEVENT",
    `UID:${start}-${now.getTime()}@karolinabeauty.uz`,
    `DTSTAMP:${utcStamp(now.getTime())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `DESCRIPTION:${escapeIcs(event.details)}`,
    `LOCATION:${escapeIcs(event.location)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcs(event.title)}`,
    "TRIGGER:-PT2H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n")
}

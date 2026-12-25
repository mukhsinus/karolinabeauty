// src/lib/format.ts
// Numbers and dates are formatted by hand: phones often ship without Uzbek
// locale data, and toLocaleString() would then fall back to another language.

import type { Lang, Translate } from "@/i18n/translations"
import { formatYmdInBookingTz } from "@/utils/booking"

const NBSP = "\u00a0"

export function formatPrice(price: number, lang: Lang): string {
  if (!Number.isFinite(price)) return "—"
  const separator = lang === "en" ? "," : NBSP
  return String(Math.round(price)).replace(/\B(?=(\d{3})+(?!\d))/g, separator)
}

export type Currency = "UZS" | "USD"

/** Dictionary key of the phrase around a price: "от {price} сум". */
export const priceKey = (currency: Currency, isFrom = false) =>
  `price.${currency.toLowerCase()}${isFrom ? "_from" : ""}`

const LEVEL_KEYS: Record<string, string> = {
  promo: "services.promo",
  master: "services.basic_master",
  top: "services.top_master",
  premium: "services.premium_master"
}

export const levelKey = (level: string) => LEVEL_KEYS[level] ?? level

const DURATION_UNITS: Record<Lang, { h: string; m: string }> = {
  ru: { h: "ч", m: "мин" },
  uz: { h: "soat", m: "daq" },
  en: { h: "h", m: "min" }
}

export function formatDuration(minutes: number, lang: Lang): string {
  const { h, m } = DURATION_UNITS[lang]
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return [hours > 0 && `${hours}${NBSP}${h}`, rest > 0 && `${rest}${NBSP}${m}`]
    .filter(Boolean)
    .join(NBSP)
}

const WEEKDAYS: Record<Lang, string[]> = {
  ru: ["вс", "пн", "вт", "ср", "чт", "пт", "сб"],
  uz: ["yak", "dush", "sesh", "chor", "pay", "jum", "shan"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
}

const MONTHS: Record<Lang, string[]> = {
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
}

export function dayParts(ymd: string, lang: Lang) {
  const [y, m, d] = ymd.split("-").map(Number)
  const weekday = new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay()
  return {
    weekday: WEEKDAYS[lang][weekday],
    day: d,
    month: MONTHS[lang][m - 1],
    isWeekend: weekday === 0 || weekday === 6
  }
}

/** "26 декабря" · "26-dekabr" · "26 December" */
export function formatDayMonth(ymd: string, lang: Lang): string {
  const { day, month } = dayParts(ymd, lang)
  return `${day}${lang === "uz" ? "-" : NBSP}${month}`
}

/** "сб, 26 декабря" · "shan, 26-dekabr" · "Sat, 26 December" */
export const formatDate = (ymd: string, lang: Lang): string =>
  `${dayParts(ymd, lang).weekday}, ${formatDayMonth(ymd, lang)}`

/** Today and tomorrow by name, other days by date. */
export function formatDayLabel(
  ymd: string,
  lang: Lang,
  t: Translate,
  now: Date = new Date()
): string {
  if (ymd === formatYmdInBookingTz(now)) return t("common.today")
  if (ymd === formatYmdInBookingTz(new Date(now.getTime() + 864e5))) {
    return t("common.tomorrow")
  }
  return formatDate(ymd, lang)
}

// src/i18n/translations.ts
// Every language has its own address: "/" is Russian, "/uz" and "/en" are the
// others. Search engines index each version, and links keep their language.

export const LANGS = ["ru", "uz", "en"] as const
export type Lang = (typeof LANGS)[number]

export const DEFAULT_LANG: Lang = "ru"

// The Telegram bot reads the same files and needs two nested objects there
// (mapsphone, categories), so not every value is a string.
export type Dictionary = Record<string, string | Record<string, string>>

const LOADERS: Record<Lang, () => Promise<{ default: Dictionary }>> = {
  ru: () => import("./locales/ru.json"),
  uz: () => import("./locales/uz.json"),
  en: () => import("./locales/en.json")
}

/** Short words and dashes stay with their neighbour: no "в" at a line end. */
const typeset = (text: string) =>
  text
    .split(" ")
    .reduce(
      (line, word) =>
        line +
        (word === "—" || /(^|[\s(«])[а-яё]{1,2}$/i.test(line) ? "\u00a0" : " ") +
        word
    )

// Names of services go to the salon with the booking, so they stay as they are.
const isServiceName = (key: string) =>
  key.startsWith("services.") && !key.startsWith("services.about.")

const prepare = (dictionary: Dictionary): Dictionary =>
  Object.fromEntries(
    Object.entries(dictionary).map(([key, value]) => [
      key,
      typeof value === "string" && !isServiceName(key) ? typeset(value) : value
    ])
  )

const loaded: Partial<Record<Lang, Dictionary>> = {}

/** Has to finish before anything in that language is rendered: see main.tsx. */
export async function loadDictionary(lang: Lang): Promise<void> {
  loaded[lang] ??= prepare((await LOADERS[lang]()).default)
}

export type Vars = Record<string, string | number>
export type Translate = (key: string, vars?: Vars) => string

export function translate(lang: Lang, key: string, vars?: Vars): string {
  const text = loaded[lang]?.[key]
  if (typeof text !== "string") return key
  return vars
    ? text.replace(/\{(\w+)\}/g, (whole, name) => String(vars[name] ?? whole))
    : text
}

/** "/uz/services" → { lang: "uz", path: "/services" } */
export function splitLang(pathname: string): { lang: Lang; path: string } {
  const segment = pathname.split("/")[1]
  const lang = LANGS.find((l) => l === segment && l !== DEFAULT_LANG)
  const path = lang ? pathname.slice(lang.length + 1) : pathname
  return {
    lang: lang ?? DEFAULT_LANG,
    path: path.length > 1 ? path.replace(/\/+$/, "") || "/" : "/"
  }
}

/** Router basename of a language. */
export const langBase = (lang: Lang) => (lang === DEFAULT_LANG ? "" : `/${lang}`)

export const localizePath = (path: string, lang: Lang) =>
  path === "/" ? langBase(lang) || "/" : langBase(lang) + path

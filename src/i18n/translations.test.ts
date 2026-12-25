import { beforeAll, describe, expect, it } from "vitest"
import { POPULAR_SERVICES, serviceCategories } from "@/data/services"
import en from "./locales/en.json"
import ru from "./locales/ru.json"
import uz from "./locales/uz.json"
import {
  LANGS,
  loadDictionary,
  localizePath,
  splitLang,
  translate,
  type Dictionary
} from "./translations"

const DICTIONARIES: Record<string, Dictionary> = { ru, uz, en }

const hasText = (key: string) =>
  typeof (ru as Dictionary)[key] === "string"

const texts = (dictionary: Dictionary) =>
  Object.entries(dictionary).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string"
  )
const placeholders = (text: string) =>
  (text.match(/\{\w+\}/g) ?? []).sort().join()

describe("dictionaries", () => {
  it("have the same texts in every language", () => {
    const keys = texts(ru).map(([key]) => key)
    for (const lang of LANGS) {
      expect(texts(DICTIONARIES[lang]).map(([key]) => key), lang).toEqual(keys)
    }
  })

  it("fill in the same placeholders", () => {
    for (const [key, text] of texts(ru)) {
      for (const lang of LANGS) {
        const other = DICTIONARIES[lang][key] as string
        expect(placeholders(other), `${lang}: ${key}`).toBe(placeholders(text))
        expect(other.trim(), `${lang}: ${key}`).not.toBe("")
      }
    }
  })

  // The site used to show raw keys such as "contacts.title" to Uzbek clients.
  it("know every key the code asks for", () => {
    const sources = import.meta.glob<string>(
      ["../**/*.{ts,tsx}", "!../**/*.test.{ts,tsx}", "!../components/ui/**"],
      { query: "?raw", import: "default", eager: true }
    )
    const used = new Set<string>()
    for (const code of Object.values(sources)) {
      for (const [, key] of code.matchAll(/\bt\(\s*"([\w.]+)"/g)) used.add(key)
    }
    expect(used.size).toBeGreaterThan(50)
    expect([...used].filter((key) => !hasText(key))).toEqual([])
  })

  it("know the keys the code puts together from parts", () => {
    const keys = [
      ...POPULAR_SERVICES.map((s) => s.nameKey.replace("services.", "popular.")),
      ...["uzs", "uzs_from", "usd", "usd_from"].map((k) => `price.${k}`),
      ...["network", "unknown", "unavailable"].map((k) => `booking.problem_${k}`),
      ...["telegram", "phone"].map((k) => `contact.choose_${k}`),
      ...["home", "services", "booking", "contacts", "success", "not_found"].flatMap(
        (page) => [`seo.${page}.title`, `seo.${page}.description`]
      )
    ]
    expect(keys.filter((key) => !hasText(key))).toEqual([])
  })

  it("name every service and group of the catalogue", () => {
    const keys = serviceCategories.flatMap((category) => [
      category.nameKey,
      ...category.groups.flatMap((group) => [
        group.titleKey,
        ...(group.noteKey ? [group.noteKey] : []),
        ...group.items.map((item) => item.nameKey)
      ])
    ])
    for (const lang of LANGS) {
      const missing = keys.filter((key) => !DICTIONARIES[lang][key])
      expect(missing, lang).toEqual([])
    }
  })

  // backend/src/i18n and the bot take the names of services from these files
  it("keep the nested blocks the Telegram bot needs", () => {
    expect(ru.mapsphone).toBeTypeOf("object")
    expect(uz.mapsphone).toBeTypeOf("object")
    expect(ru.categories).toBeTypeOf("object")
    expect(uz.categories).toBeTypeOf("object")
  })
})

describe("translate", () => {
  beforeAll(() => loadDictionary("ru"))

  it("fills placeholders and shows the key when there is no text", () => {
    expect(translate("ru", "booking.time_lost", { time: "15:30" })).toContain("15:30")
    expect(translate("ru", "no.such.key")).toBe("no.such.key")
    expect(translate("ru", "mapsphone")).toBe("mapsphone")
  })

  it("keeps short words with the next one, but not in names sent to the salon", () => {
    expect(translate("ru", "booking.enter_details")).toBe("Как с\u00a0вами связаться?")
    expect(translate("ru", "home.lead")).toContain("и\u00a0на\u00a0Юнусабаде")
    expect(translate("ru", "home.lead")).toContain("время\u00a0— запись")
    for (const key of Object.keys(ru).filter((k) => /^services\.(?!about)/.test(k))) {
      expect(translate("ru", key)).toBe(ru[key as "services.nails"])
    }
  })
})

describe("language addresses", () => {
  it.each([
    ["/", "ru", "/"],
    ["/services", "ru", "/services"],
    ["/services/", "ru", "/services"],
    ["/uz", "uz", "/"],
    ["/uz/", "uz", "/"],
    ["/uz/booking/success", "uz", "/booking/success"],
    ["/en/services", "en", "/services"],
    ["/uzbek", "ru", "/uzbek"],
    ["/ru/services", "ru", "/ru/services"]
  ])("%s", (pathname, lang, path) => {
    expect(splitLang(pathname)).toEqual({ lang, path })
  })

  it("are built back", () => {
    expect(localizePath("/", "ru")).toBe("/")
    expect(localizePath("/", "uz")).toBe("/uz")
    expect(localizePath("/services", "en")).toBe("/en/services")
  })
})

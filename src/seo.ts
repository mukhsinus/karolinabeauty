// src/seo.ts
// Title, description and link preview of every page in every language.
// scripts/prerender.mjs writes them into the HTML, the app updates them on the go.

import { INSTAGRAM, SALONS, telegramUrl } from "@/data/salons"
import {
  DEFAULT_LANG,
  LANGS,
  localizePath,
  translate,
  type Lang
} from "@/i18n/translations"

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || "https://karolinabeauty.uz"
).replace(/\/+$/, "")

/** Pages for search engines; the rest is prerendered with "noindex". */
export const INDEXED_PATHS = ["/", "/services", "/booking", "/contacts"]

const PAGE_NAMES: Record<string, string> = {
  "/": "home",
  "/services": "services",
  "/booking": "booking",
  "/contacts": "contacts",
  "/booking/success": "success"
}

const OG_LOCALES: Record<Lang, string> = {
  ru: "ru_RU",
  uz: "uz_UZ",
  en: "en_US"
}

interface HeadTag {
  tag: "meta" | "link"
  attrs: Record<string, string>
}

const absolute = (path: string, lang: Lang) => {
  const localized = localizePath(path, lang)
  return SITE_URL + (localized === "/" ? "/" : localized)
}

export function pageHead(path: string, lang: Lang) {
  const page = PAGE_NAMES[path] ?? "not_found"
  const title = translate(lang, `seo.${page}.title`)
  const description = translate(lang, `seo.${page}.description`)
  const isIndexed = INDEXED_PATHS.includes(path)
  const url = absolute(path, lang)

  const meta = (name: string, content: string): HeadTag => ({
    tag: "meta",
    attrs: { [name.startsWith("og:") ? "property" : "name"]: name, content }
  })
  const link = (attrs: Record<string, string>): HeadTag => ({
    tag: "link",
    attrs
  })

  const tags: HeadTag[] = [
    meta("description", description),
    meta("robots", isIndexed ? "index, follow" : "noindex, follow"),
    meta("og:type", "website"),
    meta("og:site_name", "Karolina Beauty Room"),
    meta("og:title", title),
    meta("og:description", description),
    meta("og:image", `${SITE_URL}/og-image.jpg`),
    meta("og:image:width", "1200"),
    meta("og:image:height", "630"),
    meta("og:url", url),
    meta("og:locale", OG_LOCALES[lang]),
    meta("twitter:card", "summary_large_image")
  ]
  if (isIndexed) {
    tags.push(
      link({ rel: "canonical", href: url }),
      ...LANGS.map((l) =>
        link({ rel: "alternate", hreflang: l, href: absolute(path, l) })
      ),
      link({
        rel: "alternate",
        hreflang: "x-default",
        href: absolute(path, DEFAULT_LANG)
      })
    )
  }
  return { title, tags }
}

/** Client side: keeps the head in step with the address. */
export function updateHead(path: string, lang: Lang) {
  const { title, tags } = pageHead(path, lang)
  document.title = title
  document.head.querySelectorAll("[data-seo]").forEach((node) => node.remove())
  for (const { tag, attrs } of tags) {
    const node = document.createElement(tag)
    node.setAttribute("data-seo", "")
    for (const [name, value] of Object.entries(attrs)) {
      node.setAttribute(name, value)
    }
    document.head.appendChild(node)
  }
}

/** Both salons for the search engines' business cards. */
export const businessJsonLd = (lang: Lang) => ({
  "@context": "https://schema.org",
  "@graph": SALONS.map((salon) => ({
    "@type": "BeautySalon",
    "@id": `${SITE_URL}/#${salon.slug}`,
    name: `Karolina Beauty Room — ${translate(lang, salon.nameKey)}`,
    url: absolute("/", lang),
    image: `${SITE_URL}/og-image.jpg`,
    telephone: salon.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: translate(lang, salon.addressKey),
      addressLocality: translate(lang, "salon.city"),
      addressCountry: "UZ"
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: salon.coords.lat,
      longitude: salon.coords.lng
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
      ],
      opens: "10:00",
      closes: "20:00"
    },
    sameAs: [INSTAGRAM.url, telegramUrl(salon)],
    potentialAction: {
      "@type": "ReserveAction",
      target: `${absolute("/booking", lang)}?branch=${salon.slug}`
    }
  }))
})

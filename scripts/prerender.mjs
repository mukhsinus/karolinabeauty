// scripts/prerender.mjs
// Runs after `vite build`. Writes ready HTML for every page in every language:
// the page is visible before scripts load, and search engines and link previews
// in Telegram get the right text. Also writes 404.html and sitemap.xml.

import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { build, loadEnv } from "vite"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const MODE = process.argv[2] ?? "production"
const DIST = path.join(ROOT, "dist")
const SERVER_DIR = path.join(ROOT, "node_modules", ".prerender")

/** Which file holds the page chunk (the keys of the Vite manifest). */
const PAGE_MODULES = {
  "/": "src/pages/Home.tsx",
  "/services": "src/pages/Services.tsx",
  "/booking": "src/pages/Booking.tsx",
  "/booking/success": "src/pages/BookingSuccess.tsx",
  "/contacts": "src/pages/Contacts.tsx",
  "/404": "src/pages/NotFound.tsx"
}

const escapeHtml = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;")

const element = ({ tag, attrs }) => {
  const pairs = Object.entries(attrs).map(([k, v]) => ` ${k}="${escapeHtml(v)}"`)
  return `<${tag} data-seo${pairs.join("")} />`
}

/** Replaces exactly one place; a silent miss would publish broken pages. */
function put(html, place, content) {
  const parts = html.split(place)
  if (parts.length !== 2) {
    throw new Error(`"${place}" is found ${parts.length - 1} times in index.html`)
  }
  return parts.join(content)
}

/** A chunk with everything it imports, without the entry's own files. */
function chunkFiles(manifest, key, seen = new Set()) {
  const chunk = manifest[key]
  if (!chunk) throw new Error(`No "${key}" in the Vite manifest`)
  if (chunk.isEntry || seen.has(chunk.file)) return seen
  seen.add(chunk.file)
  for (const next of chunk.imports ?? []) chunkFiles(manifest, next, seen)
  return seen
}

function fontFiles(manifest, lang) {
  const subsets = lang === "ru" ? ["cyrillic", "latin"] : ["latin"]
  return ["el-messiri-500", "golos-text"].flatMap((font) =>
    subsets.map((subset) => {
      const key = `src/assets/fonts/${font}-${subset}.woff2`
      if (!manifest[key]) throw new Error(`No "${key}" in the Vite manifest`)
      return manifest[key].file
    })
  )
}

async function main() {
  Object.assign(process.env, loadEnv(MODE, ROOT, "VITE_"))
  await build({
    root: ROOT,
    mode: MODE,
    logLevel: "warn",
    ssr: { noExternal: true },
    build: {
      ssr: "src/entry-server.tsx",
      outDir: SERVER_DIR,
      emptyOutDir: true,
      copyPublicDir: false,
      rollupOptions: {
        // Node 18 and 20 take a .js file inside node_modules for CommonJS
        output: {
          entryFileNames: "[name].mjs",
          chunkFileNames: "[name]-[hash].mjs"
        }
      }
    }
  })
  const site = await import(
    pathToFileURL(path.join(SERVER_DIR, "entry-server.mjs")).href
  )
  await site.prepare()

  const manifestPath = path.join(DIST, ".vite", "manifest.json")
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"))
  const template = await readFile(path.join(DIST, "index.html"), "utf8")

  const writePage = async (page, lang) => {
    const { title, tags } = site.pageHead(page, lang)
    const head = [`<title>${escapeHtml(title)}</title>`, ...tags.map(element)]

    for (const file of fontFiles(manifest, lang)) {
      head.push(
        `<link rel="preload" href="/${file}" as="font" type="font/woff2" crossorigin />`
      )
    }
    const chunks = new Set([
      ...chunkFiles(manifest, PAGE_MODULES[page]),
      ...chunkFiles(manifest, `src/i18n/locales/${lang}.json`)
    ])
    for (const file of chunks) {
      head.push(`<link rel="modulepreload" crossorigin href="/${file}" />`)
    }
    if (page === "/" || page === "/contacts") {
      const data = JSON.stringify(site.businessJsonLd(lang))
      head.push(
        `<script type="application/ld+json">${data.replaceAll("<", "\\u003c")}</script>`
      )
    }

    let html = template.replace(
      /<!--head-->[\s\S]*<!--\/head-->/,
      () => head.join("\n    ")
    )
    if (html === template) throw new Error("No <!--head--> in index.html")
    html = put(html, '<html lang="ru">', `<html lang="${lang}" data-page="${lang}:${page}">`)
    html = put(html, "<!--app-->", site.render(page, lang))

    // "/uz" → uz.html, "/uz/services" → uz/services.html: hosts serve these
    // without the extension and without a redirect to a trailing slash
    const url = site.localizePath(page, lang)
    const file = path.join(DIST, `${url === "/" ? "index" : url.slice(1)}.html`)
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, html)
    return path.relative(DIST, file)
  }

  const written = []
  for (const lang of site.LANGS) {
    for (const page of Object.keys(PAGE_MODULES)) {
      written.push(await writePage(page, lang))
    }
  }

  const address = (page, lang) => site.SITE_URL + site.localizePath(page, lang)
  const urls = site.INDEXED_PATHS.flatMap((page) =>
    site.LANGS.map((lang) => {
      const alternates = site.LANGS.map(
        (l) =>
          `    <xhtml:link rel="alternate" hreflang="${l}" href="${address(page, l)}"/>`
      )
      return ["  <url>", `    <loc>${address(page, lang)}</loc>`, ...alternates, "  </url>"].join("\n")
    })
  )
  await writeFile(
    path.join(DIST, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`
  )

  await rm(path.dirname(manifestPath), { recursive: true })
  await rm(SERVER_DIR, { recursive: true })
  console.log(`✓ ${written.length} pages prerendered: ${written.join(", ")}`)
}

await main()

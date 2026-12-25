// src/entry-server.tsx
/* eslint-disable react-refresh/only-export-components -- runs only during the build */
// Used only by scripts/prerender.mjs during the build.
import { renderToString } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import App from "@/App"
import {
  LANGS,
  langBase,
  loadDictionary,
  localizePath,
  type Lang
} from "@/i18n/translations"
import { createQueryClient } from "@/lib/queryClient"
import { AppRoutes, preloadAllPages } from "@/routes"

export { LANGS, localizePath }
export { businessJsonLd, INDEXED_PATHS, pageHead, SITE_URL } from "@/seo"

export const prepare = () =>
  Promise.all([preloadAllPages(), ...LANGS.map(loadDictionary)])

export function render(path: string, lang: Lang) {
  const queryClient = createQueryClient()
  try {
    return renderToString(
      <App queryClient={queryClient} lang={lang}>
        <MemoryRouter
          basename={langBase(lang)}
          initialEntries={[localizePath(path, lang)]}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <AppRoutes />
        </MemoryRouter>
      </App>
    )
  } finally {
    queryClient.clear() // its cache timers would keep the build running
  }
}

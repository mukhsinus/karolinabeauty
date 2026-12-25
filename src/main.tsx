// src/main.tsx
import { startTransition } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import App from "@/App"
import { langBase, loadDictionary, splitLang } from "@/i18n/translations"
import { startAnalytics } from "@/lib/analytics"
import { createQueryClient } from "@/lib/queryClient"
import { AppRoutes, preloadAllPages, preloadPage } from "@/routes"
import "./index.css"

// After a new deploy an open tab asks for files that no longer exist.
window.addEventListener("vite:preloadError", (event) => {
  const RELOADED = "karolina:reloaded"
  try {
    if (sessionStorage.getItem(RELOADED)) return
    sessionStorage.setItem(RELOADED, "1")
  } catch {
    return
  }
  event.preventDefault()
  window.location.reload()
})

async function start() {
  const root = document.getElementById("root")!
  const { lang, path } = splitLang(window.location.pathname)
  await Promise.all([loadDictionary(lang), preloadPage(path)])

  const app = (
    <App queryClient={createQueryClient()} lang={lang}>
      <BrowserRouter
        basename={langBase(lang)}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AppRoutes />
      </BrowserRouter>
    </App>
  )
  // The build marks which page the HTML was made for. A host may answer an
  // unknown address with another page, and React must not attach to that one.
  const html = document.documentElement
  if (html.dataset.page === `${lang}:${path}`) {
    // in small portions, so a tap or a scroll never has to wait
    startTransition(() => {
      hydrateRoot(root, app)
    })
  } else {
    root.replaceChildren()
    createRoot(root).render(app)
  }
  html.lang = lang
  html.classList.remove("is-foreign-html")

  const whenIdle = window.requestIdleCallback ?? ((run) => setTimeout(run, 1500))
  whenIdle(() => {
    startAnalytics()
    preloadAllPages().catch(() => {})
  })
}

start()

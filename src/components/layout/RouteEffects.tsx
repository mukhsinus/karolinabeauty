// src/components/layout/RouteEffects.tsx
// What a full page load does by itself: title, scroll position, page view.

import { useEffect, useRef } from "react"
import { useLocation, useNavigationType } from "react-router-dom"
import { useLanguage } from "@/i18n/LanguageContext"
import { localizePath } from "@/i18n/translations"
import { trackPage } from "@/lib/analytics"
import { updateHead } from "@/seo"

const scrollPositions = new Map<string, number>()

const RouteEffects = () => {
  const { pathname, hash, key } = useLocation()
  const isBack = useNavigationType() === "POP"
  const { lang } = useLanguage()
  const isFirstPage = useRef(true)

  useEffect(() => {
    updateHead(pathname, lang)
    trackPage(localizePath(pathname, lang))
  }, [pathname, lang])

  useEffect(() => {
    const setRestoration = (mode: ScrollRestoration) => () => {
      window.history.scrollRestoration = mode
    }
    // "manual" only inside the app: a reload should keep the browser's own way
    const onHide = setRestoration("auto")
    const onShow = setRestoration("manual")
    onShow()
    window.addEventListener("pagehide", onHide)
    window.addEventListener("pageshow", onShow)
    return () => {
      window.removeEventListener("pagehide", onHide)
      window.removeEventListener("pageshow", onShow)
    }
  }, [])

  useEffect(() => {
    if (isFirstPage.current) {
      isFirstPage.current = false
      return
    }
    const saved = isBack ? scrollPositions.get(key) : undefined
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target && saved === undefined) target.scrollIntoView()
    else window.scrollTo(0, saved ?? 0)

    document.getElementById("main")?.focus({ preventScroll: true })
    // Only a change of page moves the reader; the booking steps scroll themselves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash])

  useEffect(() => {
    const save = () => scrollPositions.set(key, window.scrollY)
    window.addEventListener("scroll", save, { passive: true })
    return () => window.removeEventListener("scroll", save)
  }, [key])

  return null
}

export default RouteEffects

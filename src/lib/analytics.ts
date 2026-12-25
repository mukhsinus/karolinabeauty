// src/lib/analytics.ts
// Funnel events for Google Analytics 4, Yandex.Metrica and Meta Pixel.
// Nothing is loaded or sent until the owner sets the ids (see env.example).
// Never pass a client's name or phone here.

type Params = Record<string, string | number | undefined>

type Stub = (...args: unknown[]) => void

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: Stub
    ym?: Stub
    fbq?: Stub
  }
}

const GA_ID: string | undefined = import.meta.env.VITE_GA_ID
const YM_ID = Number(import.meta.env.VITE_YM_ID) || undefined
const PIXEL_ID: string | undefined = import.meta.env.VITE_META_PIXEL_ID

const META_STANDARD_EVENTS: Record<string, string> = {
  service_selected: "ViewContent",
  contacts_opened: "InitiateCheckout",
  booking_success: "Schedule",
  telegram_click: "Contact",
  phone_click: "Contact"
}

function loadScript(src: string) {
  const script = document.createElement("script")
  script.async = true
  script.src = src
  document.head.appendChild(script)
}

function startGoogle(id: string) {
  window.dataLayer = window.dataLayer ?? []
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself, not an array
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag("js", new Date())
  window.gtag("config", id, { send_page_view: false })
  loadScript(`https://www.googletagmanager.com/gtag/js?id=${id}`)
}

function startYandex(id: number) {
  const calls: unknown[] = []
  window.ym = Object.assign((...args: unknown[]) => void calls.push(args), {
    a: calls,
    l: Date.now()
  })
  window.ym(id, "init", {
    defer: true,
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: true
  })
  loadScript("https://mc.yandex.ru/metrika/tag.js")
}

function startMeta(id: string) {
  const queue: unknown[] = []
  const fbq: Stub & { callMethod?: Stub } = (...args) => {
    if (fbq.callMethod) fbq.callMethod(...args)
    else queue.push(args)
  }
  window.fbq = Object.assign(fbq, {
    queue,
    loaded: true,
    version: "2.0",
    push: fbq
  })
  fbq("init", id)
  loadScript("https://connect.facebook.net/en_US/fbevents.js")
}

/** Counters load after the page is ready; what happens earlier waits here. */
let early: (() => void)[] | null = []

const send = (event: () => void) => {
  if (early) early.push(event)
  else event()
}

export function startAnalytics() {
  if (GA_ID) startGoogle(GA_ID)
  if (YM_ID) startYandex(YM_ID)
  if (PIXEL_ID) startMeta(PIXEL_ID)

  const waiting = early ?? []
  early = null
  waiting.forEach((event) => event())
}

export const trackPage = (path: string) =>
  send(() => {
    window.gtag?.("event", "page_view", { page_path: path })
    if (YM_ID) window.ym?.(YM_ID, "hit", path)
    window.fbq?.("track", "PageView")
  })

export const track = (event: string, params: Params = {}) =>
  send(() => {
    window.gtag?.("event", event, params)
    if (YM_ID) window.ym?.(YM_ID, "reachGoal", event, params)

    const standard = META_STANDARD_EVENTS[event]
    if (standard) window.fbq?.("track", standard, params)
    else window.fbq?.("trackCustom", event, params)
  })

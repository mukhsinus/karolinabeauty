// src/routes.tsx
/* eslint-disable react-refresh/only-export-components -- a route table, not a component file */
import { lazy, type ComponentType } from "react"
import { Route, Routes } from "react-router-dom"
import Layout from "@/components/layout/Layout"

type PageModule = { default: ComponentType }

/**
 * React.lazy that can be loaded ahead of time. A preloaded page renders in the
 * same tick, so attaching to prerendered HTML and moving between pages never
 * flashes an empty screen.
 */
function page(load: () => Promise<PageModule>) {
  let Loaded: ComponentType | null = null
  const preload = async () => {
    const module = await load()
    Loaded = module.default
    return module
  }
  const Lazy = lazy(preload)
  const Page = () => (Loaded ? <Loaded /> : <Lazy />)
  return { Page, preload }
}

const PAGES = {
  "/": page(() => import("@/pages/Home")),
  "/services": page(() => import("@/pages/Services")),
  "/booking": page(() => import("@/pages/Booking")),
  "/booking/success": page(() => import("@/pages/BookingSuccess")),
  "/contacts": page(() => import("@/pages/Contacts"))
}
const NOT_FOUND = page(() => import("@/pages/NotFound"))

/** `path` without the language prefix. */
export const preloadPage = (path: string) =>
  ((PAGES as Partial<Record<string, typeof NOT_FOUND>>)[path] ?? NOT_FOUND)
    .preload()

export const preloadAllPages = () =>
  Promise.all([...Object.values(PAGES), NOT_FOUND].map((p) => p.preload()))

export const AppRoutes = () => (
  <Routes>
    <Route element={<Layout />}>
      {Object.entries(PAGES).map(([path, { Page }]) => (
        <Route key={path} path={path} element={<Page />} />
      ))}
      <Route path="*" element={<NOT_FOUND.Page />} />
    </Route>
  </Routes>
)

// src/components/layout/Layout.tsx
import { Outlet } from "react-router-dom"
import { ContactProvider } from "@/components/layout/ContactDialog"
import Footer from "@/components/layout/Footer"
import Header from "@/components/layout/Header"
import MobileBar from "@/components/layout/MobileBar"
import RouteEffects from "@/components/layout/RouteEffects"
import { useLanguage } from "@/i18n/LanguageContext"

/**
 * No <Suspense> on purpose. React would attach to a boundary later than to the
 * rest, when saved prices are already in place, and the page would not match
 * its ready HTML. Page changes are transitions: the old page stays meanwhile.
 */
const Layout = () => {
  const { t } = useLanguage()
  return (
    <ContactProvider>
      <RouteEffects />
      <a
        href="#main"
        className="btn btn-primary fixed left-4 top-2 z-50 -translate-y-24 focus:translate-y-0"
      >
        {t("nav.skip")}
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <MobileBar />
    </ContactProvider>
  )
}

export default Layout

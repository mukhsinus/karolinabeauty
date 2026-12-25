// src/components/layout/MobileBar.tsx
import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { Phone, Send } from "lucide-react"
import { ContactLink } from "@/components/layout/ContactDialog"
import { useLanguage } from "@/i18n/LanguageContext"

/** Element ids of big buttons the bar must not repeat while they are visible. */
export const HERO_CTA_ID = "hero-cta"

/** Thumb-reach "Book", Telegram and phone — on every page except the booking. */
const MobileBar = () => {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const [heroCtaInView, setHeroCtaInView] = useState(pathname === "/")

  useEffect(() => {
    const cta = document.getElementById(HERO_CTA_ID)
    if (!cta) {
      setHeroCtaInView(false)
      return
    }
    const observer = new IntersectionObserver(([entry]) =>
      setHeroCtaInView(entry.isIntersecting)
    )
    observer.observe(cta)
    return () => observer.disconnect()
  }, [pathname])

  if (pathname.startsWith("/booking")) return null

  return (
    <section
      aria-label={t("nav.quick")}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-safe backdrop-blur transition-[transform,visibility] duration-200 md:hidden ${
        heroCtaInView ? "invisible translate-y-full" : ""
      }`}
    >
      <div className="page flex gap-2 py-2.5">
        <Link to="/booking" className="btn btn-primary flex-1 px-4">
          {t("cta.book")}
        </Link>
        <ContactLink
          channel="telegram"
          aria-label={t("cta.telegram")}
          className="btn btn-quiet size-[3.25rem] shrink-0 px-0"
        >
          <Send size="1.3125rem" aria-hidden="true" />
        </ContactLink>
        <ContactLink
          channel="phone"
          aria-label={t("cta.call")}
          className="btn btn-quiet size-[3.25rem] shrink-0 px-0"
        >
          <Phone size="1.3125rem" aria-hidden="true" />
        </ContactLink>
      </div>
    </section>
  )
}

export default MobileBar

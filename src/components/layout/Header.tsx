// src/components/layout/Header.tsx
import { Link, NavLink } from "react-router-dom"
import LanguageSelect from "@/components/layout/LanguageSelect"
import Logo from "@/components/layout/Logo"
import { useLanguage } from "@/i18n/LanguageContext"

const LINKS = [
  { to: "/services", key: "nav.services", shortKey: "nav.services_short" },
  { to: "/contacts", key: "nav.contacts", shortKey: "nav.contacts" }
]

/** Two links fit on any phone, so there is no menu button to look behind. */
const Header = () => {
  const { t } = useLanguage()

  return (
    <header className="z-40 bg-plaster pinned:sticky pinned:top-0">
      <div className="page flex h-16 items-center gap-1 md:h-[4.5rem] md:gap-3">
        <Logo />

        <nav
          aria-label={t("nav.label")}
          className="ml-auto flex items-center md:gap-2"
        >
          {LINKS.map(({ to, key, shortKey }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `inline-flex min-h-11 items-center rounded-full px-2.5 text-note font-medium transition-colors hover:bg-white/60 md:px-4 ${
                  isActive ? "text-primary" : ""
                }`
              }
            >
              <span className="md:hidden">{t(shortKey)}</span>
              <span className="hidden md:inline">{t(key)}</span>
            </NavLink>
          ))}
        </nav>

        <LanguageSelect />

        <Link
          to="/booking"
          className="btn btn-sm btn-primary ml-2 hidden md:inline-flex"
        >
          {t("cta.book")}
        </Link>
      </div>
    </header>
  )
}

export default Header

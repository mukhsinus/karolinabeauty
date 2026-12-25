// src/components/layout/Footer.tsx
import { Link, useLocation } from "react-router-dom"
import { EMAIL, INSTAGRAM, SALONS, telegramUrl } from "@/data/salons"
import { useLanguage } from "@/i18n/LanguageContext"
import { track } from "@/lib/analytics"

const LINK =
  "inline-flex min-h-11 items-center underline-offset-4 hover:underline md:min-h-9"

const Footer = () => {
  const { t } = useLanguage()
  const isBooking = useLocation().pathname.startsWith("/booking")

  return (
    <footer className="bg-foreground text-[#fbeee6]">
      <div
        className={`page grid gap-10 py-12 sm:grid-cols-2 md:grid-cols-3 md:py-16 ${
          isBooking
            ? "lg:grid-cols-[1fr_1fr_0.8fr]"
            : "lg:grid-cols-[1.5fr_1fr_1fr_0.8fr]"
        }`}
      >
        {!isBooking && (
          <div className="sm:col-span-2 md:col-span-3 md:flex md:items-center md:justify-between lg:col-span-1 lg:block">
            <p className="max-w-[12ch] font-display text-[2rem] leading-[1.12] md:max-w-none md:text-[2.5rem] lg:max-w-[12ch]">
              {t("footer.title")}
            </p>
            <Link
              to="/booking"
              className="btn mt-6 bg-[#fbeee6] text-foreground hover:bg-white md:mt-0 lg:mt-6"
            >
              {t("cta.book")}
            </Link>
          </div>
        )}

        {SALONS.map((salon) => (
          <div key={salon.slug}>
            <h2 className="font-body text-base font-semibold">
              {t(salon.nameKey)}
            </h2>
            <p className="mt-1 text-note text-[#e2c6ba]">
              {t(salon.landmarkKey)}
            </p>
            <a
              href={`tel:${salon.phone}`}
              onClick={() => track("phone_click", { salon: salon.slug })}
              className={`${LINK} mt-2 tabular-nums`}
            >
              {salon.phoneLabel}
            </a>
            <br />
            <a
              href={telegramUrl(salon)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("telegram_click", { salon: salon.slug })}
              className={LINK}
            >
              Telegram
            </a>
          </div>
        ))}

        <nav aria-label={t("footer.navigation")} className="flex flex-col">
          <Link to="/services" className={LINK}>
            {t("nav.services")}
          </Link>
          <Link to="/contacts" className={LINK}>
            {t("nav.contacts")}
          </Link>
          <a
            href={INSTAGRAM.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("instagram_click")}
            className={LINK}
          >
            Instagram
          </a>
          <a href={`mailto:${EMAIL}`} className={LINK}>
            {EMAIL}
          </a>
        </nav>
      </div>

      <div className="border-t border-white/15">
        <div
          className={`page flex flex-wrap items-center justify-between gap-x-6 pt-3 text-sm text-[#e2c6ba] md:pb-4 ${
            isBooking ? "pb-4" : "pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))]"
          }`}
        >
          <span>© Karolina Beauty Room</span>
          <a
            href="https://vantalab.uz"
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            {t("footer.developed")}
          </a>
        </div>
      </div>
    </footer>
  )
}

export default Footer

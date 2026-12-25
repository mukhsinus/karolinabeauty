// src/components/home/Hero.tsx
import { Link } from "react-router-dom"
import { Send } from "lucide-react"
import Mirror from "@/components/home/Mirror"
import { ContactLink } from "@/components/layout/ContactDialog"
import { HERO_CTA_ID } from "@/components/layout/MobileBar"
import { useLanguage } from "@/i18n/LanguageContext"

const Hero = () => {
  const { t } = useLanguage()
  return (
    <section className="page grid items-center gap-x-14 gap-y-7 pt-3 md:pt-8 lg:grid-cols-[1fr_1.06fr]">
      <div className="lg:order-2">
        <Mirror alt={t("hero.alt")} />
      </div>

      <div>
        <h1 className="text-[clamp(2.2rem,1.35rem+3.7vw,4.1rem)] leading-[1.06]">
          {t("home.title")}
        </h1>
        <p className="mt-3 max-w-[44ch] text-[17px] leading-relaxed text-muted-foreground md:mt-5 md:text-lg">
          {t("home.lead")}
        </p>
        <div
          id={HERO_CTA_ID}
          className="mt-6 flex flex-col gap-2.5 sm:flex-row md:mt-8"
        >
          <Link to="/booking" className="btn btn-primary">
            {t("home.cta")}
          </Link>
          <ContactLink channel="telegram" className="btn btn-quiet">
            <Send size={19} aria-hidden="true" />
            {t("cta.telegram")}
          </ContactLink>
        </div>
      </div>
    </section>
  )
}

export default Hero

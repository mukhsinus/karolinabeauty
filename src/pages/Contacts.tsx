// src/pages/Contacts.tsx
import { Instagram, Mail } from "lucide-react"
import SalonList from "@/components/salons/SalonList"
import { EMAIL, INSTAGRAM } from "@/data/salons"
import { useLanguage } from "@/i18n/LanguageContext"
import { track } from "@/lib/analytics"

const Contacts = () => {
  const { t } = useLanguage()
  return (
    <div className="plaster-top pb-16 md:pb-24">
      <div className="page pt-6 md:pt-12">
        <h1 className="text-[clamp(2.2rem,1.5rem+2.8vw,3.6rem)]">
          {t("contacts.title")}
        </h1>
        <p className="mt-3 max-w-[90ch] text-lead leading-relaxed text-muted-foreground">
          {t("contacts.lead")}
        </p>

        <h2 className="sr-only">{t("home.salons")}</h2>
        <div className="mt-6 md:mt-10">
          <SalonList />
        </div>

        <div className="mt-6 flex flex-wrap gap-2 md:mt-8">
          <a
            href={INSTAGRAM.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("instagram_click")}
            className="btn btn-sm btn-quiet"
          >
            <Instagram size="1.125rem" aria-hidden="true" />
            {INSTAGRAM.handle}
          </a>
          <a href={`mailto:${EMAIL}`} className="btn btn-sm btn-quiet">
            <Mail size="1.125rem" aria-hidden="true" />
            {EMAIL}
          </a>
        </div>
      </div>
    </div>
  )
}

export default Contacts

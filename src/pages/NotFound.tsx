// src/pages/NotFound.tsx
import { Link } from "react-router-dom"
import { useLanguage } from "@/i18n/LanguageContext"

const NotFound = () => {
  const { t } = useLanguage()
  return (
    <div className="plaster-top">
      <div className="page flex min-h-[70vh] flex-col items-start justify-center py-16">
        <h1 className="text-[clamp(2.2rem,1.5rem+2.8vw,3.6rem)]">
          {t("not_found.title")}
        </h1>
        <p className="mt-3 max-w-[44ch] text-[17px] text-muted-foreground">
          {t("not_found.text")}
        </p>
        <div className="mt-7 flex flex-wrap gap-2.5">
          <Link to="/booking" className="btn btn-primary">
            {t("cta.book")}
          </Link>
          <Link to="/services" className="btn btn-quiet">
            {t("nav.services")}
          </Link>
        </div>
      </div>
    </div>
  )
}

export default NotFound

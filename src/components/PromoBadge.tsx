// src/components/PromoBadge.tsx
import { useLanguage } from "@/i18n/LanguageContext"

const PromoBadge = () => {
  const { t } = useLanguage()
  return (
    <span className="inline-block whitespace-nowrap rounded-full bg-glow/70 px-2 py-0.5 text-[0.8125rem] font-medium leading-tight text-foreground">
      {t("services.promo")}
    </span>
  )
}

export default PromoBadge

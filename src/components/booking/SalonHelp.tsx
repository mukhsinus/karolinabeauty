// src/components/booking/SalonHelp.tsx
import { Phone, Send } from "lucide-react"
import { salonOfBranch, telegramUrl } from "@/data/salons"
import { ContactLink } from "@/components/layout/ContactDialog"
import type { BookingFlow } from "@/hooks/useBookingFlow"
import { useLanguage } from "@/i18n/LanguageContext"
import { track } from "@/lib/analytics"
import { formatDate, levelKey } from "@/lib/format"

/** Message for the administrator with everything the client has already chosen. */
function useRequestText({ service, option, date, time }: BookingFlow) {
  const { t, lang } = useLanguage()
  if (!service || !option) return t("help.message")
  const what = `${t(service.nameKey)} (${t(levelKey(option.level))})`
  const when = date && [formatDate(date, lang), time].filter(Boolean).join(", ")
  return when
    ? t("help.message_when", { what, when })
    : t("help.message_what", { what })
}

/** Telegram and phone: of the chosen salon, or of either one. */
const SalonHelp = ({ flow }: { flow: BookingFlow }) => {
  const { t } = useLanguage()
  const salon = salonOfBranch(flow.branch)
  const text = useRequestText(flow)
  const className = "btn btn-sm btn-quiet px-3"

  const telegram = (
    <>
      <Send size="1.125rem" aria-hidden="true" />
      Telegram
    </>
  )
  const phone = (
    <>
      <Phone size="1.125rem" aria-hidden="true" />
      {t("cta.call")}
    </>
  )

  return (
    <div className="grid max-w-[22.5rem] grid-cols-2 gap-2">
      {salon ? (
        <>
          <a
            href={telegramUrl(salon, text)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("telegram_click", { salon: salon.slug })}
            className={className}
          >
            {telegram}
          </a>
          <a
            href={`tel:${salon.phone}`}
            onClick={() => track("phone_click", { salon: salon.slug })}
            className={className}
          >
            {phone}
          </a>
        </>
      ) : (
        <>
          <ContactLink channel="telegram" className={className}>
            {telegram}
          </ContactLink>
          <ContactLink channel="phone" className={className}>
            {phone}
          </ContactLink>
        </>
      )}
    </div>
  )
}

export default SalonHelp

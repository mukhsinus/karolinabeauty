// src/components/home/NearestTime.tsx
// Real free time on the first page: one tap leads straight to "name and phone".

import { useState } from "react"
import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import Price from "@/components/Price"
import PromoBadge from "@/components/PromoBadge"
import { ContactLink } from "@/components/layout/ContactDialog"
import { branchName, branchParam } from "@/data/salons"
import { POPULAR_SERVICES } from "@/data/services"
import { useNearestTime } from "@/hooks/useAvailability"
import { useBranches, type SalonPlace } from "@/hooks/useBranches"
import { useServices } from "@/hooks/useServices"
import { useLanguage } from "@/i18n/LanguageContext"
import { track } from "@/lib/analytics"
import { bookingHref, serviceParam } from "@/lib/bookingLink"
import { formatDayLabel, formatDuration } from "@/lib/format"
import {
  findService,
  type ServiceItem,
  type ServiceOption
} from "@/lib/servicesMapper"

const SLOTS_SHOWN = 8
/** The second row of times: only where the panel is wide enough to hold it. */
const wideOnly = (i: number) => (i < 4 ? "" : "hidden xl:block")

interface Offer {
  nameKey: string
  service?: ServiceItem
  option?: ServiceOption
}

const SalonTimes = ({ place, offer }: { place: SalonPlace; offer: Offer }) => {
  const { t, lang } = useLanguage()
  const { salon, branch } = place
  const { service, option } = offer

  const { data, isPending, isError } = useNearestTime(
    branch && service && option
      ? { branchId: branch._id, serviceId: service.id, level: option.level }
      : null
  )

  const choice = branch &&
    option && {
      service: serviceParam(offer.nameKey),
      level: option.level,
      branch: branchParam(branch)
    }

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h3 className="font-body text-base font-semibold">
          {salon ? t(salon.nameKey) : branch && branchName(branch, t)}
        </h3>
        {data && (
          <span className="shrink-0 text-note text-muted-foreground">
            {formatDayLabel(data.date, lang, t)}
          </span>
        )}
      </div>

      {isPending ? (
        <div className="grid grid-cols-4 gap-2" aria-hidden="true">
          {Array.from({ length: SLOTS_SHOWN }, (_, i) => (
            <div key={i} className={`skeleton h-12 rounded-2xl ${wideOnly(i)}`} />
          ))}
        </div>
      ) : data ? (
        <ul className="grid grid-cols-4 gap-2">
          {data.slots.slice(0, SLOTS_SHOWN).map(({ time }, i) => (
            <li key={time} className={wideOnly(i)}>
              <Link
                to={bookingHref({ ...choice, date: data.date, time })}
                onClick={() =>
                  track("nearest_time_click", { service: choice?.service })
                }
                className="slot w-full"
              >
                {time}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Link
          to={bookingHref(choice || {})}
          className="slot w-full px-4 text-note font-medium"
        >
          {t(isError ? "nearest.choose" : "nearest.week_full")}
        </Link>
      )}
    </div>
  )
}

const NearestTime = () => {
  const { t, lang } = useLanguage()
  const services = useServices()
  const branches = useBranches()
  const [picked, setPicked] = useState(POPULAR_SERVICES[0].nameKey)

  const offers: Offer[] = POPULAR_SERVICES.flatMap(({ nameKey, level }) => {
    if (!services.isReady) return [{ nameKey }]
    const service = findService(services.catalog, (s) => s.nameKey === nameKey)
    const option = service?.options.find((o) => o.level === level)
    return option ? [{ nameKey, service, option }] : []
  })
  const offer = offers.find((o) => o.nameKey === picked) ?? offers[0]
  if (!offer) return null

  const isFailed = services.isFailed || branches.isFailed

  const title = (
    <h2
      id="nearest-title"
      className="text-[1.625rem] md:text-[2.125rem] xl:col-span-2 xl:col-start-1 xl:row-start-1"
    >
      {t("nearest.title")}
    </h2>
  )

  return (
    <section aria-labelledby="nearest-title" className="page mt-9 md:mt-14">
      {isFailed ? (
        <div className="panel space-y-4 p-5 md:p-8">
          {title}
          <p className="text-muted-foreground">{t("nearest.failed")}</p>
          <ContactLink channel="telegram" className="btn btn-sm btn-quiet">
            {t("cta.telegram")}
          </ContactLink>
        </div>
      ) : (
        // One column on a phone. On a laptop the service and both salons stand
        // side by side, so that the times are in sight without scrolling.
        <div className="panel p-5 md:p-8 xl:grid xl:grid-cols-[26.5rem_1fr] xl:gap-x-10 xl:gap-y-5">
          {title}

          <div className="min-w-0">
            <div
              role="group"
              aria-label={t("nearest.pick_service")}
              className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0 xl:mt-0"
            >
              {offers.map(({ nameKey }) => (
                <button
                  key={nameKey}
                  type="button"
                  aria-pressed={nameKey === offer.nameKey}
                  onClick={() => setPicked(nameKey)}
                  className="chip"
                >
                  {t(nameKey.replace("services.", "popular."))}
                </button>
              ))}
            </div>

            <p className="mt-4 flex min-h-7 flex-wrap items-baseline gap-x-2 text-muted-foreground">
              {offer.service && offer.option ? (
                <>
                  <Price
                    price={offer.option.price}
                    currency={offer.service.currency}
                    isFrom={offer.service.isFrom}
                    className="text-lg font-semibold text-foreground"
                  />
                  <span>· {formatDuration(offer.service.duration, lang)}</span>
                  {offer.option.level === "promo" && <PromoBadge />}
                </>
              ) : (
                <span className="skeleton h-5 w-44" />
              )}
            </p>
          </div>

          <div className="mt-4 grid gap-x-10 gap-y-5 md:grid-cols-2 xl:mt-0">
            {branches.places.map((place) => (
              <SalonTimes key={place.key} place={place} offer={offer} />
            ))}
          </div>

          <Link
            to={bookingHref({
              service: serviceParam(offer.nameKey),
              level: offer.option?.level
            })}
            className="link mt-5 inline-flex min-h-11 items-center gap-1 xl:col-start-2 xl:row-start-1 xl:mt-0 xl:self-end xl:justify-self-end"
          >
            {t("nearest.other")}
            <ChevronRight size="1.125rem" aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  )
}

export default NearestTime

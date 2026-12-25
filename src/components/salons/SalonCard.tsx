// src/components/salons/SalonCard.tsx
import { useState } from "react"
import { Link } from "react-router-dom"
import { Clock, MapPin, Phone, Send } from "lucide-react"
import {
  branchAddress,
  branchName,
  branchParam,
  googleRouteUrl,
  staticMapUrl,
  telegramUrl,
  yandexRouteUrl,
  type Salon
} from "@/data/salons"
import type { SalonPlace } from "@/hooks/useBranches"
import { useLanguage } from "@/i18n/LanguageContext"
import { track } from "@/lib/analytics"
import { bookingHref } from "@/lib/bookingLink"

const external = { target: "_blank", rel: "noopener noreferrer" }

/** Map picture that opens the route; quietly disappears if Yandex is blocked. */
const SalonMap = ({ salon }: { salon: Salon }) => {
  const { t } = useLanguage()
  const [isBroken, setBroken] = useState(false)
  if (isBroken) return null
  return (
    <a
      href={yandexRouteUrl(salon)}
      {...external}
      onClick={() => track("route_click", { salon: salon.slug })}
      className="block overflow-hidden rounded-t-3xl bg-secondary"
    >
      <img
        src={staticMapUrl(salon)}
        alt={`${t("salon.map_alt")}: ${t(salon.nameKey)}`}
        width={650}
        height={300}
        loading="lazy"
        onError={() => setBroken(true)}
        className="aspect-[13/6] w-full object-cover"
      />
    </a>
  )
}

const SalonCard = ({ place }: { place: SalonPlace }) => {
  const { t } = useLanguage()
  const { salon, branch } = place

  const name = salon ? t(salon.nameKey) : branch!.name
  const address = branch
    ? branchAddress(branch, t)
    : salon && t(salon.addressKey)
  const onContact = (event: string) => () =>
    track(event, { salon: place.key })

  return (
    <article className="panel flex h-full flex-col">
      {salon && <SalonMap salon={salon} />}

      <div className="flex flex-1 flex-col p-5 md:p-7">
        <h3 className="text-[26px] md:text-[30px]">
          {branch ? branchName(branch, t) : name}
        </h3>

        <dl className="mt-3 space-y-2.5">
          <div className="flex gap-3">
            <dt>
              <MapPin size={20} className="mt-0.5 text-primary" aria-hidden="true" />
              <span className="sr-only">{t("salon.address")}</span>
            </dt>
            <dd>
              {address}
              {salon && (
                <span className="block text-[15px] text-muted-foreground">
                  {t(salon.landmarkKey)}
                </span>
              )}
            </dd>
          </div>
          <div className="flex gap-3">
            <dt>
              <Clock size={20} className="mt-0.5 text-primary" aria-hidden="true" />
              <span className="sr-only">{t("salon.hours_label")}</span>
            </dt>
            <dd>
              {t("salon.hours")}
              <span className="block text-[15px] text-muted-foreground">
                {t("salon.vip")}
              </span>
            </dd>
          </div>
          {salon && (
            <div className="flex gap-3">
              <dt>
                <Phone size={20} className="mt-0.5 text-primary" aria-hidden="true" />
                <span className="sr-only">{t("booking.phone")}</span>
              </dt>
              <dd>
                <a
                  href={`tel:${salon.phone}`}
                  onClick={onContact("phone_click")}
                  className="py-2 tabular-nums underline-offset-4 hover:underline"
                >
                  {salon.phoneLabel}
                </a>
              </dd>
            </div>
          )}
        </dl>

        {salon && (
          <>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <a
                href={telegramUrl(salon)}
                {...external}
                onClick={onContact("telegram_click")}
                className="btn btn-sm btn-quiet px-3"
              >
                <Send size={18} aria-hidden="true" />
                Telegram
              </a>
              <a
                href={`tel:${salon.phone}`}
                onClick={onContact("phone_click")}
                className="btn btn-sm btn-quiet px-3"
              >
                <Phone size={18} aria-hidden="true" />
                {t("cta.call")}
              </a>
            </div>
            <p className="mt-3 text-[15px] text-muted-foreground">
              {t("salon.route")}:{" "}
              <a
                href={yandexRouteUrl(salon)}
                {...external}
                onClick={onContact("route_click")}
                className="link inline-flex min-h-9 items-center"
              >
                {t("salon.yandex")}
              </a>
              {" · "}
              <a
                href={googleRouteUrl(salon)}
                {...external}
                onClick={onContact("route_click")}
                className="link inline-flex min-h-9 items-center"
              >
                Google Maps
              </a>
            </p>
          </>
        )}

        <div className="mt-auto pt-5">
          <Link
            to={bookingHref({
              branch: branch ? branchParam(branch) : salon?.slug
            })}
            className="btn btn-primary w-full"
          >
            {t("salon.book_here")}
          </Link>
        </div>
      </div>
    </article>
  )
}

export default SalonCard

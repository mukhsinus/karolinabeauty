// src/pages/BookingSuccess.tsx
// A page of its own, so ads and analytics can count /booking/success visits.

import { useMemo, type ReactNode } from "react"
import { Link, Navigate } from "react-router-dom"
import { CalendarPlus, Check, Phone, Send } from "lucide-react"
import Price from "@/components/Price"
import {
  branchAddress,
  branchName,
  branchParam,
  googleRouteUrl,
  salonOfBranch,
  telegramUrl,
  yandexRouteUrl
} from "@/data/salons"
import { useHydrated } from "@/hooks/useHydrated"
import { useLanguage } from "@/i18n/LanguageContext"
import { track } from "@/lib/analytics"
import { bookingHref } from "@/lib/bookingLink"
import { buildIcs, googleCalendarUrl } from "@/lib/calendar"
import { formatDate, formatDuration, levelKey } from "@/lib/format"
import { readLastBooking, type LastBooking } from "@/utils/bookingGuard"

const external = { target: "_blank", rel: "noopener noreferrer" }

const Line = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="border-t border-border py-3.5">
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd className="mt-0.5 leading-snug">{children}</dd>
  </div>
)

const Ticket = ({ booking }: { booking: LastBooking }) => {
  const { t, lang } = useLanguage()
  const { branch, date, time } = booking
  const salon = salonOfBranch(branch)
  const service = t(booking.nameKey)
  const address = branchAddress(branch, t)
  const when = `${formatDate(date, lang)}, ${time}`

  const event = {
    title: `${service} — Karolina Beauty Room`,
    details: [salon && t(salon.landmarkKey), salon?.phoneLabel]
      .filter(Boolean)
      .join("\n"),
    location: `${address}, ${t("salon.city")}`,
    date,
    time,
    durationMin: booking.duration
  }
  const icsHref = `data:text/calendar;charset=utf-8,${encodeURIComponent(buildIcs(event))}`

  return (
    // the ticket stands beside the rest on a laptop, in the middle on a phone
    <div className="page pt-8 text-center md:pt-14 lg:grid lg:grid-cols-[1fr_1.15fr] lg:grid-rows-[auto_auto_1fr] lg:gap-x-16 lg:text-left">
      <div className="lg:pt-6">
        <span className="lit light-up inline-flex size-[4.25rem] items-center justify-center rounded-full text-primary">
          <Check size="2.125rem" strokeWidth={2.4} aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-[2.125rem] md:text-[2.875rem]">
          {t(booking.isRepeat ? "success.repeat_title" : "success.title")}
        </h1>
        <p className="mx-auto mt-2 max-w-[38ch] text-lead text-muted-foreground lg:mx-0">
          {t(booking.isRepeat ? "success.repeat_text" : "success.text")}
        </p>
      </div>

      <div className="panel mt-6 p-5 text-left md:p-8 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-0">
        <p className="font-display text-[1.6875rem] leading-tight first-letter:uppercase md:text-[2.125rem]">
          {when}
        </p>
        <dl className="mt-4">
          <Line label={t("booking.service")}>
            <span className="font-medium">{service}</span>
            <span className="block text-note text-muted-foreground">
              <Price
                price={booking.price}
                currency={booking.currency}
                isFrom={booking.isFrom}
              />
              {` · ${formatDuration(booking.duration, lang)} · ${t(levelKey(booking.level))}`}
            </span>
          </Line>
          <Line label={t("booking.branch")}>
            <span className="font-medium">{branchName(branch, t)}</span>
            <span className="block text-note text-muted-foreground">
              {address}
            </span>
            {salon && (
              <>
                <span className="block text-note text-muted-foreground">
                  {t(salon.landmarkKey)}
                </span>
                <span className="text-note">
                  {t("salon.route")}:{" "}
                  <a
                    href={yandexRouteUrl(salon)}
                    {...external}
                    className="link inline-flex min-h-9 items-center"
                  >
                    {t("salon.yandex")}
                  </a>
                  {" · "}
                  <a
                    href={googleRouteUrl(salon)}
                    {...external}
                    className="link inline-flex min-h-9 items-center"
                  >
                    Google Maps
                  </a>
                </span>
              </>
            )}
          </Line>
        </dl>

        <p className="border-t border-border pt-3.5 text-sm text-muted-foreground">
          {t("success.calendar")}
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <a
            href={googleCalendarUrl(event)}
            {...external}
            aria-label={`${t("success.calendar")}: Google`}
            className="btn btn-sm btn-quiet px-3"
          >
            <CalendarPlus size="1.125rem" aria-hidden="true" />
            Google
          </a>
          <a
            href={icsHref}
            download="karolina-beauty-room.ics"
            aria-label={`${t("success.calendar")}: ${t("success.other_calendar")}`}
            className="btn btn-sm btn-quiet px-3"
          >
            <CalendarPlus size="1.125rem" aria-hidden="true" />
            {t("success.other_calendar")}
          </a>
        </div>
      </div>

      {salon && (
        <div className="mt-6 lg:mt-8">
          <p className="mx-auto max-w-[44ch] text-muted-foreground lg:mx-0">
            {t("success.change_plans")}
          </p>
          <div className="mx-auto mt-3 grid max-w-[22.5rem] grid-cols-2 gap-2 lg:mx-0">
            <a
              href={telegramUrl(
                salon,
                t("success.message", { what: service, when })
              )}
              {...external}
              onClick={() => track("telegram_click", { salon: salon.slug })}
              className="btn btn-sm btn-quiet px-3"
            >
              <Send size="1.125rem" aria-hidden="true" />
              Telegram
            </a>
            <a
              href={`tel:${salon.phone}`}
              onClick={() => track("phone_click", { salon: salon.slug })}
              className="btn btn-sm btn-quiet px-3"
            >
              <Phone size="1.125rem" aria-hidden="true" />
              {t("cta.call")}
            </a>
          </div>
        </div>
      )}

      <div className="mt-8">
        <Link
          to={bookingHref({ branch: branchParam(branch) })}
          className="btn btn-primary"
        >
          {t("booking.book_another")}
        </Link>
      </div>
    </div>
  )
}

const BookingSuccess = () => {
  const isHydrated = useHydrated()
  const booking = useMemo(
    () => (isHydrated ? readLastBooking() : undefined),
    [isHydrated]
  )
  if (booking === null) return <Navigate to="/booking" replace />
  return (
    <div className="plaster-top min-h-[80vh] pb-16 md:pb-24">
      {booking && <Ticket booking={booking} />}
    </div>
  )
}

export default BookingSuccess

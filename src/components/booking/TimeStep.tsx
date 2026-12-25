// src/components/booking/TimeStep.tsx
import { useEffect, useRef, type ReactNode } from "react"
import { useIsFetching, useQueryClient } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import SalonHelp from "@/components/booking/SalonHelp"
import LoadError from "@/components/LoadError"
import { useDayAvailability, useDaysAvailability } from "@/hooks/useAvailability"
import type { BookingFlow } from "@/hooks/useBookingFlow"
import { useLanguage } from "@/i18n/LanguageContext"
import type { AvailabilitySlot } from "@/lib/api"
import { dayParts, formatDayLabel } from "@/lib/format"

const PARTS = [
  { key: "booking.morning", has: (h: number) => h < 12 },
  { key: "booking.day", has: (h: number) => h >= 12 && h < 17 },
  { key: "booking.evening", has: (h: number) => h >= 17 }
]

const SLOT_GRID =
  "grid grid-cols-4 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(5rem,1fr))]"

/** Regular hours first; early and late VIP time in a group of its own. */
function groupSlots(slots: AvailabilitySlot[]) {
  const regular = slots.filter((s) => !s.isVip)
  return [
    ...PARTS.map(({ key, has }) => ({
      key,
      slots: regular.filter((s) => has(Number(s.time.slice(0, 2))))
    })),
    { key: "booking.vip_time", slots: slots.filter((s) => s.isVip) }
  ].filter((group) => group.slots.length > 0)
}

const Message = ({ children }: { children: ReactNode }) => (
  <div className="mt-5 space-y-4">{children}</div>
)

const TimeStep = ({ flow }: { flow: BookingFlow }) => {
  const { t, lang } = useLanguage()
  const { target, days, date, time, hrefWith } = flow
  const strip = useRef<HTMLUListElement>(null)
  const client = useQueryClient()
  const isFetching = useIsFetching({ queryKey: ["availability"] }) > 0

  const week = useDaysAvailability(target, days)

  // The nearest free day opens by itself, once all days before it are known.
  const firstKnown = week.find((d) => d.isLoading || d.slots.length > 0)
  const nearest = firstKnown?.isLoading ? undefined : firstKnown
  const shownDate = date ?? nearest?.date
  const day = week.find((d) => d.date === shownDate)
  useDayAvailability(target, shownDate) // keeps the open day up to date

  const isWaiting = !shownDate && week.some((d) => d.isLoading)
  const isLost = week.every((d) => d.isFailed)

  useEffect(() => {
    const list = strip.current
    const cell = list?.querySelector<HTMLElement>('[aria-current="true"]')
    if (list && cell) {
      list.scrollTo({ left: cell.offsetLeft - list.clientWidth / 3 })
    }
  }, [shownDate])

  if (isLost) {
    return (
      <LoadError
        text={t("booking.time_failed")}
        onRetry={() => client.invalidateQueries({ queryKey: ["availability"] })}
        isRetrying={isFetching}
        isNested
      />
    )
  }

  if (week.some((d) => d.isManual)) {
    return (
      <Message>
        <p>{t("booking.manual_contact")}</p>
        <SalonHelp flow={flow} />
      </Message>
    )
  }

  return (
    <>
      <ul
        ref={strip}
        // the tall padding is room for the glow, which scrolling would cut off
        className="no-scrollbar relative -mx-4 -my-5 flex gap-2 overflow-x-auto px-4 py-6 md:-mx-6 md:px-6 lg:grid lg:grid-cols-7 lg:overflow-visible"
      >
        {week.map(({ date: ymd, slots, isLoading, isFailed }) => {
          const { weekday, day: number, month, isWeekend } = dayParts(ymd, lang)
          const isShown = ymd === shownDate
          const isFull = !isLoading && !isFailed && slots.length === 0
          const cell = (
            <>
              <span className={isWeekend && !isFull ? "text-primary" : ""}>
                {weekday}
              </span>{" "}
              <span className="text-[1.3125rem] font-semibold leading-tight">
                {number}
              </span>{" "}
              <span className="text-[0.8125rem] leading-tight">
                {isFull ? t("booking.full_short") : month.slice(0, 3)}
              </span>
            </>
          )
          const base =
            "flex h-[5.25rem] w-[3.875rem] flex-col items-center justify-center rounded-2xl text-sm lg:w-auto"

          return (
            <li key={ymd} className="shrink-0">
              {isFull && !isShown ? (
                <span className={`${base} text-muted-foreground`}>{cell}</span>
              ) : (
                <Link
                  to={hrefWith({ date: ymd, time: undefined })}
                  replace
                  aria-current={isShown || undefined}
                  className={`${base} transition-colors ${
                    isShown ? "lit" : "bg-muted/70 hover:bg-secondary"
                  } ${isLoading ? "animate-pulse" : ""}`}
                >
                  {cell}
                </Link>
              )}
            </li>
          )
        })}
      </ul>

      {(isWaiting || day?.isLoading) && (
        <div className="mt-5" role="status">
          <span className="sr-only">{t("booking.loading_slots")}</span>
          <div className="skeleton h-6 w-40" />
          <div className={`mt-3 ${SLOT_GRID}`}>
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="skeleton h-12 rounded-2xl" />
            ))}
          </div>
        </div>
      )}

      {day && !day.isLoading && day.slots.length > 0 && (
        <div className="mt-5" aria-live="polite">
          <p className="text-lead font-semibold first-letter:uppercase">
            {formatDayLabel(day.date, lang, t)}
          </p>
          <div className="mt-3.5 grid gap-x-10 gap-y-3.5 xl:grid-cols-2">
            {groupSlots(day.slots).map((group) => (
              <div key={group.key}>
                <h3 className="font-body text-note font-normal text-muted-foreground">
                  {t(group.key)}
                </h3>
                <ul className={`mt-2 ${SLOT_GRID}`}>
                  {group.slots.map((slot) => (
                    <li key={slot.time}>
                      <Link
                        to={hrefWith({ date: day.date, time: slot.time })}
                        aria-current={slot.time === time || undefined}
                        className={`slot w-full ${slot.time === time ? "lit" : ""}`}
                      >
                        {slot.time}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {day && !day.isLoading && day.slots.length === 0 && (
        <Message>
          <p>{t(day.isFailed ? "booking.time_failed" : "booking.day_full")}</p>
          {nearest && nearest.date !== day.date && (
            <Link
              to={hrefWith({ date: nearest.date, time: undefined })}
              replace
              className="btn btn-sm btn-primary"
            >
              {t("booking.show_nearest", {
                day: formatDayLabel(nearest.date, lang, t)
              })}
            </Link>
          )}
        </Message>
      )}

      {!shownDate && !isWaiting && (
        <Message>
          <p>{t("booking.all_full")}</p>
          <SalonHelp flow={flow} />
        </Message>
      )}
    </>
  )
}

export default TimeStep

// src/components/booking/BookingWizard.tsx
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode
} from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"
import ContactStep from "@/components/booking/ContactStep"
import SalonHelp from "@/components/booking/SalonHelp"
import SalonStep from "@/components/booking/SalonStep"
import ServiceStep from "@/components/booking/ServiceStep"
import StepCard from "@/components/booking/StepCard"
import TimeStep from "@/components/booking/TimeStep"
import LoadError from "@/components/LoadError"
import Price from "@/components/Price"
import {
  branchAddress,
  branchName,
  branchParam,
  salonOfBranch,
  type Branch
} from "@/data/salons"
import { freeSlots, useDayAvailability } from "@/hooks/useAvailability"
import { STEPS, useBookingFlow, type Step } from "@/hooks/useBookingFlow"
import { useLanguage } from "@/i18n/LanguageContext"
import { track } from "@/lib/analytics"
import { createBooking } from "@/lib/api"
import { toBookingProblem, type BookingProblem } from "@/lib/bookingErrors"
import { serviceParam } from "@/lib/bookingLink"
import {
  loadProfile,
  rememberProfile,
  type ClientProfile
} from "@/lib/clientProfile"
import { formatDate, formatDuration, levelKey } from "@/lib/format"
import {
  bookingFingerprint,
  hasCompletedBooking,
  rememberCompletedBooking,
  saveLastBooking
} from "@/utils/bookingGuard"

const TITLES: Record<Step, { title: string; prompt: string }> = {
  service: { title: "booking.service", prompt: "booking.select_service" },
  salon: { title: "booking.branch", prompt: "booking.select_branch" },
  time: { title: "booking.date_time", prompt: "booking.select_date_time" },
  contacts: { title: "booking.details", prompt: "booking.enter_details" }
}

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

/** Taller than the screen, so nothing below jumps when the list replaces it. */
const Skeleton = () => (
  <div className="panel space-y-3 p-5 md:p-7" aria-hidden="true">
    <div className="skeleton h-8 w-56" />
    {Array.from({ length: 12 }, (_, i) => (
      <div key={i} className="skeleton h-16 rounded-2xl" />
    ))}
  </div>
)

const BookingWizard = () => {
  const { t, lang } = useLanguage()
  const navigate = useNavigate()
  const client = useQueryClient()
  const flow = useBookingFlow()
  const { step, service, option, branch, date, time, target, dropTime } = flow

  const [lostTime, setLostTime] = useState<string | null>(null)
  const [isSubmitting, setSubmitting] = useState(false)
  const [problem, setProblem] = useState<BookingProblem | null>(null)
  // Set while our own request may already have taken the slot.
  const isSent = useRef(false)

  /* ---- the chosen time may be taken while the client is typing ---- */

  const day = useDayAvailability(time ? target : null, date)
  const isTimeTaken = Boolean(
    time &&
      date &&
      day.data?.type === "slots" &&
      !freeSlots(date, day.data).some((s) => s.time === time)
  )

  const loseTime = useCallback(
    (value: string) => {
      setLostTime(value)
      dropTime()
    },
    [dropTime]
  )

  useEffect(() => {
    if (isTimeTaken && !isSent.current) loseTime(time!)
  }, [isTimeTaken, time, loseTime])

  useEffect(() => {
    if (time) setLostTime(null)
    setProblem(null)
    isSent.current = false
  }, [time, date, target])

  /* ---- the next step comes to the reader, not the other way round ---- */

  const activeRef = useRef<HTMLLIElement>(null)
  const shownStep = flow.isResolving ? null : step
  const previousStep = useRef<Step | null>(null)

  useIsomorphicLayoutEffect(() => {
    if (shownStep && previousStep.current && activeRef.current) {
      const { top, bottom } = activeRef.current.getBoundingClientRect()
      // from the very top, when the choices made so far fit on the screen too
      const isAllInSight = window.scrollY + bottom <= window.innerHeight
      const header = window.matchMedia("(min-width: 768px)").matches ? 72 : 0
      window.scrollTo(
        0,
        isAllInSight ? 0 : window.scrollY + top - header - 12
      )
      activeRef.current.querySelector("h2")?.focus({ preventScroll: true })
    }
    previousStep.current = shownStep
    if (shownStep === "contacts") track("contacts_opened")
  }, [shownStep])

  /* ---- sending ---- */

  const submit = async ({ name, phone }: ClientProfile) => {
    if (isSubmitting || !service || !option || !branch || !date || !time) return

    const payload = {
      branchId: branch._id,
      serviceId: service.id,
      serviceName: t(service.nameKey),
      serviceLevel: option.level,
      serviceDuration: service.duration,
      price: option.price,
      date,
      time,
      name,
      phone
    }
    const fingerprint = bookingFingerprint(payload)

    const finish = (isRepeat: boolean) => {
      rememberCompletedBooking(fingerprint)
      rememberProfile({ name, phone })
      saveLastBooking({
        nameKey: service.nameKey,
        level: option.level,
        price: option.price,
        currency: service.currency,
        isFrom: service.isFrom,
        duration: service.duration,
        branch,
        date,
        time,
        isRepeat
      })
      if (!isRepeat) {
        track("booking_success", {
          service: serviceParam(service.nameKey),
          salon: branchParam(branch),
          value: option.price,
          currency: service.currency
        })
      }
      client.invalidateQueries({ queryKey: ["nearest"] })
      navigate("/booking/success", { replace: true })
    }

    if (hasCompletedBooking(fingerprint)) return finish(true)

    isSent.current = true
    setSubmitting(true)
    setProblem(null)
    track("booking_submit", { service: serviceParam(service.nameKey) })

    try {
      await createBooking(payload)
      finish(false)
    } catch (error) {
      const reason = toBookingProblem(error)
      if (reason === "duplicate") return finish(true)

      track("booking_error", { reason })
      setSubmitting(false)
      if (reason === "slot_taken") {
        isSent.current = false
        client.invalidateQueries({ queryKey: ["availability"] })
        loseTime(time)
      } else {
        // "network" and "unknown" may hide a booking that was in fact created:
        // the slot check stays off, and a retry is recognised as a duplicate.
        setProblem(reason)
      }
    }
  }

  /* ---- view ---- */

  const describeSalon = (b: Branch) => {
    const landmarkKey = salonOfBranch(b)?.landmarkKey
    return (
      <>
        <span className="font-medium">{branchName(b, t)}</span>
        <span className="block text-[15px] text-muted-foreground">
          {flow.isSalonFixed
            ? t("booking.premium_salon")
            : landmarkKey
              ? t(landmarkKey)
              : branchAddress(b, t)}
        </span>
      </>
    )
  }

  const summary: Record<Step, ReactNode> = {
    service: service && option && (
      <>
        <span className="font-medium">{t(service.nameKey)}</span>
        <span className="block text-[15px] text-muted-foreground">
          <Price
            price={option.price}
            currency={service.currency}
            isFrom={service.isFrom}
          />
          {` · ${formatDuration(service.duration, lang)} · ${t(levelKey(option.level))}`}
        </span>
      </>
    ),
    salon: branch && describeSalon(branch),
    time: date && time && (
      <span className="font-medium">{`${formatDate(date, lang)}, ${time}`}</span>
    ),
    contacts: null
  }

  const content: Record<Step, () => ReactNode> = {
    service: () => <ServiceStep flow={flow} />,
    salon: () => <SalonStep flow={flow} />,
    time: () => (
      <>
        {lostTime && (
          <p role="alert" className="mb-4 rounded-2xl bg-glow/60 p-4 leading-snug">
            {t("booking.time_lost", { time: lostTime })}{" "}
            {loadProfile().phone && t("booking.contacts_kept")}
          </p>
        )}
        <TimeStep flow={flow} />
      </>
    ),
    contacts: () => (
      <ContactStep
        flow={flow}
        isSubmitting={isSubmitting}
        problem={problem}
        onSubmit={submit}
      />
    )
  }

  return (
    <div className="page grid items-start gap-x-8 pt-5 md:pt-10 lg:grid-cols-[minmax(0,1fr)_340px]">
      <h1 className="mb-4 text-[30px] md:mb-7 md:text-[46px] lg:col-span-2">
        {t("booking.title")}
      </h1>

      <div className="min-w-0">
        {flow.isFailed ? (
          <LoadError
            text={t("booking.failed")}
            onRetry={() => {
              flow.services.refetch()
              flow.branchesState.refetch()
            }}
            isRetrying={
              flow.services.isRetrying || flow.branchesState.isRetrying
            }
          />
        ) : flow.isResolving ? (
          <Skeleton />
        ) : (
          <ol className="space-y-2.5">
            {STEPS.map((id, i) => {
              const isActive = id === step
              return (
                <StepCard
                  key={id}
                  ref={isActive ? activeRef : undefined}
                  number={i + 1}
                  title={t(TITLES[id].title)}
                  prompt={t(TITLES[id].prompt)}
                  state={isActive ? "active" : flow.done[id] ? "done" : "ahead"}
                  summary={summary[id]}
                  editTo={
                    id === "salon" && flow.isSalonFixed
                      ? undefined
                      : flow.hrefWith({ edit: id })
                  }
                >
                  {isActive && content[id]()}
                </StepCard>
              )
            })}
          </ol>
        )}
      </div>

      <aside className="mt-6 lg:sticky lg:top-[84px] lg:mt-0">
        <div className="rounded-3xl border border-foreground/10 p-5 md:p-6">
          {option && service && (
            <p className="mb-5 hidden items-baseline justify-between gap-3 border-b border-foreground/10 pb-5 lg:flex">
              <span className="text-muted-foreground">{t("booking.price")}</span>
              <Price
                price={option.price}
                currency={service.currency}
                isFrom={service.isFrom}
                className="font-display text-[30px]"
              />
            </p>
          )}
          <h2 className="font-body text-[17px] font-semibold">
            {t("help.title")}
          </h2>
          <p className="mb-4 mt-1 text-[15px] leading-relaxed text-muted-foreground">
            {t("help.text")}
          </p>
          <SalonHelp flow={flow} />
        </div>
      </aside>
    </div>
  )
}

export default BookingWizard

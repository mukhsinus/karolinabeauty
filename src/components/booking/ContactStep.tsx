// src/components/booking/ContactStep.tsx
import { useRef, useState, type FormEvent } from "react"
import { LoaderCircle } from "lucide-react"
import PhoneField from "@/components/booking/PhoneField"
import SalonHelp from "@/components/booking/SalonHelp"
import Price from "@/components/Price"
import type { BookingFlow } from "@/hooks/useBookingFlow"
import { useLanguage } from "@/i18n/LanguageContext"
import type { BookingProblem } from "@/lib/bookingErrors"
import { loadProfile, saveDraft, type ClientProfile } from "@/lib/clientProfile"
import { formatDayMonth } from "@/lib/format"
import { isPhoneComplete } from "@/lib/phone"

interface ContactStepProps {
  flow: BookingFlow
  isSubmitting: boolean
  problem: BookingProblem | null
  onSubmit: (client: ClientProfile) => void
}

const isNameValid = (name: string) => name.trim().length >= 2

// ym-disable-keys: Yandex.Metrica must not record names and phones
const FIELD =
  "ym-disable-keys mt-1.5 block h-[3.375rem] w-full rounded-2xl border border-input bg-white px-4 text-lead outline-none transition-shadow focus:border-primary focus:shadow-[0_0_0_3px_hsl(var(--glow))] aria-[invalid=true]:border-destructive"

const ContactStep = ({
  flow,
  isSubmitting,
  problem,
  onSubmit
}: ContactStepProps) => {
  const { t, lang } = useLanguage()
  const { service, option, date, time } = flow
  const [client, setClient] = useState(loadProfile)
  const [isChecked, setChecked] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLDivElement>(null)

  const nameError = isChecked && !isNameValid(client.name)
  const phoneError = isChecked && !isPhoneComplete(client.phone)

  const change = (patch: Partial<ClientProfile>) => {
    const next = { ...client, ...patch }
    setClient(next)
    saveDraft(next)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setChecked(true)
    if (!isNameValid(client.name)) nameRef.current?.focus()
    else if (!isPhoneComplete(client.phone)) {
      phoneRef.current?.querySelector("input")?.focus()
    } else onSubmit({ name: client.name.trim(), phone: client.phone })
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="client-name" className="font-medium">
            {t("booking.name")}
          </label>
          <input
            id="client-name"
            ref={nameRef}
            name="name"
            autoComplete="given-name"
            autoCapitalize="words"
            maxLength={60}
            value={client.name}
            onChange={(e) => change({ name: e.target.value })}
            aria-invalid={nameError || undefined}
            aria-describedby={nameError ? "client-name-error" : undefined}
            className={FIELD}
          />
          {nameError && (
            <p id="client-name-error" className="mt-1.5 text-note text-destructive">
              {t("booking.name_error")}
            </p>
          )}
        </div>

        <div ref={phoneRef}>
          <label htmlFor="client-phone" className="font-medium">
            {t("booking.phone")}
          </label>
          <PhoneField
            id="client-phone"
            name="phone"
            placeholder="+998"
            value={client.phone}
            onChange={(phone) => change({ phone })}
            aria-invalid={phoneError || undefined}
            aria-describedby={
              phoneError ? "client-phone-error" : "client-phone-hint"
            }
            className={`${FIELD} tabular-nums placeholder:text-muted-foreground/70`}
          />
          {phoneError ? (
            <p id="client-phone-error" className="mt-1.5 text-note text-destructive">
              {t("booking.phone_error")}
            </p>
          ) : (
            <p id="client-phone-hint" className="mt-1.5 text-note text-muted-foreground">
              {t("booking.phone_hint")}
            </p>
          )}
        </div>
      </div>

      {problem && (
        <div role="alert" className="mt-5 rounded-2xl bg-destructive/10 p-4">
          <p className="mb-3">{t(`booking.problem_${problem}`)}</p>
          <SalonHelp flow={flow} />
        </div>
      )}

      {service && option && date && time && (
        <>
          <p className="mt-5 flex items-baseline justify-between gap-4 lg:hidden">
            <span className="text-muted-foreground">{t("booking.price")}</span>
            <Price
              price={option.price}
              currency={service.currency}
              isFrom={service.isFrom}
              className="font-display text-[1.625rem]"
            />
          </p>

          <div className="mt-3 lg:mt-6 xl:grid xl:grid-cols-2 xl:items-center xl:gap-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary w-full px-4 disabled:cursor-wait"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle
                    size="1.25rem"
                    className="animate-spin"
                    aria-hidden="true"
                  />
                  {t("booking.submitting")}
                </>
              ) : (
                t("booking.submit", { date: formatDayMonth(date, lang), time })
              )}
            </button>
            <p className="mt-3 text-center text-note text-muted-foreground xl:mt-0 xl:text-left">
              {t("booking.no_prepayment")}
            </p>
          </div>
        </>
      )}
    </form>
  )
}

export default ContactStep

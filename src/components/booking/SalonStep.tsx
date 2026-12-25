// src/components/booking/SalonStep.tsx
import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import {
  branchAddress,
  branchName,
  branchParam,
  salonOfBranch,
  type Branch
} from "@/data/salons"
import { useNearestTime } from "@/hooks/useAvailability"
import type { BookingFlow } from "@/hooks/useBookingFlow"
import { useLanguage } from "@/i18n/LanguageContext"
import { track } from "@/lib/analytics"
import { formatDayLabel } from "@/lib/format"

/** "Next free: today, 15:30" — often the reason to pick one salon or the other. */
const Nearest = ({ branch, flow }: { branch: Branch; flow: BookingFlow }) => {
  const { t, lang } = useLanguage()
  const { service, option } = flow
  const { data, isPending, isError } = useNearestTime(
    service && option
      ? { branchId: branch._id, serviceId: service.id, level: option.level }
      : null
  )

  if (!option || isError) return null
  if (isPending) return <span className="skeleton mt-2 block h-5 w-48" />
  return (
    <span className="mt-1.5 block text-[15px] font-medium text-primary">
      {data
        ? t("booking.nearest", {
            day: formatDayLabel(data.date, lang, t),
            time: data.slots[0].time
          })
        : t("nearest.week_full")}
    </span>
  )
}

const SalonStep = ({ flow }: { flow: BookingFlow }) => {
  const { t } = useLanguage()

  return (
    <ul className="space-y-3">
      {flow.salons.map((branch) => {
        const salon = salonOfBranch(branch)
        const isSelected = branch._id === flow.branch?._id
        return (
          <li key={branch._id}>
            <Link
              to={flow.hrefWith({ branch: branchParam(branch) })}
              onClick={() =>
                track("salon_selected", { salon: branchParam(branch) })
              }
              aria-current={isSelected || undefined}
              className={`flex items-center gap-3 rounded-2xl p-4 transition-colors ${
                isSelected ? "lit" : "bg-background hover:bg-secondary/70"
              }`}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-semibold">
                  {branchName(branch, t)}
                </span>
                <span className="mt-0.5 block text-[15px] leading-snug text-muted-foreground">
                  {branchAddress(branch, t)}
                  {salon && (
                    <span className="block">{t(salon.landmarkKey)}</span>
                  )}
                </span>
                <Nearest branch={branch} flow={flow} />
              </span>
              <ChevronRight
                size={22}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export default SalonStep

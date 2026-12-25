// src/components/booking/ServiceStep.tsx
import { Link } from "react-router-dom"
import ServiceGroup from "@/components/catalog/ServiceGroup"
import type { BookingFlow } from "@/hooks/useBookingFlow"
import { useLanguage } from "@/i18n/LanguageContext"
import { track } from "@/lib/analytics"
import { bookingHref, serviceParam } from "@/lib/bookingLink"

const ServiceStep = ({ flow }: { flow: BookingFlow }) => {
  const { t } = useLanguage()
  const { params, services, service, option, hrefWith } = flow
  const { catalog } = services

  const category =
    catalog.find((c) => c.id === (params.cat ?? service?.category)) ??
    catalog[0]

  return (
    <>
      <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:-mx-6 md:px-6">
        {catalog.map(({ id, nameKey }) => (
          <li key={id}>
            <Link
              to={bookingHref({ ...params, cat: id })}
              replace
              aria-current={id === category.id || undefined}
              className="chip"
            >
              {t(nameKey)}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-2 divide-y divide-border">
        {category.groups.map((group) => (
          <ServiceGroup
            key={group.id}
            group={group}
            action={t("booking.pick")}
            hrefFor={(s, o) =>
              hrefWith({ service: serviceParam(s.nameKey), level: o.level })
            }
            selected={
              service && option
                ? { serviceId: service.id, level: option.level }
                : undefined
            }
            onPick={(s, o) =>
              track("service_selected", {
                service: serviceParam(s.nameKey),
                level: o.level
              })
            }
            isNested
            hasTitle={group.titleKey !== category.nameKey}
          />
        ))}
      </div>
    </>
  )
}

export default ServiceStep

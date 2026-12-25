// src/components/catalog/ServiceGroup.tsx
// One card of the price list. The same card is the first step of the booking:
// a price is always a link that remembers the service and the master level.

import { Link } from "react-router-dom"
import Price from "@/components/Price"
import PromoBadge from "@/components/PromoBadge"
import { useLanguage } from "@/i18n/LanguageContext"
import { formatDuration, levelKey } from "@/lib/format"
import type {
  CatalogEntry,
  CatalogGroup,
  ServiceItem,
  ServiceOption
} from "@/lib/servicesMapper"

type HrefFor = (service: ServiceItem, option: ServiceOption) => string

/** The no-break space keeps the dot on the line that it ends. */
const DOT = "\u00a0· "

interface RowProps {
  /** Empty for a promo level: the badge says it all. */
  title?: string
  about?: string
  service: ServiceItem
  option: ServiceOption
  /** Level name, when the title does not tell it. */
  level?: string
  to: string
  action: string
  isSelected: boolean
  onPick?: () => void
}

const Row = ({
  title,
  about,
  service,
  option,
  level,
  to,
  action,
  isSelected,
  onPick
}: RowProps) => {
  const { lang } = useLanguage()
  const isPromo = option.level === "promo" || service.isPromo

  return (
    <Link
      to={to}
      onClick={onPick}
      aria-current={isSelected || undefined}
      className={`group flex min-h-[72px] items-center gap-3 rounded-2xl px-3 py-3 transition-colors md:px-4 ${
        isSelected ? "lit" : "hover:bg-muted/60"
      }`}
    >
      <span className="min-w-0 flex-1">
        <span className="block font-medium leading-snug">
          {title} {isPromo && <PromoBadge />}
        </span>
        {about && (
          <span className="block text-[15px] leading-snug text-muted-foreground">
            {about}
          </span>
        )}
        <span className="mt-0.5 block text-[15px] text-muted-foreground">
          <Price
            price={option.price}
            currency={service.currency}
            isFrom={service.isFrom}
            className="text-[17px] font-semibold text-foreground"
          />
          {`${DOT}${formatDuration(service.duration, lang)}`}
          {level && DOT + level}
        </span>
      </span>
      <span className="shrink-0 rounded-full border border-primary/30 px-3.5 py-2 text-[15px] font-medium leading-none text-primary transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
        {action}
      </span>
    </Link>
  )
}

interface ServiceGroupProps {
  group: CatalogGroup
  hrefFor: HrefFor
  action: string
  selected?: { serviceId: string; level: string }
  onPick?: (service: ServiceItem, option: ServiceOption) => void
  /** Inside another card the group does not need a card of its own. */
  isNested?: boolean
  /** The only group of a category: takes the whole width in two columns. */
  isWide?: boolean
  /** False when the heading above already says the same. */
  hasTitle?: boolean
}

const ServiceGroup = ({
  group,
  hrefFor,
  action,
  selected,
  onPick,
  isNested = false,
  isWide = false,
  hasTitle = true
}: ServiceGroupProps) => {
  const { t } = useLanguage()

  const renderEntry = ({ key, service, options }: CatalogEntry) => {
    const name = t(service.nameKey)

    if (options.length === 0) {
      return (
        <li key={key} className="min-h-[72px] px-3 py-3 md:px-4">
          <span className="block font-medium leading-snug">{name}</span>
          <span className="skeleton mt-2 block h-4 w-40" />
        </li>
      )
    }

    const aboutKey = service.nameKey.replace(".", ".about.")
    const about = t(aboutKey) === aboutKey ? undefined : t(aboutKey)
    const isSplitByLevel = options.length > 1
    const isTitleRepeated = service.nameKey === group.titleKey
    const isLevelObvious = group.id === "premium"

    return (
      <li key={key}>
        {isSplitByLevel && (!isTitleRepeated || about) && (
          <div className={`px-3 md:px-4 ${isTitleRepeated ? "" : "pt-3"}`}>
            {!isTitleRepeated && <p className="font-semibold">{name}</p>}
            {about && (
              <p className="text-[15px] leading-snug text-muted-foreground">
                {about}
              </p>
            )}
          </div>
        )}
        {options.map((option) => (
          <Row
            key={option.level}
            title={
              !isSplitByLevel
                ? name
                : option.level === "promo"
                  ? undefined
                  : t(levelKey(option.level))
            }
            about={isSplitByLevel || isLevelObvious ? undefined : about}
            level={
              isSplitByLevel ||
              isLevelObvious ||
              option.level === "master" ||
              option.level === "promo"
                ? undefined
                : t(levelKey(option.level))
            }
            service={service}
            option={option}
            to={hrefFor(service, option)}
            action={action}
            isSelected={
              selected?.serviceId === service.id &&
              selected.level === option.level
            }
            onPick={onPick && (() => onPick(service, option))}
          />
        ))}
      </li>
    )
  }

  return (
    <section
      className={
        isNested
          ? "-mx-3 py-4 md:-mx-4"
          : `panel break-inside-avoid px-2 pb-2 md:px-3 md:pb-3 ${
              hasTitle ? "pt-5" : "pt-2 md:pt-3"
            }`
      }
    >
      {hasTitle && (
        <h3 className="px-3 text-[22px] md:px-4 md:text-2xl">
          {t(group.titleKey)}
        </h3>
      )}
      {group.noteKey && (
        <p className="mt-1 px-3 text-[15px] text-muted-foreground md:px-4">
          {t(group.noteKey)}
        </p>
      )}
      <ul
        className={`${hasTitle ? "mt-2" : ""} ${
          isWide ? "md:grid md:grid-cols-2 md:gap-x-5" : ""
        }`}
      >
        {group.entries.map(renderEntry)}
      </ul>
    </section>
  )
}

export default ServiceGroup

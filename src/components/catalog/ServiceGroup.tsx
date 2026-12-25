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
  ServiceItem
} from "@/lib/servicesMapper"

type HrefFor = (service: ServiceItem, level: string) => string

const ROW =
  "flex min-h-[72px] items-center gap-3 rounded-2xl px-3 py-3 md:px-4"
const ACTION =
  "shrink-0 rounded-full border border-primary/30 px-3.5 py-2 text-[15px] font-medium leading-none text-primary"

interface RowProps {
  /** Empty for a promo level: the badge says it all. */
  title?: string
  notes: Array<string | undefined>
  service: ServiceItem
  level: string
  /** Not known until the API answers: the row only holds the place. */
  price?: number
  to: string
  action: string
  isSelected: boolean
  onPick?: () => void
}

const Row = ({
  title,
  notes,
  service,
  level,
  price,
  to,
  action,
  isSelected,
  onPick
}: RowProps) => {
  const { lang } = useLanguage()
  const isPending = price === undefined
  const isPromo = level === "promo" || service.isPromo

  const text = (
    <span className="min-w-0 flex-1">
      <span className="block font-medium leading-snug">
        {title ?? (isPending && "\u00a0")}{" "}
        {isPromo && !isPending && <PromoBadge />}
      </span>
      {notes.map(
        (note) =>
          note && (
            <span
              key={note}
              className="block text-[15px] leading-snug text-muted-foreground"
            >
              {note}
            </span>
          )
      )}
      <span className="mt-0.5 block text-[15px] text-muted-foreground">
        {isPending ? (
          <span className="text-[17px]">
            <span className="skeleton inline-block h-4 w-36 align-middle" />
            {"\u00a0"}
          </span>
        ) : (
          <>
            <Price
              price={price}
              currency={service.currency}
              isFrom={service.isFrom}
              className="text-[17px] font-semibold text-foreground"
            />
            {/* the no-break space keeps the dot on the line that it ends */}
            {`\u00a0· ${formatDuration(service.duration, lang)}`}
          </>
        )}
      </span>
    </span>
  )

  if (isPending) {
    return (
      <div className={ROW}>
        {text}
        <span className={`${ACTION} invisible`}>{action}</span>
      </div>
    )
  }

  return (
    <Link
      to={to}
      onClick={onPick}
      aria-current={isSelected || undefined}
      className={`group ${ROW} transition-colors ${
        isSelected ? "lit" : "hover:bg-muted/60"
      }`}
    >
      {text}
      <span
        className={`${ACTION} transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground`}
      >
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
  onPick?: (service: ServiceItem, level: string) => void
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

  const renderEntry = ({ key, service, options, expected }: CatalogEntry) => {
    const rows: Array<{ level: string; price?: number }> =
      options.length > 0
        ? options
        : (expected ?? []).map((level) => ({ level }))

    const name = t(service.nameKey)
    const aboutKey = service.nameKey.replace(".", ".about.")
    const about = t(aboutKey) === aboutKey ? undefined : t(aboutKey)
    const isSplitByLevel = rows.length > 1
    const isTitleRepeated = service.nameKey === group.titleKey
    const isLevelObvious = group.id === "premium"

    const titleOf = (level: string) => {
      if (!isSplitByLevel) return name
      return level === "promo" ? undefined : t(levelKey(level))
    }
    const notesOf = (level: string) =>
      isSplitByLevel || isLevelObvious
        ? []
        : [
            about,
            level === "master" || level === "promo"
              ? undefined
              : t(levelKey(level))
          ]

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
        {rows.map(({ level, price }) => (
          <Row
            key={level}
            title={titleOf(level)}
            notes={notesOf(level)}
            service={service}
            level={level}
            price={price}
            to={hrefFor(service, level)}
            action={action}
            isSelected={
              selected?.serviceId === service.id && selected.level === level
            }
            onPick={onPick && (() => onPick(service, level))}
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

// src/lib/servicesMapper.ts
// Turns the flat /api/services list into the grouped catalogue the UI shows.

import {
  EXPECTED_LEVELS,
  PRICE_LEVELS,
  serviceCategories,
  type CategoryShell,
  type GroupItem,
  type GroupShell
} from "@/data/services"
import type { Currency } from "@/lib/format"

/** Same as backend EXCLUDED_PUBLIC_NAME_KEYS — hide duplicate even if API/cache is stale. */
const EXCLUDED_FROM_CATALOG_NAME_KEYS = new Set(["services.classic"])

export interface DbService {
  _id: string
  nameKey: string
  category?: string
  duration?: number
  prices?: Array<{ level: string; price: number }>
  price?: number
  isFrom?: boolean
  isPromo?: boolean
  isManualBooking?: boolean
  currency?: string
}

export interface ServiceOption {
  level: string
  price: number
}

export interface ServiceItem {
  id: string
  nameKey: string
  category: string
  duration: number
  /** Price per master level, cheapest first. */
  options: ServiceOption[]
  currency: Currency
  isFrom: boolean
  isPromo: boolean
}

export interface CatalogEntry {
  key: string
  service: ServiceItem
  /** Empty until the API answers. */
  options: ServiceOption[]
  /** Levels to hold the place for until then. */
  expected?: string[]
  isAddon: boolean
}

export interface CatalogGroup {
  id: string
  titleKey: string
  noteKey?: string
  entries: CatalogEntry[]
}

export interface CatalogCategory {
  id: string
  nameKey: string
  columns: number
  groups: CatalogGroup[]
}

const levelRank = (level: string) => {
  const i = (PRICE_LEVELS as readonly string[]).indexOf(level)
  return i === -1 ? PRICE_LEVELS.length : i
}

function toServiceItem(db: DbService): ServiceItem {
  const rows =
    Array.isArray(db.prices) && db.prices.length > 0
      ? db.prices
      : typeof db.price === "number"
        ? [{ level: "master", price: db.price }]
        : []

  const options = rows
    .map((p) => ({
      level: String(p.level).toLowerCase(),
      price: Number(p.price)
    }))
    .filter((p) => Number.isFinite(p.price))
    .sort(
      (a, b) => a.price - b.price || levelRank(a.level) - levelRank(b.level)
    )

  return {
    id: String(db._id),
    nameKey: db.nameKey,
    category: String(db.category),
    duration: db.duration ?? 60,
    options,
    currency:
      db.currency === "USD" || (!db.currency && db.category === "hair")
        ? "USD"
        : "UZS",
    isFrom: db.isFrom === true,
    isPromo: db.isPromo === true
  }
}

function buildCategory(
  shell: CategoryShell,
  services: ServiceItem[]
): CatalogCategory {
  const byKey = new Map(services.map((s) => [s.nameKey, s]))
  const placed = new Set<string>()

  const buildGroup = (group: GroupShell): CatalogGroup => ({
    id: group.id,
    titleKey: group.titleKey,
    noteKey: group.noteKey,
    entries: group.items.flatMap((item) => {
      const service = byKey.get(item.nameKey)
      if (!service) return []
      const options = service.options.filter(
        (o) => !item.levels || item.levels.includes(o.level)
      )
      if (options.length === 0) return []
      options.forEach((o) => placed.add(`${service.id}_${o.level}`))
      return [
        {
          key: `${group.id}_${service.nameKey}`,
          service,
          options,
          isAddon: item.addon === true
        }
      ]
    })
  })

  const groups = shell.groups.map(buildGroup)

  // A service or a level added in the DB must never disappear from the site.
  const rest = services.flatMap((service) => {
    const options = service.options.filter(
      (o) => !placed.has(`${service.id}_${o.level}`)
    )
    return options.length > 0
      ? [{ key: `rest_${service.id}`, service, options, isAddon: false }]
      : []
  })
  if (rest.length > 0) {
    groups.push({
      id: "rest",
      titleKey: groups.some((g) => g.entries.length > 0)
        ? "booking.lashes_more_services"
        : shell.nameKey,
      entries: rest
    })
  }

  const filled = groups.filter((g) => g.entries.length > 0)
  return {
    id: shell.id,
    nameKey: shell.nameKey,
    columns: Math.min(shell.columns ?? 1, filled.length),
    groups: filled
  }
}

export function mapServices(dbServices: DbService[]): CatalogCategory[] {
  const byCategory = new Map<string, ServiceItem[]>()
  for (const db of dbServices) {
    if (!db?.category || EXCLUDED_FROM_CATALOG_NAME_KEYS.has(db.nameKey)) continue
    const item = toServiceItem(db)
    if (item.options.length === 0) continue
    const list = byCategory.get(item.category)
    if (list) list.push(item)
    else byCategory.set(item.category, [item])
  }

  const known = new Set(serviceCategories.map((c) => c.id))
  const shells: CategoryShell[] = [
    ...serviceCategories,
    ...[...byCategory.keys()]
      .filter((id) => !known.has(id))
      .map((id) => ({ id, nameKey: `services.${id}`, groups: [] }))
  ]

  return shells
    .map((shell) => buildCategory(shell, byCategory.get(shell.id) ?? []))
    .filter((category) => category.groups.length > 0)
}

const expectedLevels = ({ nameKey, levels }: GroupItem): string[] => {
  const known = EXPECTED_LEVELS[nameKey] ?? levels ?? ["master"]
  return levels ? known.filter((level) => levels.includes(level)) : known
}

/** Names without prices: something to read before the API answers. */
export const SHELL_CATALOG: CatalogCategory[] = serviceCategories.map(
  (shell) => ({
    id: shell.id,
    nameKey: shell.nameKey,
    columns: shell.columns ?? 1,
    groups: shell.groups.map((group) => ({
      id: group.id,
      titleKey: group.titleKey,
      noteKey: group.noteKey,
      entries: group.items
        .filter((item) => !item.optional)
        .map((item) => ({
          key: `${group.id}_${item.nameKey}`,
          options: [],
          expected: expectedLevels(item),
          isAddon: item.addon === true,
          service: {
            id: item.nameKey,
            nameKey: item.nameKey,
            category: shell.id,
            duration: 0,
            options: [],
            currency: "UZS",
            isFrom: false,
            isPromo: false
          }
        }))
    }))
  })
)

export const findService = (
  catalog: CatalogCategory[],
  match: (service: ServiceItem) => boolean
): ServiceItem | undefined =>
  catalog
    .flatMap((category) => category.groups)
    .flatMap((group) => group.entries)
    .map((entry) => entry.service)
    .find(match)

/** Cheapest real service of a category: a nail repair is not a headline price. */
export function categoryFromPrice(
  category: CatalogCategory
): { price: number; currency: Currency } | null {
  const entries = category.groups.flatMap((g) => g.entries)
  const main = entries.filter((e) => !e.isAddon)
  const prices = (main.length > 0 ? main : entries).flatMap(
    ({ service, options }) =>
      options.map((o) => ({ price: o.price, currency: service.currency }))
  )
  if (prices.length === 0) return null
  return prices.reduce((best, p) => (p.price < best.price ? p : best))
}

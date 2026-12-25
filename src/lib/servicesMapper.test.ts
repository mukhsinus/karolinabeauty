import { describe, expect, it } from "vitest"
import { serviceCategories } from "@/data/services"
import {
  categoryFromPrice,
  findService,
  mapServices,
  type DbService
} from "./servicesMapper"

const db = (
  name: string,
  category: string,
  prices: Record<string, number>,
  rest: Partial<DbService> = {}
): DbService => ({
  _id: `id_${name}`,
  nameKey: `services.${name}`,
  category,
  duration: 90,
  prices: Object.entries(prices).map(([level, price]) => ({ level, price })),
  ...rest
})

const keysOf = (services: DbService[], category: string) =>
  mapServices(services)
    .find((c) => c.id === category)
    ?.groups.flatMap((g) => g.entries.map((e) => e.service.nameKey))

describe("mapServices", () => {
  it("puts best sellers first instead of the alphabet", () => {
    const nails = [
      db("designs", "nails", { master: 30000 }),
      db("japanese_manicure", "nails", { master: 300000 }),
      db("manicure", "nails", { master: 150000 }),
      db("manicure_plus", "nails", { master: 250000 })
    ]
    expect(keysOf(nails, "nails")).toEqual([
      "services.manicure_plus",
      "services.manicure",
      "services.japanese_manicure",
      "services.designs"
    ])
  })

  it("never loses a service, a level or a category added in the database", () => {
    const catalog = mapServices([
      db("classic_extension", "lashes", { master: 1, premium: 3, vip: 9 }),
      db("lash_botox", "lashes", { master: 200000 }),
      db("facial", "face", { master: 400000 })
    ])
    const lashes = catalog.find((c) => c.id === "lashes")!
    const shown = lashes.groups.flatMap((g) =>
      g.entries.flatMap((e) =>
        e.options.map((o) => `${e.service.nameKey}:${o.level}`)
      )
    )
    expect(shown.sort()).toEqual([
      "services.classic_extension:master",
      "services.classic_extension:premium",
      "services.classic_extension:vip",
      "services.lash_botox:master"
    ])
    expect(catalog.map((c) => c.id)).toEqual(["lashes", "face"])
  })

  it("skips services without a price and the retired duplicate", () => {
    expect(
      mapServices([
        db("manicure", "nails", {}),
        db("classic", "lashes", { master: 1 })
      ])
    ).toEqual([])
  })

  it("sorts levels from the cheapest and counts hair in dollars", () => {
    const catalog = mapServices([
      db("lash_lamination", "lashes", { top: 300000, promo: 150000 }),
      db("hair_40_45", "hair", { master: 250 })
    ])
    const byName = (name: string) =>
      findService(catalog, (s) => s.nameKey === `services.${name}`)!
    expect(byName("lash_lamination").options.map((o) => o.level)).toEqual([
      "promo",
      "top"
    ])
    expect(byName("lash_lamination").currency).toBe("UZS")
    expect(byName("hair_40_45").currency).toBe("USD")
  })
})

describe("categoryFromPrice", () => {
  it("does not advertise the price of a nail repair", () => {
    const [nails] = mapServices([
      db("nail_repair", "nails", { master: 10000 }),
      db("manicure", "nails", { master: 150000, top: 180000 })
    ])
    expect(categoryFromPrice(nails)).toEqual({ price: 150000, currency: "UZS" })
  })
})

describe("catalogue layout", () => {
  it("lists every service level only once", () => {
    const seen = new Set<string>()
    for (const { groups } of serviceCategories) {
      for (const item of groups.flatMap((g) => g.items)) {
        for (const level of item.levels ?? ["*"]) {
          const key = `${item.nameKey}:${level}`
          expect(seen.has(key), key).toBe(false)
          seen.add(key)
        }
      }
    }
  })
})

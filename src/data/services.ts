// src/data/services.ts
// Order and grouping of the catalogue. Services, prices and durations come from
// /api/services; anything not listed here still shows up in the "other" group.

export const PRICE_LEVELS = ["promo", "master", "top", "premium"] as const

export interface GroupItem {
  nameKey: string
  /** Only these price levels go to the group; omitted = all of them. */
  levels?: string[]
  /** Shown only when the API returns it: not every database has this service. */
  optional?: boolean
  /** Extras never become the category's "from … sum" headline price. */
  addon?: boolean
}

export interface GroupShell {
  id: string
  titleKey: string
  noteKey?: string
  items: GroupItem[]
}

export interface CategoryShell {
  id: string
  nameKey: string
  /** How many columns its cards fill evenly on a wide screen. */
  columns?: number
  groups: GroupShell[]
}

const BASE_LEVELS = ["promo", "master", "top"]

const all = (...keys: string[]): GroupItem[] =>
  keys.map((key) => ({ nameKey: `services.${key}` }))

const optional = (...keys: string[]): GroupItem[] =>
  all(...keys).map((item) => ({ ...item, optional: true }))

const addons = (...keys: string[]): GroupItem[] =>
  all(...keys).map((item) => ({ ...item, addon: true }))

const premium = (...keys: string[]): GroupItem[] =>
  all(...keys).map((item) => ({ ...item, levels: ["premium"] }))

export const serviceCategories: CategoryShell[] = [
  {
    id: "lashes",
    nameKey: "services.lashes",
    columns: 3,
    groups: [
      {
        id: "classic",
        titleKey: "services.classic_extension",
        items: [{ nameKey: "services.classic_extension", levels: BASE_LEVELS }]
      },
      {
        id: "led",
        titleKey: "services.led_extension",
        items: [{ nameKey: "services.led_extension", levels: BASE_LEVELS }]
      },
      {
        id: "premium",
        titleKey: "services.premium_master",
        noteKey: "services.premium_note",
        items: premium(
          "classic_extension",
          "lashes_2_3d",
          "author_effect",
          "lashes_4_6d",
          "hollywood"
        )
      },
      {
        id: "lash_care",
        titleKey: "services.lash_care",
        items: [
          ...all("lash_lamination", "lash_lamination_plus"),
          ...optional("colored_lashes"),
          ...addons("lash_removal")
        ]
      }
    ]
  },
  {
    id: "nails",
    nameKey: "services.nails",
    columns: 3,
    groups: [
      {
        id: "mani_pedi",
        titleKey: "services.manicure_pedicure",
        items: [
          ...all(
            "manicure_plus",
            "manicure",
            "pedicure_plus",
            "pedicure",
            "combo_four_hands"
          ),
          ...optional("combo_promo")
        ]
      },
      {
        id: "japanese",
        titleKey: "services.japanese",
        items: all("japanese_manicure", "japanese_pedicure", "japanese_combo")
      },
      {
        id: "nail_extras",
        titleKey: "services.extra_services",
        items: addons(
          "designs",
          "french",
          "vtirka",
          "nail_repair",
          "nail_removal",
          "paraffin_spa",
          "smart_oil_spa",
          "onycholysis_cleaning"
        )
      }
    ]
  },
  {
    id: "brows",
    nameKey: "services.brows",
    groups: [
      {
        id: "brows_all",
        titleKey: "services.brows",
        items: [
          ...all("brow_architecture", "brow_coloring", "brow_lamination"),
          ...optional("brow_styling"),
          ...all("brow_muslim", "brow_set"),
          ...optional("brow_all_inclusive")
        ]
      }
    ]
  },
  {
    id: "hair",
    nameKey: "services.hair",
    columns: 2,
    groups: [
      {
        id: "hair_natural",
        titleKey: "services.hair_natural",
        items: all(
          "hair_40_45",
          "hair_50_55",
          "hair_60_65",
          "hair_70_75",
          "hair_80_85"
        )
      },
      {
        id: "hair_bio",
        titleKey: "services.hair_bioprotein",
        items: all("bio_60_70", "bio_80_90")
      },
      {
        id: "hair_work",
        titleKey: "services.hair_extension_work",
        items: all("hair_100g_work")
      }
    ]
  },
  {
    id: "permanent",
    nameKey: "services.permanent",
    groups: [
      {
        id: "permanent_all",
        titleKey: "services.permanent_makeup",
        items: all("permanent_brows", "permanent_lips", "interlash")
      }
    ]
  },
  {
    id: "removal",
    nameKey: "services.removal",
    groups: [
      {
        id: "removal_all",
        titleKey: "services.permanent_removal",
        items: all("laser_removal", "remover_removal")
      }
    ]
  }
]

/**
 * Master levels each service is sold at today (one "master" row by default).
 * They only hold the place while prices load, or the list would jump: what is
 * shown in the end is always the answer of the API.
 */
export const EXPECTED_LEVELS: Record<string, string[]> = {
  "services.classic_extension": ["master", "top", "premium"],
  "services.led_extension": ["master", "top"],
  "services.lash_lamination": ["promo", "premium"],
  "services.lash_lamination_plus": ["promo"],
  "services.lash_removal": ["master", "top", "premium"],
  "services.brow_set": ["premium"]
}

/** Services offered with live free time on the home page, best sellers first. */
export const POPULAR_SERVICES: { nameKey: string; level: string }[] = [
  { nameKey: "services.manicure_plus", level: "master" },
  { nameKey: "services.classic_extension", level: "master" },
  { nameKey: "services.lash_lamination", level: "promo" },
  { nameKey: "services.pedicure_plus", level: "master" }
]

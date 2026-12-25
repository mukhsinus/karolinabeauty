// src/data/salons.ts
// Static facts about the two salons. GET /branches returns only id, name,
// address and weekday hours, so phones, messengers and coordinates live here.

import type { Translate } from "@/i18n/translations"

export interface Branch {
  _id: string
  name: string
  address?: string
  slug?: string
  workingHoursWeekdays?: string
}

export interface Salon {
  /** Same slug as in backend/scripts/seedBranches.js; used in booking links. */
  slug: "chilanzar" | "yunusabad"
  nameKey: string
  addressKey: string
  landmarkKey: string
  /** DB address the translations were written for (see branchAddress). */
  translatedAddress: string
  phone: string
  phoneLabel: string
  telegram: string
  coords: { lat: number; lng: number }
  /** Lower-case fragments that identify the branch by its display name. */
  nameHints: string[]
}

export const SALONS: Salon[] = [
  {
    slug: "chilanzar",
    nameKey: "branches.friendship",
    addressKey: "branches.friendship.address",
    landmarkKey: "branches.friendship.landmark",
    translatedAddress: "ул. Фурката 15/1",
    phone: "+998909120026",
    phoneLabel: "+998 90 912 00 26",
    telegram: "kbeautyroom",
    coords: { lat: 41.30850461072583, lng: 69.24368275209899 },
    nameHints: ["чилан", "друж", "chilan", "chilon"]
  },
  {
    slug: "yunusabad",
    nameKey: "branches.yunusabad",
    addressKey: "branches.yunusabad.address",
    landmarkKey: "branches.yunusabad.landmark",
    translatedAddress: "Юнусабад 14 квартал, дом 1",
    phone: "+998949130026",
    phoneLabel: "+998 94 913 00 26",
    telegram: "kbeautyroom_yunusobod",
    coords: { lat: 41.3731212, lng: 69.2955703 },
    nameHints: ["юнус", "yunus"]
  }
]

export const INSTAGRAM = {
  handle: "@karolinabeautyroom",
  url: "https://instagram.com/karolinabeautyroom"
}

export const EMAIL = "info@karolinabeauty.uz"

/** Premium masters work only here — same rule as backend branchPremium.util.js. */
export const PREMIUM_SALON_SLUG = "yunusabad"

export function salonOfBranch(branch?: Branch | null): Salon | undefined {
  if (!branch) return undefined
  const slug = String(branch.slug ?? "").toLowerCase()
  const name = String(branch.name ?? "").toLowerCase()
  return (
    SALONS.find((s) => s.slug === slug) ??
    SALONS.find((s) => s.nameHints.some((hint) => name.includes(hint)))
  )
}

/** Value of the `branch` query parameter: readable for known salons. */
export function branchParam(branch: Branch): string {
  return salonOfBranch(branch)?.slug ?? branch._id
}

export function findBranchByParam(
  branches: Branch[],
  param: string | null | undefined
): Branch | undefined {
  if (!param) return undefined
  return branches.find((b) => b._id === param || branchParam(b) === param)
}

export function branchName(branch: Branch, t: Translate): string {
  const salon = salonOfBranch(branch)
  return salon ? t(salon.nameKey) : branch.name
}

const sameText = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase()

/**
 * Translated address — unless an admin has changed it through the bot.
 * Then the DB value wins: a fresh address matters more than a translated one.
 */
export function branchAddress(branch: Branch, t: Translate): string {
  const salon = salonOfBranch(branch)
  const fromApi = branch.address?.trim() ?? ""
  if (salon && (!fromApi || sameText(fromApi, salon.translatedAddress))) {
    return t(salon.addressKey)
  }
  return fromApi
}

export const telegramUrl = (salon: Salon, text?: string) =>
  `https://t.me/${salon.telegram}${text ? `?text=${encodeURIComponent(text)}` : ""}`

export const yandexRouteUrl = ({ coords }: Salon) =>
  `https://yandex.uz/maps/?rtext=~${coords.lat},${coords.lng}&rtt=auto`

export const googleRouteUrl = ({ coords }: Salon) =>
  `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`

export const staticMapUrl = ({ coords }: Salon, size: string) =>
  `https://static-maps.yandex.ru/1.x/?ll=${coords.lng},${coords.lat}&z=16&size=${size}&l=map&pt=${coords.lng},${coords.lat},pm2rdl`

// src/lib/phone.ts
// Uzbek numbers are typed as nine digits after +998. Foreign numbers are allowed
// too: anything that starts with "+" and another country code is left alone.

const COUNTRY = "998"
const LOCAL_LENGTH = 9

const isForeign = (raw: string, digits: string) =>
  raw.trim().startsWith("+") &&
  !digits.startsWith(COUNTRY) &&
  !COUNTRY.startsWith(digits)

function localDigits(raw: string, digits: string): string {
  let local = digits
  if (raw.trim().startsWith("+")) local = digits.slice(COUNTRY.length)
  // pasted with the code but without "+", or on top of the prefilled "+998"
  if (local.length > LOCAL_LENGTH && local.startsWith(COUNTRY)) {
    local = local.slice(COUNTRY.length)
  }
  // old long-distance prefix: 8 90 123-45-67
  if (local.length === LOCAL_LENGTH + 1 && local.startsWith("8")) {
    local = local.slice(1)
  }
  return local.slice(0, LOCAL_LENGTH)
}

/** Formats whatever has been typed or pasted so far. */
export function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "")
  const hasPlus = raw.trim().startsWith("+")

  if (!digits) return hasPlus ? "+" : ""
  if (isForeign(raw, digits)) return `+${digits.slice(0, 15)}`
  // the prefix itself is being typed or erased
  if (hasPlus && digits.length <= COUNTRY.length) return `+${digits}`

  const local = localDigits(raw, digits)
  const parts = [
    local.slice(0, 2),
    local.slice(2, 5),
    local.slice(5, 7),
    local.slice(7, 9)
  ].filter(Boolean)
  return [`+${COUNTRY}`, ...parts].join(" ")
}

export function isPhoneComplete(value: string): boolean {
  const digits = value.replace(/\D/g, "")
  if (digits.startsWith(COUNTRY)) {
    return digits.length === COUNTRY.length + LOCAL_LENGTH
  }
  return value.trim().startsWith("+") && digits.length >= 9 && digits.length <= 15
}

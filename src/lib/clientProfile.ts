// src/lib/clientProfile.ts
// Name and phone survive a lost time slot, a change of language and a reload.
// After a successful booking they are remembered on this device for next time.

export interface ClientProfile {
  name: string
  phone: string
}

const KEY = "karolina:client"
const EMPTY: ClientProfile = { name: "", phone: "" }

const read = (storage: () => Storage): ClientProfile | null => {
  try {
    const saved = JSON.parse(storage().getItem(KEY) ?? "null")
    return typeof saved?.name === "string" && typeof saved?.phone === "string"
      ? { name: saved.name, phone: saved.phone }
      : null
  } catch {
    return null
  }
}

const write = (storage: () => Storage, profile: ClientProfile) => {
  try {
    storage().setItem(KEY, JSON.stringify(profile))
  } catch {
    // private mode
  }
}

const session = () => window.sessionStorage
const device = () => window.localStorage

export const loadProfile = () => read(session) ?? read(device) ?? EMPTY
export const saveDraft = (profile: ClientProfile) => write(session, profile)
export const rememberProfile = (profile: ClientProfile) =>
  write(device, profile)

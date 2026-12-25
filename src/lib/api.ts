// src/lib/api.ts

import type { Branch } from "@/data/salons"
import type { DbService } from "@/lib/servicesMapper"

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:4000/api"

const READ_TIMEOUT_MS = 20_000
// The backend answers only after it has notified the admins in Telegram.
const WRITE_TIMEOUT_MS = 40_000

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string
  ) {
    super(message)
    this.name = "ApiError"
  }
}

/**
 * fetch + JSON with a time limit. Rejects with ApiError when the server has
 * answered with an error, and with a native error when there was no answer.
 */
async function request<T>(
  path: string,
  { timeout = READ_TIMEOUT_MS, ...init }: RequestInit & { timeout?: number } = {}
): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)

  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: controller.signal
    })
    const body = await res.json().catch(() => null)
    if (!res.ok || body === null) {
      throw new ApiError(
        body?.message || `HTTP ${res.status}`,
        res.status,
        body?.code
      )
    }
    return body as T
  } finally {
    clearTimeout(timer)
  }
}

async function requestList<T>(path: string): Promise<T[]> {
  const body = await request<unknown>(path)
  if (!Array.isArray(body)) throw new ApiError("Unexpected response", 200)
  return body as T[]
}

/*
GET services
*/

export const fetchServices = () => requestList<DbService>("/services")

/*
GET branches
*/

export const fetchBranches = () => requestList<Branch>("/branches")

export type AvailabilitySlot = {
  time: string
  available: boolean
  isVip: boolean
}

export type AvailabilityPayload =
  | { type: "manual" }
  | { type: "slots"; slots: AvailabilitySlot[] }

/*
GET availability — server-driven slots only (no client-side grid).
*/

export const fetchAvailability = async (
  branchId: string,
  serviceId: string,
  serviceLevel: string,
  date: string
): Promise<AvailabilityPayload> => {
  const params = new URLSearchParams({
    branchId,
    serviceId,
    serviceLevel,
    date
  })
  const json = await request<{ data?: AvailabilityPayload }>(
    `/availability?${params.toString()}`
  )
  const data = json.data

  if (data?.type === "manual") {
    return { type: "manual" }
  }

  if (data?.type === "slots" && Array.isArray(data.slots)) {
    return { type: "slots", slots: data.slots }
  }

  return { type: "slots", slots: [] }
}

/*
POST booking
*/

export interface BookingPayload {
  branchId: string
  serviceId: string
  serviceName: string
  serviceLevel: string
  serviceDuration: number
  price: number
  date: string
  time: string
  name: string
  phone: string
}

export const createBooking = (data: BookingPayload) =>
  request<{ success: boolean }>("/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    timeout: WRITE_TIMEOUT_MS
  })

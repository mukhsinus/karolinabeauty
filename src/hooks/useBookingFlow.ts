// src/hooks/useBookingFlow.ts
// The booking lives in the URL. This hook turns the address into a selection
// and tells which step comes next; every choice is a link to the next address.

import { useCallback, useMemo } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { findBranchByParam } from "@/data/salons"
import { DAYS_AHEAD, type SlotTarget } from "@/hooks/useAvailability"
import { useBranches } from "@/hooks/useBranches"
import { useHydrated } from "@/hooks/useHydrated"
import { useServices } from "@/hooks/useServices"
import {
  bookingHref,
  readBookingParams,
  serviceParam,
  type BookingParams
} from "@/lib/bookingLink"
import { findService } from "@/lib/servicesMapper"
import { getNextDays } from "@/utils/booking"
import { isPremiumLevelSelectableForBranch } from "@/utils/branchPremium"

export const STEPS = ["service", "salon", "time", "contacts"] as const
export type Step = (typeof STEPS)[number]

export function useBookingFlow() {
  const navigate = useNavigate()
  const isHydrated = useHydrated()
  const [search] = useSearchParams()
  const params = useMemo<BookingParams>(
    () => (isHydrated ? readBookingParams(search) : {}),
    [isHydrated, search]
  )

  const services = useServices()
  const { branches, ...branchesState } = useBranches()

  const service =
    params.service && services.isReady
      ? findService(
          services.catalog,
          (s) =>
            serviceParam(s.nameKey) === params.service ||
            s.id === params.service
        )
      : undefined
  const option =
    service?.options.find((o) => o.level === params.level) ??
    (service?.options.length === 1 ? service.options[0] : undefined)

  // Premium masters work in one salon only: then there is nothing to choose.
  const salons = option
    ? branches.filter((b) => isPremiumLevelSelectableForBranch(b, option.level))
    : branches
  const isSalonFixed = salons.length === 1 && branches.length > 1
  const branch =
    findBranchByParam(salons, params.branch) ??
    (isSalonFixed ? salons[0] : undefined)

  const days = useMemo(() => getNextDays(DAYS_AHEAD), [])
  const date = params.date && days.includes(params.date) ? params.date : undefined
  const time = date && params.time

  const done: Record<Step, boolean> = {
    service: Boolean(option),
    salon: Boolean(branch), // may be first: "book here" on a salon card
    time: Boolean(option && branch && time),
    contacts: false
  }
  const reopened = STEPS.find((s) => s === params.edit && done[s])
  const step = reopened ?? STEPS.find((s) => !done[s])!

  const branchId = branch?._id
  const serviceId = service?.id
  const level = option?.level
  const target = useMemo<SlotTarget | null>(
    () =>
      branchId && serviceId && level ? { branchId, serviceId, level } : null,
    [branchId, serviceId, level]
  )

  /** Address of the same booking with something changed. */
  const hrefWith = useCallback(
    (patch: BookingParams) =>
      bookingHref({ ...params, cat: undefined, edit: undefined, ...patch }),
    [params]
  )

  /** The chosen time is gone: back to the time step, everything else stays. */
  const dropTime = useCallback(
    () => navigate(hrefWith({ time: undefined }), { replace: true }),
    [navigate, hrefWith]
  )

  return {
    params,
    services,
    branchesState,
    /** The address mentions something the catalogue has not explained yet. */
    isResolving:
      !isHydrated ||
      Boolean(params.service && !services.isReady && !services.isFailed) ||
      Boolean(
        (params.branch || option) &&
          !branchesState.isReady &&
          !branchesState.isFailed
      ),
    isFailed: services.isFailed || branchesState.isFailed,

    step,
    done,
    service,
    option,
    salons,
    isSalonFixed,
    branch,
    days,
    date,
    time,
    target,
    hrefWith,
    dropTime
  }
}

export type BookingFlow = ReturnType<typeof useBookingFlow>

// src/hooks/useBranches.ts

import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { SALONS, salonOfBranch, type Branch, type Salon } from "@/data/salons"
import { fetchBranches } from "@/lib/api"

/** A place on the site: static facts, the DB record, or both. */
export interface SalonPlace {
  key: string
  salon?: Salon
  branch?: Branch
}

const STATIC_PLACES: SalonPlace[] = SALONS.map((salon) => ({
  key: salon.slug,
  salon
}))

const toPlace = (branch: Branch): SalonPlace => {
  const salon = salonOfBranch(branch)
  return { key: salon?.slug ?? branch._id, salon, branch }
}

const inSiteOrder = (a: SalonPlace, b: SalonPlace) => {
  const rank = (p: SalonPlace) => {
    const i = SALONS.findIndex((s) => s === p.salon)
    return i === -1 ? SALONS.length : i
  }
  return rank(a) - rank(b)
}

/** Addresses and phones are shown even when the API is down. */
export const useBranches = () => {
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["branches"],
    queryFn: fetchBranches
  })

  const places = useMemo(
    () => (data ? data.map(toPlace).sort(inSiteOrder) : STATIC_PLACES),
    [data]
  )

  return {
    branches: data ?? [],
    places,
    isReady: Boolean(data),
    isFailed: isError && !data,
    isRetrying: isFetching,
    refetch
  }
}

// src/hooks/useServices.ts

import { useQuery } from "@tanstack/react-query"
import { fetchServices } from "@/lib/api"
import { mapServices, SHELL_CATALOG } from "@/lib/servicesMapper"

/** Until prices arrive the catalogue is the static list of names. */
export const useServices = () => {
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["services"],
    queryFn: fetchServices,
    select: mapServices
  })

  return {
    catalog: data ?? SHELL_CATALOG,
    isReady: Boolean(data),
    isFailed: isError && !data,
    isRetrying: isFetching,
    refetch
  }
}

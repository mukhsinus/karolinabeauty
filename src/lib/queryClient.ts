// src/lib/queryClient.ts
import { QueryClient } from "@tanstack/react-query"

// Prices and addresses change a few times a month, so the catalogue is not
// polled. Free time is refreshed by useAvailability, and only while it is shown.
export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60_000,
        gcTime: 30 * 60_000,
        refetchOnWindowFocus: true,
        retry: 2
      }
    }
  })

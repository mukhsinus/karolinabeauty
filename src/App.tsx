// src/App.tsx
import { useEffect, type ReactNode } from "react"
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query"
import ErrorBoundary from "@/components/ErrorBoundary"
import { LanguageProvider } from "@/i18n/LanguageContext"
import type { Lang } from "@/i18n/translations"
import { persistCatalog, restoreCatalog } from "@/lib/catalogCache"

interface AppProps {
  queryClient: QueryClient
  lang: Lang
  /** The routes inside a router: a browser one in main, a static one in the build. */
  children: ReactNode
}

const App = ({ queryClient, lang, children }: AppProps) => {
  useEffect(() => {
    restoreCatalog(queryClient)
    return persistCatalog(queryClient)
  }, [queryClient])

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider lang={lang}>{children}</LanguageProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

export default App

// src/i18n/LanguageContext.tsx
import { createContext, useContext, useMemo, type ReactNode } from "react"
import { translate, type Lang, type Translate } from "./translations"

interface LanguageContextType {
  lang: Lang
  t: Translate
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

interface LanguageProviderProps {
  lang: Lang
  children: ReactNode
}

/** The language comes from the address and never changes on an open page. */
export const LanguageProvider = ({ lang, children }: LanguageProviderProps) => {
  const value = useMemo<LanguageContextType>(
    () => ({ lang, t: (key, vars) => translate(lang, key, vars) }),
    [lang]
  )
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (!context) throw new Error("useLanguage must be used within LanguageProvider")
  return context
}

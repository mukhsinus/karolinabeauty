// src/components/layout/LanguageSelect.tsx
import { ChevronDown } from "lucide-react"
import { useLanguage } from "@/i18n/LanguageContext"
import { LANGS, localizePath, splitLang, type Lang } from "@/i18n/translations"

const NAMES: Record<Lang, string> = {
  ru: "Русский",
  uz: "O‘zbekcha",
  en: "English"
}

/**
 * A normal page load: every language has its own ready HTML, and "Back" never
 * meets a page in another language. The booking survives: it is in the address.
 */
function switchTo(lang: Lang) {
  try {
    localStorage.setItem("lang", lang) // index.html reads it on the next visit
  } catch {
    // private mode
  }
  const { pathname, search, hash } = window.location
  const path = localizePath(splitLang(pathname).path, lang)
  window.location.replace(path + search + hash)
}

/** A native list: the phone shows its own picker, no extra script needed. */
const LanguageSelect = () => {
  const { lang, t } = useLanguage()
  return (
    <span className="relative inline-flex min-h-11 items-center gap-0.5 rounded-full px-2 text-[15px] font-medium focus-within:outline focus-within:outline-2 focus-within:outline-ring hover:bg-white/60">
      <span aria-hidden="true">{lang.toUpperCase()}</span>
      <ChevronDown size={16} aria-hidden="true" />
      <select
        value={lang}
        onChange={(e) => switchTo(e.target.value as Lang)}
        aria-label={t("nav.language")}
        className="absolute inset-0 cursor-pointer appearance-none text-base opacity-0"
      >
        {LANGS.map((l) => (
          <option key={l} value={l} lang={l}>
            {NAMES[l]}
          </option>
        ))}
      </select>
    </span>
  )
}

export default LanguageSelect

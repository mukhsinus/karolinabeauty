// src/components/LoadError.tsx
import { RefreshCw } from "lucide-react"
import { ContactLink } from "@/components/layout/ContactDialog"
import { useLanguage } from "@/i18n/LanguageContext"

interface LoadErrorProps {
  text: string
  onRetry: () => void
  isRetrying: boolean
  /** Inside another card it does not need a card of its own. */
  isNested?: boolean
}

/** Never a dead end: retry, or a person who will book by hand. */
const LoadError = ({
  text,
  onRetry,
  isRetrying,
  isNested = false
}: LoadErrorProps) => {
  const { t } = useLanguage()
  return (
    <div
      role="alert"
      className={`space-y-4 ${isNested ? "" : "panel p-5 md:p-7"}`}
    >
      <p className="text-lead">{text}</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="btn btn-sm btn-primary disabled:opacity-70"
        >
          <RefreshCw
            size="1.125rem"
            className={isRetrying ? "animate-spin" : ""}
            aria-hidden="true"
          />
          {t("common.retry")}
        </button>
        <ContactLink channel="telegram" className="btn btn-sm btn-quiet">
          {t("cta.telegram")}
        </ContactLink>
      </div>
    </div>
  )
}

export default LoadError

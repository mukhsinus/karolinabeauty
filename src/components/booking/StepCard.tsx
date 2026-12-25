// src/components/booking/StepCard.tsx
import { forwardRef, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { Check } from "lucide-react"
import { useLanguage } from "@/i18n/LanguageContext"

interface StepCardProps {
  number: number
  title: string
  /** What to do here; replaces the title while the step is open. */
  prompt: string
  state: "active" | "done" | "ahead"
  /** The choice made on a finished step. */
  summary?: ReactNode
  editTo?: string
  children?: ReactNode
}

const StepCard = forwardRef<HTMLLIElement, StepCardProps>(
  ({ number, title, prompt, state, summary, editTo, children }, ref) => {
    const { t } = useLanguage()
    const isActive = state === "active"
    const isDone = state === "done"

    return (
      <li
        ref={ref}
        aria-current={isActive ? "step" : undefined}
        className={`relative ${
          isActive ? "panel step-in" : isDone ? "rounded-3xl bg-card/70" : ""
        }`}
      >
        <div
          className={`flex items-center gap-3 px-4 md:px-6 ${
            isActive ? "pt-5" : "py-3"
          }`}
        >
          <span
            aria-hidden="true"
            className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full text-note font-semibold ${
              isActive
                ? "bg-primary text-primary-foreground"
                : isDone
                  ? "lit text-primary"
                  : "border border-foreground/25 text-muted-foreground"
            }`}
          >
            {isDone ? <Check size="1.125rem" strokeWidth={2.5} /> : number}
          </span>

          <div className="min-w-0 flex-1">
            <h2
              tabIndex={-1}
              className={
                isActive
                  ? "text-[1.5625rem] outline-none md:text-[1.875rem]"
                  : isDone
                    ? "font-body text-sm font-normal text-muted-foreground outline-none"
                    : "font-body text-base font-medium text-muted-foreground outline-none"
              }
            >
              {isActive ? prompt : title}
            </h2>
            {isDone && <div className="leading-snug">{summary}</div>}
          </div>

          {isDone && editTo && (
            <Link
              to={editTo}
              aria-label={`${t("common.change")}: ${title}`}
              className="link inline-flex min-h-11 shrink-0 items-center text-note"
            >
              {t("common.change")}
            </Link>
          )}
        </div>

        {isActive && <div className="px-4 pb-5 pt-4 md:px-6 md:pb-7">{children}</div>}
      </li>
    )
  }
)
StepCard.displayName = "StepCard"

export default StepCard

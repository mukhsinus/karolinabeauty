// src/components/layout/ContactDialog.tsx
// "Write" and "call" buttons do not know which of the two salons is meant,
// so they ask in a small sheet and then open Telegram or the dialler.

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode
} from "react"
import { Link } from "react-router-dom"
import { ChevronRight, X } from "lucide-react"
import { telegramUrl } from "@/data/salons"
import { useBranches } from "@/hooks/useBranches"
import { useLanguage } from "@/i18n/LanguageContext"
import { track } from "@/lib/analytics"

type Channel = "telegram" | "phone"

/** Returns false when the browser is too old for <dialog>. */
type OpenContacts = (channel: Channel) => boolean

const ContactContext = createContext<OpenContacts>(() => false)

export const ContactProvider = ({ children }: { children: ReactNode }) => {
  const { t } = useLanguage()
  const { places } = useBranches()
  const dialog = useRef<HTMLDialogElement>(null)
  const [channel, setChannel] = useState<Channel>("telegram")

  const open = useCallback<OpenContacts>((next) => {
    if (typeof dialog.current?.showModal !== "function") return false
    setChannel(next)
    dialog.current.showModal()
    return true
  }, [])

  const close = () => dialog.current?.close()

  return (
    <ContactContext.Provider value={open}>
      {children}

      <dialog
        ref={dialog}
        aria-labelledby="contact-title"
        onClick={(e) => e.target === e.currentTarget && close()}
        className="mx-0 mb-0 mt-auto w-full max-w-none rounded-t-3xl bg-card p-0 text-foreground backdrop:bg-foreground/60 sm:m-auto sm:max-w-md sm:rounded-3xl"
      >
        <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 id="contact-title" className="text-2xl">
              {t(`contact.choose_${channel}`)}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label={t("common.close")}
              className="-mr-2 inline-flex size-11 items-center justify-center rounded-full hover:bg-muted"
            >
              <X size="1.375rem" aria-hidden="true" />
            </button>
          </div>

          <ul className="space-y-2">
            {places.map(({ key, salon }) =>
              salon ? (
                <li key={key}>
                  <a
                    href={
                      channel === "telegram"
                        ? telegramUrl(salon)
                        : `tel:${salon.phone}`
                    }
                    target={channel === "telegram" ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    onClick={() => {
                      track(`${channel}_click`, { salon: salon.slug })
                      close()
                    }}
                    className="flex min-h-16 items-center gap-3 rounded-2xl bg-background px-4 py-3 transition-colors hover:bg-secondary"
                  >
                    <span className="flex-1">
                      <span className="block font-semibold">
                        {t(salon.nameKey)}
                      </span>
                      <span className="block text-note text-muted-foreground">
                        {channel === "telegram"
                          ? `@${salon.telegram}`
                          : salon.phoneLabel}
                      </span>
                    </span>
                    <ChevronRight
                      size="1.25rem"
                      className="text-primary"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ) : null
            )}
          </ul>
        </div>
      </dialog>
    </ContactContext.Provider>
  )
}

interface ContactLinkProps {
  channel: Channel
  className?: string
  "aria-label"?: string
  children: ReactNode
}

/** Without scripts, or in an old browser, it is a link to the contacts page. */
export const ContactLink = ({ channel, ...props }: ContactLinkProps) => {
  const open = useContext(ContactContext)
  return (
    <Link
      to="/contacts"
      onClick={(e) => {
        if (open(channel)) e.preventDefault()
      }}
      {...props}
    />
  )
}

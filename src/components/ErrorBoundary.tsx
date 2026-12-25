// src/components/ErrorBoundary.tsx
import { Component, type ReactNode } from "react"
import { SALONS } from "@/data/salons"

/** The last resort: if the app breaks, the client can still call or write. */
class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasFailed: boolean }
> {
  state = { hasFailed: false }

  static getDerivedStateFromError() {
    return { hasFailed: true }
  }

  render() {
    if (!this.state.hasFailed) return this.props.children
    return (
      <div className="plaster-top page flex min-h-screen flex-col justify-center gap-5 py-16">
        <h1 className="text-4xl">Karolina Beauty Room</h1>
        <p className="max-w-[44ch] text-[17px]">
          Страница не открылась. Обновите её или запишитесь по телефону — Sahifa
          ochilmadi, yangilang yoki qo‘ng‘iroq qiling.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn btn-primary self-start"
        >
          Обновить / Yangilash
        </button>
        <ul className="space-y-1">
          {SALONS.map((salon) => (
            <li key={salon.slug}>
              <a href={`tel:${salon.phone}`} className="link inline-flex min-h-11 items-center">
                {salon.phoneLabel}
              </a>
            </li>
          ))}
        </ul>
      </div>
    )
  }
}

export default ErrorBoundary

// src/components/home/Categories.tsx
import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import NeonIcon from "@/components/NeonIcon"
import Price from "@/components/Price"
import { useServices } from "@/hooks/useServices"
import { useLanguage } from "@/i18n/LanguageContext"
import { categoryFromPrice } from "@/lib/servicesMapper"

const Categories = () => {
  const { t } = useLanguage()
  const { catalog, isReady } = useServices()

  return (
    <section aria-labelledby="categories-title" className="page mt-16 md:mt-24">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h2 id="categories-title" className="text-[32px] md:text-[46px]">
          {t("home.categories")}
        </h2>
        <Link
          to="/services"
          className="link inline-flex min-h-11 items-center gap-1"
        >
          {t("home.all_prices")}
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-3 md:mt-8 md:grid-cols-3 md:gap-5">
        {catalog.map((category) => {
          const from = categoryFromPrice(category)
          return (
            <li key={category.id}>
              <Link
                to={`/services#${category.id}`}
                className="wall group flex h-full flex-col justify-between gap-4 rounded-3xl p-4 md:flex-row-reverse md:items-end md:p-7"
              >
                <NeonIcon
                  name={category.id}
                  className="w-[74%] self-center transition-transform duration-300 group-hover:scale-[1.04] md:w-[46%] md:self-end"
                />
                <span className="block min-w-0">
                  <span className="block font-display text-[22px] leading-tight md:text-[30px]">
                    {t(category.nameKey)}
                  </span>
                  <span className="mt-0.5 block min-h-6 text-[15px] text-[#ffeadd] md:text-base">
                    {from && <Price {...from} isFrom />}
                    {!from && !isReady && (
                      <span className="inline-block h-4 w-24 animate-pulse rounded bg-white/25" />
                    )}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default Categories

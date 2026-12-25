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
        <h2 id="categories-title" className="text-[2rem] md:text-[2.875rem]">
          {t("home.categories")}
        </h2>
        <Link
          to="/services"
          className="link inline-flex min-h-11 items-center gap-1"
        >
          {t("home.all_prices")}
          <ChevronRight size="1.125rem" aria-hidden="true" />
        </Link>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:mt-8 md:gap-5 xl:grid-cols-6">
        {catalog.map((category) => {
          const from = categoryFromPrice(category)
          return (
            <li key={category.id}>
              <Link
                to={`/services#${category.id}`}
                className="wall group flex h-full flex-col justify-between gap-4 rounded-3xl p-4 md:p-6 xl:p-5"
              >
                <NeonIcon
                  name={category.id}
                  className="w-[74%] self-center transition-transform duration-300 group-hover:scale-[1.04] lg:w-[60%] xl:w-[80%]"
                />
                <span className="block">
                  <span className="block font-display text-[1.375rem] leading-tight md:text-[1.75rem] xl:text-[1.625rem]">
                    {t(category.nameKey)}
                  </span>
                  <span className="mt-0.5 block min-h-6 text-note text-[#ffeadd] md:text-base">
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

// src/pages/Services.tsx
import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import ServiceGroup from "@/components/catalog/ServiceGroup"
import LoadError from "@/components/LoadError"
import { useServices } from "@/hooks/useServices"
import { useLanguage } from "@/i18n/LanguageContext"
import { track } from "@/lib/analytics"
import { bookingHref, serviceParam } from "@/lib/bookingLink"
import type { CatalogCategory } from "@/lib/servicesMapper"

/** Id of the last section whose heading has passed the reading line. */
function useSectionInView(ids: string) {
  const [active, setActive] = useState(ids.split(" ")[0])
  useEffect(() => {
    const sections = ids.split(" ").flatMap((id) => {
      const section = document.getElementById(id)
      return section ? [section] : []
    })
    const update = () => {
      const line = window.innerHeight * 0.3
      const passed = sections.filter(
        (section) => section.getBoundingClientRect().top <= line
      )
      setActive((passed.pop() ?? sections[0]).id)
    }
    const observer = new IntersectionObserver(update, {
      // endless upwards, so that jumping over several sections is noticed too
      rootMargin: "99999px 0px -70% 0px"
    })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [ids])
  return active
}

const CategorySection = ({ category }: { category: CatalogCategory }) => {
  const { t } = useLanguage()
  const { id, nameKey, groups } = category
  const isSingle = groups.length === 1

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-12 pt-8 md:pt-12"
    >
      <h2 id={`${id}-title`} className="mb-4 text-[30px] md:mb-6 md:text-[42px]">
        {t(nameKey)}
      </h2>
      <div
        className={isSingle ? "" : "gap-5 space-y-4 md:columns-2 md:space-y-5"}
      >
        {groups.map((group) => (
          <ServiceGroup
            key={group.id}
            group={group}
            isWide={isSingle}
            hasTitle={group.titleKey !== nameKey}
            action={t("cta.book")}
            hrefFor={(service, level) =>
              bookingHref({ service: serviceParam(service.nameKey), level })
            }
            onPick={(service, level) =>
              track("service_selected", {
                service: serviceParam(service.nameKey),
                level
              })
            }
          />
        ))}
      </div>
    </section>
  )
}

const Services = () => {
  const { t } = useLanguage()
  const { catalog, isReady, isFailed, isRetrying, refetch } = useServices()
  const active = useSectionInView(catalog.map((c) => c.id).join(" "))
  const chips = useRef<HTMLUListElement>(null)

  useEffect(() => {
    // keeps the lit chip visible without touching the page's vertical scroll
    const bar = chips.current
    const chip = bar?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!bar || !chip) return
    bar.scrollTo({
      left: chip.offsetLeft - (bar.clientWidth - chip.offsetWidth) / 2,
      behavior: "smooth"
    })
  }, [active])

  return (
    <div className="pb-16 md:pb-24">
      {/* The wall ends where the sticky bar begins, so the bar has no seam. */}
      <div className="bg-gradient-to-b from-plaster to-background pb-4 pt-6 md:pb-8 md:pt-12">
        <div className="page">
          <h1 className="text-[clamp(2.2rem,1.5rem+2.8vw,3.6rem)]">
            {t("prices.title")}
          </h1>
          <p className="mt-3 max-w-[52ch] text-[17px] leading-relaxed text-muted-foreground">
            {t("prices.lead")}
          </p>
        </div>
      </div>

      <nav
        aria-label={t("prices.categories")}
        className="sticky top-0 z-30 bg-background/95 backdrop-blur md:top-[72px]"
      >
        <ul
          ref={chips}
          className="page no-scrollbar relative flex gap-2 overflow-x-auto py-2.5"
        >
          {catalog.map(({ id, nameKey }) => (
            <li key={id}>
              <Link
                to={`#${id}`}
                replace
                onClick={() => document.getElementById(id)?.scrollIntoView()}
                aria-current={active === id || undefined}
                className="chip"
              >
                {t(nameKey)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="page">
        {isFailed && (
          <div className="mt-6">
            <LoadError
              text={t("prices.failed")}
              onRetry={refetch}
              isRetrying={isRetrying}
            />
          </div>
        )}

        <div className={isFailed ? "[&_.skeleton]:invisible" : undefined}>
          {catalog.map((category) => (
            <CategorySection key={category.id} category={category} />
          ))}
        </div>

        {isReady && (
          <p className="mt-8 text-[15px] text-muted-foreground">
            {t("prices.level_note")}
          </p>
        )}
      </div>
    </div>
  )
}

export default Services

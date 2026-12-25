// src/components/home/Works.tsx
// Photos dropped into src/assets/works appear here by themselves; see the
// README in that folder. Without photos the block leads to Instagram.

import { Instagram } from "lucide-react"
import neonAvif from "@/assets/salon/neon-600.avif"
import neonWebp from "@/assets/salon/neon-600.webp"
import { INSTAGRAM } from "@/data/salons"
import { serviceCategories } from "@/data/services"
import { useLanguage } from "@/i18n/LanguageContext"
import { track } from "@/lib/analytics"

const FILES = import.meta.glob<string>(
  "/src/assets/works/*.{avif,webp,jpg,jpeg,png}",
  { eager: true, query: "?url", import: "default" }
)

/** "lashes-02.webp" → a photo of the category "lashes". */
const PHOTOS = Object.keys(FILES)
  .sort()
  .map((path) => {
    const name = path.split("/").pop()!
    const category = serviceCategories.find((c) => name.startsWith(c.id))
    return { src: FILES[path], nameKey: category?.nameKey }
  })

const InstagramLink = ({ className }: { className: string }) => {
  const { t } = useLanguage()
  return (
    <a
      href={INSTAGRAM.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("instagram_click")}
      className={className}
    >
      <Instagram size={20} aria-hidden="true" />
      {t("works.open_instagram")}
    </a>
  )
}

const Works = () => {
  const { t } = useLanguage()

  if (PHOTOS.length > 0) {
    return (
      <section aria-labelledby="works-title" className="mt-16 md:mt-24">
        <div className="page flex flex-wrap items-end justify-between gap-4">
          <h2 id="works-title" className="text-[32px] md:text-[46px]">
            {t("works.title")}
          </h2>
          <InstagramLink className="btn btn-sm btn-quiet" />
        </div>
        <ul className="page no-scrollbar mt-6 flex snap-x gap-3 overflow-x-auto md:gap-5">
          {PHOTOS.map(({ src, nameKey }) => (
            <li key={src} className="w-[62vw] shrink-0 snap-center sm:w-[280px]">
              <img
                src={src}
                alt={`${t("works.photo_alt")}${nameKey ? `: ${t(nameKey)}` : ""}`}
                loading="lazy"
                className="aspect-[4/5] w-full rounded-3xl bg-secondary object-cover"
              />
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section aria-labelledby="works-title" className="page mt-16 md:mt-24">
      <div className="wall grid overflow-hidden rounded-3xl md:grid-cols-[1fr_1.1fr]">
        <div className="order-2 p-6 md:order-1 md:self-center md:p-12">
          <h2 id="works-title" className="text-[30px] md:text-[42px]">
            {t("works.instagram_title")}
          </h2>
          <p className="mt-3 max-w-[40ch] text-[17px] leading-relaxed text-[#ffeadd]">
            {t("works.instagram_text")}
          </p>
          <InstagramLink className="btn mt-6 bg-[#fff6ee] text-foreground hover:bg-white" />
        </div>
        <picture className="order-1 md:order-2">
          <source type="image/avif" srcSet={neonAvif} />
          <img
            src={neonWebp}
            alt={t("works.lamp_alt")}
            width={600}
            height={550}
            loading="lazy"
            className="aspect-[16/10] size-full object-cover md:aspect-auto"
          />
        </picture>
      </div>
    </section>
  )
}

export default Works

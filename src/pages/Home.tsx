// src/pages/Home.tsx
import Categories from "@/components/home/Categories"
import Hero from "@/components/home/Hero"
import NearestTime from "@/components/home/NearestTime"
import Works from "@/components/home/Works"
import SalonList from "@/components/salons/SalonList"
import { useLanguage } from "@/i18n/LanguageContext"

const Home = () => {
  const { t } = useLanguage()
  return (
    <div className="plaster-top pb-16 md:pb-24">
      <Hero />
      <NearestTime />
      <Categories />
      <Works />
      <section aria-labelledby="salons-title" className="page mt-16 md:mt-24">
        <h2 id="salons-title" className="mb-5 text-[2rem] md:mb-8 md:text-[2.875rem]">
          {t("home.salons")}
        </h2>
        <SalonList />
      </section>
    </div>
  )
}

export default Home

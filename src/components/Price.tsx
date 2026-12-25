// src/components/Price.tsx
import { useLanguage } from "@/i18n/LanguageContext"
import { formatPrice, priceKey, type Currency } from "@/lib/format"

interface PriceProps {
  price: number
  currency: Currency
  isFrom?: boolean
  className?: string
}

/** "от 150 000 сум": the number is loud, the words around it are quiet. */
const Price = ({ price, currency, isFrom, className = "" }: PriceProps) => {
  const { lang, t } = useLanguage()
  const [before, after] = t(priceKey(currency, isFrom)).split("{price}")
  const sign = before.endsWith("$") ? "$" : ""
  const word = before.slice(0, before.length - sign.length)
  return (
    <span className={`whitespace-nowrap tabular-nums ${className}`}>
      {word && <span className="text-[0.82em] font-normal">{word}</span>}
      {sign + formatPrice(price, lang)}
      {after && <span className="text-[0.82em] font-normal">{after}</span>}
    </span>
  )
}

export default Price

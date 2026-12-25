// src/components/booking/PhoneField.tsx
import { useLayoutEffect, useRef, type ComponentProps } from "react"
import { formatPhone } from "@/lib/phone"

interface PhoneFieldProps
  extends Omit<ComponentProps<"input">, "value" | "onChange"> {
  value: string
  onChange: (phone: string) => void
}

/** Puts spaces into the number and keeps the caret next to the same digit. */
const PhoneField = ({ value, onChange, ...props }: PhoneFieldProps) => {
  const input = useRef<HTMLInputElement>(null)
  const digitsAfterCaret = useRef<number | null>(null)

  useLayoutEffect(() => {
    if (digitsAfterCaret.current === null || !input.current) return
    let position = value.length
    for (let left = digitsAfterCaret.current; left > 0 && position > 0; ) {
      position -= 1
      if (/\d/.test(value[position])) left -= 1
    }
    digitsAfterCaret.current = null
    input.current.setSelectionRange(position, position)
  }, [value])

  return (
    <input
      {...props}
      ref={input}
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      value={value}
      onFocus={() => {
        if (!value) onChange("+998 ")
      }}
      onChange={(e) => {
        const { value: raw, selectionStart } = e.target
        const caret = selectionStart ?? raw.length
        digitsAfterCaret.current = raw.slice(caret).replace(/\D/g, "").length
        onChange(formatPhone(raw))
      }}
      onBlur={() => {
        if (value.trim() === "+998") onChange("")
      }}
    />
  )
}

export default PhoneField

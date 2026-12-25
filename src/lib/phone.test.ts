import { describe, expect, it } from "vitest"
import { formatPhone, isPhoneComplete } from "./phone"

const type = (text: string, start = "+998 ") =>
  [...text].reduce((value, char) => formatPhone(value + char), start)

describe("formatPhone", () => {
  it("spaces the number out while it is being typed", () => {
    expect(type("9")).toBe("+998 9")
    expect(type("90123")).toBe("+998 90 123")
    expect(type("901234567")).toBe("+998 90 123 45 67")
    expect(type("9012345678")).toBe("+998 90 123 45 67")
  })

  it("understands every way people write the same number", () => {
    for (const raw of [
      "+998901234567",
      "998901234567",
      "901234567",
      "90 123-45-67",
      "8 90 123 45 67",
      "+998 +998 90 123 45 67",
      "+998 998901234567"
    ]) {
      expect(formatPhone(raw), raw).toBe("+998 90 123 45 67")
    }
  })

  it("lets the client type the country code or the old 8 after +998", () => {
    expect(type("998901234567")).toBe("+998 90 123 45 67")
    expect(type("8901234567")).toBe("+998 90 123 45 67")
  })

  it("leaves foreign numbers alone", () => {
    expect(formatPhone("+7 (701) 234-56-78")).toBe("+77012345678")
    expect(type("77012345678", "+")).toBe("+77012345678")
  })

  it("can be erased completely", () => {
    expect(formatPhone("+99")).toBe("+99")
    expect(formatPhone("+")).toBe("+")
    expect(formatPhone("")).toBe("")
  })
})

describe("isPhoneComplete", () => {
  it("accepts full numbers only", () => {
    expect(isPhoneComplete("+998 90 123 45 67")).toBe(true)
    expect(isPhoneComplete("+77012345678")).toBe(true)
    expect(isPhoneComplete("+998 90 123 45")).toBe(false)
    expect(isPhoneComplete("+998 ")).toBe(false)
    expect(isPhoneComplete("123")).toBe(false)
    expect(isPhoneComplete("")).toBe(false)
  })
})

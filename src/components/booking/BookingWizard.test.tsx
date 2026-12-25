import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom"
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from "vitest"
import { LanguageProvider } from "@/i18n/LanguageContext"
import { loadDictionary } from "@/i18n/translations"
import { createQueryClient } from "@/lib/queryClient"
import BookingSuccess from "@/pages/BookingSuccess"
import BookingWizard from "./BookingWizard"

const NOW = new Date("2026-12-25T05:00:00Z") // 10:00 in Tashkent
const TOMORROW = "2026-12-26"
const LINK = `/booking?service=manicure_plus&level=master&branch=yunusabad&date=${TOMORROW}&time=15:00`

const SERVICES = [
  {
    _id: "s1",
    nameKey: "services.manicure_plus",
    category: "nails",
    duration: 120,
    prices: [{ level: "master", price: 250000 }]
  },
  {
    _id: "s2",
    nameKey: "services.classic_extension",
    category: "lashes",
    duration: 120,
    prices: [
      { level: "master", price: 200000 },
      { level: "premium", price: 500000 }
    ]
  }
]
const BRANCHES = [
  { _id: "b1", name: "Чиланзар", address: "ул. Фурката 15/1" },
  { _id: "b2", name: "Юнусабад", address: "Юнусабад 14 квартал, дом 1" }
]

type Reply = { status?: number; body: unknown }

let free: string[]
let answerBooking: () => Reply
const sent: Record<string, unknown>[] = []

const answer = (url: string, init?: RequestInit): Reply => {
  if (init?.method === "POST") {
    sent.push(JSON.parse(String(init.body)))
    return answerBooking()
  }
  if (url.includes("/services")) return { body: SERVICES }
  if (url.includes("/branches")) return { body: BRANCHES }
  const slots = free.map((time) => ({ time, available: true, isVip: false }))
  return { body: { success: true, data: { type: "slots", slots } } }
}

const Address = () => {
  const { pathname, search } = useLocation()
  return <output data-testid="address">{pathname + search}</output>
}
const address = () => screen.getByTestId("address").textContent

const open = (href: string) =>
  render(
    <QueryClientProvider client={createQueryClient()}>
      <LanguageProvider lang="ru">
        <MemoryRouter
          initialEntries={[href]}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/booking" element={<BookingWizard />} />
            <Route path="/booking/success" element={<BookingSuccess />} />
          </Routes>
          <Address />
        </MemoryRouter>
      </LanguageProvider>
    </QueryClientProvider>
  )

const fillIn = async (name: string, phone: string) => {
  fireEvent.change(await screen.findByLabelText("Имя"), { target: { value: name } })
  fireEvent.change(screen.getByLabelText("Телефон"), { target: { value: phone } })
}
const submit = async () =>
  fireEvent.click(await screen.findByRole("button", { name: /^Записаться:/ }))

describe("BookingWizard", () => {
  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: NOW })
    window.scrollTo = vi.fn() as typeof window.scrollTo
    Element.prototype.scrollTo = vi.fn() as typeof Element.prototype.scrollTo
    Element.prototype.scrollIntoView = vi.fn()
    await loadDictionary("ru")
  })

  beforeEach(() => {
    free = ["15:00", "15:30"]
    answerBooking = () => ({ status: 201, body: { success: true, data: {} } })
    sent.length = 0
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        const { status = 200, body } = answer(url, init)
        return new Response(JSON.stringify(body), { status })
      })
    )
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    sessionStorage.clear()
    localStorage.clear()
  })

  afterAll(() => {
    vi.useRealTimers()
  })

  it("books from a link that already holds the whole choice", async () => {
    open(LINK)

    await submit()
    expect(screen.getByLabelText("Имя")).toBeInvalid()
    expect(sent).toHaveLength(0)

    await fillIn(" Анна ", "90 123 45 67")
    await submit()

    await waitFor(() => expect(address()).toBe("/booking/success"))
    expect(sent).toEqual([
      {
        branchId: "b2",
        serviceId: "s1",
        serviceName: "Маникюр + укрепление + покрытие",
        serviceLevel: "master",
        serviceDuration: 120,
        price: 250000,
        date: TOMORROW,
        time: "15:00",
        name: "Анна",
        phone: "+998 90 123 45 67"
      }
    ])
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Вы записаны")
  })

  it("keeps the name and phone when somebody has just taken the time", async () => {
    answerBooking = () => {
      free = ["15:30"]
      return { status: 409, body: { success: false, message: "Time slot is full" } }
    }
    open(LINK)
    await fillIn("Анна", "901234567")
    await submit()

    expect(await screen.findByRole("alert")).toHaveTextContent("15:00")
    expect(address()).not.toContain("time=")

    fireEvent.click(await screen.findByRole("link", { name: "15:30" }))
    expect(await screen.findByLabelText("Имя")).toHaveValue("Анна")
    expect(screen.getByLabelText("Телефон")).toHaveValue("+998 90 123 45 67")
  })

  it("does not lose a booking hidden behind a server error", async () => {
    answerBooking = () => ({ status: 500, body: { message: "Internal server error" } })
    open(LINK)
    await fillIn("Анна", "901234567")
    await submit()
    expect(await screen.findByRole("alert")).toBeInTheDocument()

    // the first request had in fact been saved
    answerBooking = () => ({
      status: 409,
      body: { code: "DUPLICATE_BOOKING", message: "Duplicate client booking" }
    })
    await submit()
    await waitFor(() => expect(address()).toBe("/booking/success"))
  })

  it("chooses the salon itself when a premium master works in one only", async () => {
    open("/booking?service=classic_extension&level=premium")
    expect(await screen.findByText("Юнусабад 14 квартал")).toBeInTheDocument()
    expect(await screen.findByRole("link", { name: "15:00" })).toBeInTheDocument()
  })
})

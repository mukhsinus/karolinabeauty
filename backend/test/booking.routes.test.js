// backend/test/booking.routes.test.js
// npm test. No database needed: every request here is answered before it.

import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import express from "express"

process.env.ADMIN_API_SECRET = "test-secret"
const { default: bookingRoutes } = await import("../src/routes/booking.routes.js")

let server
let url

before(async () => {
  const app = express()
  app.use(express.json())
  app.use("/bookings", bookingRoutes)
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve)
  })
  url = `http://127.0.0.1:${server.address().port}/bookings`
})

after(() => server.close())

const strangers = [{}, { "x-admin-secret": "" }, { "x-admin-secret": "guess" }]

test("names and phones of clients are closed without the admin secret", async () => {
  for (const headers of strangers) {
    assert.equal((await fetch(url, { headers })).status, 401)
  }
})

test("a booking can't be cancelled without the admin secret", async () => {
  for (const headers of strangers) {
    const res = await fetch(`${url}/6650f0c2a1b2c3d4e5f60718`, {
      method: "PATCH",
      headers
    })
    assert.equal(res.status, 401)
  }
})

test("bookings are limited per address, other visitors are not affected", async () => {
  // An empty form is refused with 400, but still counts as an attempt.
  const send = (address) =>
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Real-IP": address },
      body: "{}"
    })

  for (let i = 0; i < 20; i++) {
    assert.equal((await send("203.0.113.1")).status, 400)
  }

  const refused = await send("203.0.113.1")
  assert.equal(refused.status, 429)
  assert.ok(Number(refused.headers.get("retry-after")) > 0)

  assert.equal((await send("203.0.113.2")).status, 400)
})

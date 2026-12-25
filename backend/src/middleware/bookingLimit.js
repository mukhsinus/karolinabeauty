// backend/src/middleware/bookingLimit.js

/**
 * Limits new bookings from one address: a script must not be able to fill the
 * calendar and flood the admins in Telegram. Nobody reaches it by hand, not even
 * an administrator who enters bookings one after another.
 */
const WINDOW_MS = 15 * 60 * 1000
const MAX_PER_WINDOW = 20

/** address → { count, resetAt }, oldest first. A restart only resets the counts. */
const visitors = new Map()

/**
 * Railway's edge sets X-Real-IP and replaces a value sent by the caller. The
 * number of proxies on the way is not fixed there, so with Express "trust proxy"
 * all visitors could end up sharing one address.
 */
const addressOf = (req) => req.get("x-real-ip") || req.ip

const forgetExpired = (now) => {
  for (const [address, { resetAt }] of visitors) {
    if (resetAt > now) return
    visitors.delete(address)
  }
}

export const limitBookings = (req, res, next) => {
  const now = Date.now()
  forgetExpired(now)

  const address = addressOf(req)
  const visitor = visitors.get(address) ?? { count: 0, resetAt: now + WINDOW_MS }
  visitor.count += 1
  visitors.set(address, visitor)

  if (visitor.count <= MAX_PER_WINDOW) return next()

  res.set("Retry-After", String(Math.ceil((visitor.resetAt - now) / 1000)))
  return res.status(429).json({
    success: false,
    code: "TOO_MANY_BOOKINGS",
    message: "Too many bookings from this address, please try again later"
  })
}

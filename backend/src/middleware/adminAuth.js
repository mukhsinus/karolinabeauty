import crypto from "crypto"

const safeEqual = (a, b) => {
  const left = Buffer.from(String(a))
  const right = Buffer.from(String(b))
  if (left.length !== right.length) return false
  return crypto.timingSafeEqual(left, right)
}

export const requireAdminApi = (req, res, next) => {
  const secret = process.env.ADMIN_API_SECRET || ""
  const provided = req.headers["x-admin-secret"] || ""

  if (!secret || !safeEqual(secret, provided)) {
    return res.status(401).json({ message: "Unauthorized" })
  }

  return next()
}

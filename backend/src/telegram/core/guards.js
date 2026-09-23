const ADMIN_IDS = (process.env.TELEGRAM_ADMIN_IDS || "")
  .split(/[,;\s]+/)
  .map((id) => id.trim())
  .filter((id) => id.length > 0)
  .map((id) => Number(id))
  .filter((id) => Number.isFinite(id) && id > 0)

export const getAdminIds = () => [...ADMIN_IDS]

export const isAdminId = (id) => ADMIN_IDS.includes(Number(id))

export const isAdmin = (ctx) => isAdminId(ctx.from?.id)

export const adminOnly = async (ctx, next) => {
  if (!isAdmin(ctx)) return
  return next()
}

export const ensureAdmin = (ctx) => isAdmin(ctx)

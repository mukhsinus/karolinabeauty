const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const isTelegramConflict = (err) => {
  const code = err?.response?.error_code ?? err?.error_code
  if (Number(code) === 409) return true
  const msg = String(err?.message || err || "")
  return /409|Conflict: terminated by other getUpdates/i.test(msg)
}

export const reclaimPolling = async (telegram) => {
  try {
    const info = await telegram.getWebhookInfo()
    if (info?.url) {
      console.warn(
        `[telegram-security] foreign webhook detected url=${info.url} pending=${info.pending_update_count ?? 0} — deleting`
      )
    }
  } catch (e) {
    console.warn("[telegram-security] getWebhookInfo failed:", e?.message || e)
  }

  try {
    await telegram.deleteWebhook({ drop_pending_updates: true })
  } catch (e) {
    console.warn("[telegram-security] deleteWebhook failed:", e?.message || e)
  }
}

export const startWebhookWatchdog = ({ telegram, onForeignWebhook, intervalMs = 20000 }) => {
  let lastNotifyAt = 0

  const tick = async () => {
    try {
      const info = await telegram.getWebhookInfo()
      if (!info?.url) return
      console.warn(`[telegram-security] webhook reappeared url=${info.url} — reclaiming polling`)
      await telegram.deleteWebhook({ drop_pending_updates: true })
      const now = Date.now()
      if (now - lastNotifyAt > 5 * 60 * 1000) {
        lastNotifyAt = now
        onForeignWebhook?.(info.url)
      }
    } catch (e) {
      console.warn("[telegram-security] watchdog error:", e?.message || e)
    }
  }

  const timer = setInterval(() => {
    void tick()
  }, intervalMs)
  if (typeof timer.unref === "function") timer.unref()
  return timer
}

export { sleep }

import { setStep, resetSession } from "../core/session.js"
import { STEPS } from "../core/constants.js"
import { requestPhoneKeyboard } from "../keyboards/main.keyboard.js"
import { isAdmin } from "../core/guards.js"

export const startFlow = async (ctx) => {
  try {
    if (!isAdmin(ctx)) return

    resetSession(ctx)

    ctx.session.language = "ru"

    const name = ctx.from?.first_name || "Admin"

    setStep(ctx, STEPS.PHONE)

    const message = `👋 Добро пожаловать, ${name}

Это админ-панель Karolina Beauty

Отправьте номер телефона`

    return ctx.reply(message, requestPhoneKeyboard("ru"))
  } catch (error) {
    console.error("startFlow error:", error)

    return ctx.reply("⚠️ Ошибка запуска. Попробуйте снова")
  }
}

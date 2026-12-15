import { cookies, headers } from "next/headers"
import { getRequestConfig } from "next-intl/server"

import { defaultLocale, isLocale, LOCALE_COOKIE, type Locale } from "./config"
import { messages } from "./messages"

/** Cookie first (user choice), then the browser language, then the default. */
async function resolveLocale(): Promise<Locale> {
  const stored = (await cookies()).get(LOCALE_COOKIE)?.value

  if (isLocale(stored)) return stored

  const acceptLanguage = (await headers()).get("accept-language") ?? ""
  const preferred = acceptLanguage
    .split(",")
    .map((part) => part.split(";")[0].trim().slice(0, 2).toLowerCase())
    .find(isLocale)

  return preferred ?? defaultLocale
}

export default getRequestConfig(async () => {
  const locale = await resolveLocale()

  return { locale, messages: messages[locale] }
})

export const locales = ["en", "ar"] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = "en"

export const LOCALE_COOKIE = "NEXT_LOCALE"

/** Languages written right to left. */
const rtlLocales: readonly Locale[] = ["ar"]

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value)
}

export function getDirection(locale: Locale): "ltr" | "rtl" {
  return rtlLocales.includes(locale) ? "rtl" : "ltr"
}

/** Label of each language, always written in its own language. */
export const localeLabels: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
}

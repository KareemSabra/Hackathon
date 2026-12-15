import type { Locale } from "./config"
import type { Messages } from "./messages"

// Type-safe message keys and locales for next-intl
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale
    Messages: Messages
  }
}

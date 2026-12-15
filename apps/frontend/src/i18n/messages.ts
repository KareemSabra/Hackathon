import authAr from "@/features/auth/locales/ar.json"
import authEn from "@/features/auth/locales/en.json"
import requestsAr from "@/features/requests/locales/ar.json"
import requestsEn from "@/features/requests/locales/en.json"

import type { Locale } from "./config"
import commonAr from "./messages/ar.json"
import commonEn from "./messages/en.json"

/**
 * Shared messages live in `i18n/messages`; every feature owns its messages in
 * `features/<feature>/locales` and is merged here under its own namespace.
 * English is the source of truth: the compiler fails when another language misses a key.
 */
const en = { ...commonEn, auth: authEn, requests: requestsEn }

export type Messages = typeof en

const ar: Messages = { ...commonAr, auth: authAr, requests: requestsAr }

export const messages: Record<Locale, Messages> = { en, ar }

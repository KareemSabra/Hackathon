import analyticsAr from "@/features/analytics/locales/ar.json"
import analyticsEn from "@/features/analytics/locales/en.json"
import accessAr from "@/features/access/locales/ar.json"
import accessEn from "@/features/access/locales/en.json"
import assistantAr from "@/features/assistant/locales/ar.json"
import assistantEn from "@/features/assistant/locales/en.json"
import authAr from "@/features/auth/locales/ar.json"
import authEn from "@/features/auth/locales/en.json"
import dashboardAr from "@/features/dashboard/locales/ar.json"
import dashboardEn from "@/features/dashboard/locales/en.json"
import logsAr from "@/features/logs/locales/ar.json"
import logsEn from "@/features/logs/locales/en.json"
import departmentsAr from "@/features/departments/locales/ar.json"
import departmentsEn from "@/features/departments/locales/en.json"
import requestsAr from "@/features/requests/locales/ar.json"
import requestsEn from "@/features/requests/locales/en.json"
import slaAr from "@/features/sla/locales/ar.json"
import slaEn from "@/features/sla/locales/en.json"
import usersAr from "@/features/users/locales/ar.json"
import usersEn from "@/features/users/locales/en.json"

import type { Locale } from "./config"
import commonAr from "./messages/ar.json"
import commonEn from "./messages/en.json"

/**
 * Shared messages live in `i18n/messages`; every feature owns its messages in
 * `features/<feature>/locales` and is merged here under its own namespace.
 * English is the source of truth: the compiler fails when another language misses a key.
 */
const en = {
  ...commonEn,
  access: accessEn,
  analytics: analyticsEn,
  assistant: assistantEn,
  auth: authEn,
  dashboard: dashboardEn,
  departments: departmentsEn,
  logs: logsEn,
  requests: requestsEn,
  sla: slaEn,
  users: usersEn,
}

export type Messages = typeof en

const ar: Messages = {
  ...commonAr,
  access: accessAr,
  analytics: analyticsAr,
  assistant: assistantAr,
  auth: authAr,
  dashboard: dashboardAr,
  departments: departmentsAr,
  logs: logsAr,
  requests: requestsAr,
  sla: slaAr,
  users: usersAr,
}

export const messages: Record<Locale, Messages> = { en, ar }

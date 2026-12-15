"use client"

import { useCallback } from "react"
import { useTranslations } from "next-intl"

import { ApiError } from "@/lib/api-client"

/** Turns any error into a message in the active language. */
export function useErrorMessage() {
  const t = useTranslations("errors")

  return useCallback(
    (error: unknown): string => {
      if (error instanceof ApiError) {
        if (error.code === "network") return t("network")
        if (error.code === "server" && error.message) return error.message
      }

      return t("unknown")
    },
    [t]
  )
}

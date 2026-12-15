"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"

import { canGoBackInApp } from "@/lib/navigation-history"

/**
 * Returns to the previous in-app page like the browser back button,
 * or opens `fallback` when the user landed on this page directly.
 */
export function useGoBack(fallback: string) {
  const router = useRouter()

  return useCallback(() => {
    if (canGoBackInApp()) router.back()
    else router.replace(fallback)
  }, [router, fallback])
}

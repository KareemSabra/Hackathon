"use client"

import { useCallback, useMemo, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"

import { authService } from "../services/auth-service"
import {
  clearSession,
  getRawSession,
  parseSession,
  subscribeToSession,
} from "../services/session"

/** Reads the stored session; `isLoading` is true until the browser storage can be read. */
export function useAuthSession() {
  const router = useRouter()

  // `undefined` on the server / during hydration, `string | null` once readable in the browser.
  const raw = useSyncExternalStore<string | null | undefined>(
    subscribeToSession,
    getRawSession,
    () => undefined
  )

  const session = useMemo(
    () => (raw === undefined ? null : parseSession(raw)),
    [raw]
  )

  const logout = useCallback(async () => {
    if (session) {
      // The local session is cleared even if the token was already revoked server-side.
      await authService.logout(session.token.access_token).catch(() => null)
    }

    clearSession()
    router.replace("/login")
  }, [router, session])

  return { session, isLoading: raw === undefined, logout }
}

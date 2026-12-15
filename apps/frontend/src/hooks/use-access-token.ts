"use client"

import { useAuthSession } from "@/features/auth"

/** The bearer token of the signed-in user, or `null` while there is no session. */
export function useAccessToken() {
  const { session } = useAuthSession()
  return session?.token.access_token ?? null
}

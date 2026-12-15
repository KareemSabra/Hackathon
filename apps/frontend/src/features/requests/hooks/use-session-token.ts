"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { useAuthSession } from "@/features/auth"

/** Token of the signed-in user. Redirects to the login page when there is no session. */
export function useSessionToken() {
  const router = useRouter()
  const { session, isLoading, logout } = useAuthSession()

  useEffect(() => {
    if (!isLoading && !session) router.replace("/login")
  }, [isLoading, session, router])

  return {
    token: session?.token.access_token ?? null,
    user: session?.user ?? null,
    isLoading,
    logout,
  }
}

"use client"

import { useEffect, useState } from "react"

import { authService } from "../services/auth-service"
import type { VerifyLinkResponse } from "../types"

type Result = {
  token: string
  data?: VerifyLinkResponse
  error?: unknown
}

/** Checks the token of the verification link when the portal page opens. */
export function useVerifyLink(token: string | undefined) {
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    authService
      .verifyLink({ token }, controller.signal)
      .then((data) => setResult({ token, data }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setResult({ token, error })
      })

    return () => controller.abort()
  }, [token])

  if (!token) {
    return {
      status: "invalid" as const,
      data: null,
      error: null,
      missingToken: true,
    }
  }

  if (!result || result.token !== token) {
    return {
      status: "loading" as const,
      data: null,
      error: null,
      missingToken: false,
    }
  }

  if (result.data) {
    return {
      status: "valid" as const,
      data: result.data,
      error: null,
      missingToken: false,
    }
  }

  return {
    status: "invalid" as const,
    data: null,
    error: result.error,
    missingToken: false,
  }
}

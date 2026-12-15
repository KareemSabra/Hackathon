"use client"

import { useEffect, useState } from "react"

import type { VerifyLinkPayload, VerifyLinkResponse } from "../types"

type Result<TData> = {
  token: string
  data?: TData
  error?: unknown
}

type CheckLink<TData> = (
  payload: VerifyLinkPayload,
  signal?: AbortSignal
) => Promise<TData>

/**
 * Checks the token of an emailed link when the portal page opens:
 * the sign-up verification link by default, or the reset password link.
 * `checkLink` must be stable (e.g. an `authService` method) so the check runs once per token.
 */
export function useVerifyLink<TData = VerifyLinkResponse>(
  token: string | undefined,
  checkLink: CheckLink<TData>
) {
  const [result, setResult] = useState<Result<TData> | null>(null)

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    checkLink({ token }, controller.signal)
      .then((data) => setResult({ token, data }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setResult({ token, error })
      })

    return () => controller.abort()
  }, [token, checkLink])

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

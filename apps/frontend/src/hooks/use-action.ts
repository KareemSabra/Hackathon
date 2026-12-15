"use client"

import { useCallback, useState } from "react"

import { ApiError } from "@/lib/api-client"

/**
 * Wraps an async API call with pending / error state.
 * `run` resolves with the result, or `null` when the call failed (the error is exposed on `error`).
 */
export function useAction<TArgs extends unknown[], TResult>(
  action: (...args: TArgs) => Promise<TResult>
) {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  const run = useCallback(
    async (...args: TArgs): Promise<TResult | null> => {
      setIsPending(true)
      setError(null)

      try {
        return await action(...args)
      } catch (caught) {
        setError(
          caught instanceof ApiError
            ? caught
            : new ApiError("", 0, [], "unknown")
        )
        return null
      } finally {
        setIsPending(false)
      }
    },
    [action]
  )

  const reset = useCallback(() => setError(null), [])

  return { run, isPending, error, reset }
}

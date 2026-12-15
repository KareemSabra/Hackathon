"use client"

import { useEffect, useState } from "react"

import { useAccessToken } from "@/hooks/use-access-token"

import { logsService } from "../services/logs-service"
import type { AuditLogDetails } from "../types"

type Result = {
  id: string
  log?: AuditLogDetails
  error?: unknown
}

/** Loads one audit log with its field changes; `id: null` loads nothing. */
export function useLog(id: string | null) {
  const token = useAccessToken()
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    if (!token || !id) return

    const controller = new AbortController()

    logsService
      .show(token, id, controller.signal)
      .then((log) => setResult({ id, log }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setResult({ id, error })
      })

    return () => controller.abort()
  }, [token, id])

  // A result for another log is stale: treat it as still loading.
  const isCurrent = !!id && result?.id === id

  return {
    log: isCurrent ? (result?.log ?? null) : null,
    isLoading: !!id && !isCurrent,
    error: isCurrent ? (result?.error ?? null) : null,
  }
}

"use client"

import { useEffect, useState } from "react"

import { useAccessToken } from "@/hooks/use-access-token"

import { logsService } from "../services/logs-service"
import type { AuditLogDetails } from "../types"

export function useLog(id: string | null) {
  const token = useAccessToken()
  const [log, setLog] = useState<AuditLogDetails | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    if (!token || !id) return

    const controller = new AbortController()
    setIsLoading(true)
    setError(null)

    logsService
      .show(token, id, controller.signal)
      .then((details) => {
        setLog(details)
        setIsLoading(false)
      })
      .catch((caught) => {
        if (controller.signal.aborted) return
        setIsLoading(false)
        setError(caught)
      })

    return () => controller.abort()
  }, [token, id])

  return { log, isLoading, error }
}

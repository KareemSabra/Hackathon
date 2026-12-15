"use client"

import { useCallback, useEffect, useState } from "react"

import { useAccessToken } from "@/hooks/use-access-token"
import type { PaginationMeta } from "@/types/api"

import { logsService } from "../services/logs-service"
import type { AuditLog, LogsListParams } from "../types"

type State = {
  logs: AuditLog[]
  meta: PaginationMeta | null
  isLoading: boolean
  error: unknown
}

export function useLogsList(params: LogsListParams) {
  const token = useAccessToken()

  const [state, setState] = useState<State>({
    logs: [],
    meta: null,
    isLoading: true,
    error: null,
  })
  const [attempt, setAttempt] = useState(0)

  const key = JSON.stringify(params)

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    logsService
      .list(token, JSON.parse(key) as LogsListParams, controller.signal)
      .then((response) =>
        setState({
          logs: response.data,
          meta: response.meta,
          isLoading: false,
          error: null,
        })
      )
      .catch((error) => {
        if (controller.signal.aborted) return

        setState((current) => ({ ...current, isLoading: false, error }))
      })

    return () => controller.abort()
  }, [token, key, attempt])

  const refresh = useCallback(() => {
    setState((current) => ({ ...current, isLoading: true, error: null }))
    setAttempt((current) => current + 1)
  }, [])

  return { ...state, refresh }
}

"use client"

import { useCallback, useEffect, useState } from "react"

import { useAccessToken } from "@/hooks/use-access-token"
import { useAction } from "@/hooks/use-action"
import { apiRequest, ApiError } from "@/lib/api-client"
import { toQuery } from "@/lib/query-string"
import type { Paginated, PaginationMeta } from "@/types/api"

import { accessService } from "../services/access-service"
import type { AccessLevel, AccessOverview, UpdateLevelPayload } from "../types"

/** The fields of `GET /users` the permissions page needs. */
export type LevelUser = {
  id: string
  full_name: string
  email: string
  is_active: boolean
  access_level: AccessLevel
  head_department_ids: string[]
  department: { id: string; name: string } | null
}

type Loadable<T> = { data: T; isLoading: boolean; error: unknown }

function useLoad<T>(
  initial: T,
  load: (token: string, signal: AbortSignal) => Promise<T>,
  key: string
) {
  const token = useAccessToken()
  const [state, setState] = useState<Loadable<T>>({ data: initial, isLoading: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    load(token, controller.signal)
      .then((data) => setState({ data, isLoading: false, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setState((current) => ({ ...current, isLoading: false, error }))
      })

    return () => controller.abort()
    // `key` captures the load arguments by value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, key, attempt])

  const refresh = useCallback(() => {
    setState((current) => ({ ...current, isLoading: true, error: null }))
    setAttempt((current) => current + 1)
  }, [])

  return { ...state, refresh }
}

export function useAccessOverview() {
  return useLoad<AccessOverview | null>(
    null,
    (token, signal) => accessService.overview(token, signal).then((response) => response.data),
    "overview"
  )
}

type LevelUsersParams = {
  page: number
  search?: string
  access_level?: AccessLevel
}

export function useLevelUsers(params: LevelUsersParams) {
  const key = JSON.stringify(params)

  return useLoad<{ users: LevelUser[]; meta: PaginationMeta | null }>(
    { users: [], meta: null },
    (token, signal) =>
      apiRequest<Paginated<LevelUser>>(
        `/users${toQuery({ ...params, per_page: 10, sort_by: "full_name", order_by: "asc" })}`,
        { token, signal }
      ).then((response) => ({ users: response.data, meta: response.meta })),
    key
  )
}

export function useUpdateLevel() {
  const token = useAccessToken()

  const update = useCallback(
    (userId: string, payload: UpdateLevelPayload) => {
      if (!token) throw new ApiError("", 401, [], "unknown")
      return accessService.updateLevel(token, userId, payload)
    },
    [token]
  )

  return useAction(update)
}

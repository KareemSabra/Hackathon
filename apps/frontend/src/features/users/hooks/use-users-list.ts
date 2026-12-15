"use client"

import { useCallback, useEffect, useState } from "react"

import { useAccessToken } from "@/hooks/use-access-token"
import type { PaginationMeta } from "@/types/api"

import { usersService } from "../services/users-service"
import type { User, UsersListParams } from "../types"

type State = {
  users: User[]
  meta: PaginationMeta | null
  isLoading: boolean
  error: unknown
}

/** Fetches a page of users and re-fetches whenever the params change or `refresh` is called. */
export function useUsersList(params: UsersListParams) {
  const token = useAccessToken()

  const [state, setState] = useState<State>({
    users: [],
    meta: null,
    isLoading: true,
    error: null,
  })
  const [attempt, setAttempt] = useState(0)

  // Re-fetch on any param change, compared by value.
  const key = JSON.stringify(params)

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    usersService
      .list(token, JSON.parse(key) as UsersListParams, controller.signal)
      .then((response) =>
        setState({
          users: response.data,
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

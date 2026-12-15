"use client"

import { useCallback, useEffect, useState } from "react"

import { useAuthSession } from "@/features/auth"

import { departmentsService } from "../services/departments-service"
import type { Department, DepartmentsListParams, PaginationMeta } from "../types"

type State = {
  departments: Department[]
  meta: PaginationMeta | null
  isLoading: boolean
  error: unknown
}

/** Fetches a page of departments and re-fetches whenever the params change or `refresh` is called. */
export function useDepartmentsList(params: DepartmentsListParams) {
  const { session } = useAuthSession()
  const token = session?.token.access_token ?? null

  const [state, setState] = useState<State>({
    departments: [],
    meta: null,
    isLoading: true,
    error: null,
  })
  const [attempt, setAttempt] = useState(0)

  const { page, per_page, search, is_active, sort_by, order_by } = params

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    departmentsService
      .list(
        token,
        { page, per_page, search, is_active, sort_by, order_by },
        controller.signal
      )
      .then((response) =>
        setState({
          departments: response.data,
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
  }, [token, page, per_page, search, is_active, sort_by, order_by, attempt])

  const refresh = useCallback(() => {
    setState((current) => ({ ...current, isLoading: true, error: null }))
    setAttempt((current) => current + 1)
  }, [])

  return { ...state, refresh }
}

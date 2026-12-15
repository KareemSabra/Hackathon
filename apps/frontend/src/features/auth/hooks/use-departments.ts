"use client"

import { useCallback, useEffect, useState } from "react"

import { authService } from "../services/auth-service"
import type { Department } from "../types"

type State = {
  departments: Department[]
  isLoading: boolean
  error: unknown
}

export function useDepartments() {
  const [state, setState] = useState<State>({
    departments: [],
    isLoading: true,
    error: null,
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    authService
      .getDepartments(controller.signal)
      .then((response) =>
        setState({ departments: response.data, isLoading: false, error: null })
      )
      .catch((error) => {
        if (controller.signal.aborted) return

        setState({
          departments: [],
          isLoading: false,
          error,
        })
      })

    return () => controller.abort()
  }, [attempt])

  const retry = useCallback(() => {
    setState((current) => ({ ...current, isLoading: true, error: null }))
    setAttempt((current) => current + 1)
  }, [])

  return { ...state, retry }
}

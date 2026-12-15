"use client"

import { useEffect, useState } from "react"

import { useAuthSession } from "@/features/auth"

import { departmentsService } from "../services/departments-service"
import type { HeadCandidate } from "../types"

type State = {
  candidates: HeadCandidate[]
  isLoading: boolean
  error: unknown
}

/** Loads the users that can be picked as department head, only while `enabled` (e.g. the form is open). */
export function useHeadCandidates(enabled: boolean) {
  const { session } = useAuthSession()
  const token = session?.token.access_token ?? null

  const [state, setState] = useState<State>({
    candidates: [],
    isLoading: true,
    error: null,
  })

  useEffect(() => {
    if (!enabled || !token) return

    const controller = new AbortController()

    departmentsService
      .headCandidates(token, undefined, controller.signal)
      .then((response) =>
        setState({ candidates: response.data, isLoading: false, error: null })
      )
      .catch((error) => {
        if (controller.signal.aborted) return

        setState({ candidates: [], isLoading: false, error })
      })

    return () => controller.abort()
  }, [enabled, token])

  return state
}

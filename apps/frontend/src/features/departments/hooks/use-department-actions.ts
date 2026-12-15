"use client"

import { useCallback } from "react"

import { useAuthSession } from "@/features/auth"
import { useAction } from "@/hooks/use-action"
import { ApiError } from "@/lib/api-client"

import { departmentsService } from "../services/departments-service"
import type { DepartmentPayload } from "../types"

function useToken() {
  const { session } = useAuthSession()
  const token = session?.token.access_token ?? null

  return useCallback(() => {
    if (!token) throw new ApiError("", 401, [], "unknown")
    return token
  }, [token])
}

/** Create or update a department (update when `id` is given). */
export function useSaveDepartment() {
  const getToken = useToken()

  const save = useCallback(
    (payload: DepartmentPayload, id?: string) =>
      id
        ? departmentsService.update(getToken(), id, payload)
        : departmentsService.create(getToken(), payload),
    [getToken]
  )

  return useAction(save)
}

export function useDeleteDepartment() {
  const getToken = useToken()

  const remove = useCallback(
    (id: string) => departmentsService.remove(getToken(), id),
    [getToken]
  )

  return useAction(remove)
}

/** Activates an inactive department or deactivates an active one. */
export function useToggleDepartmentStatus() {
  const getToken = useToken()

  const toggle = useCallback(
    (id: string, activate: boolean) =>
      activate
        ? departmentsService.activate(getToken(), id)
        : departmentsService.deactivate(getToken(), id),
    [getToken]
  )

  return useAction(toggle)
}

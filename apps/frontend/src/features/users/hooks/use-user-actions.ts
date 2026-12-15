"use client"

import { useCallback } from "react"

import { useAccessToken } from "@/hooks/use-access-token"
import { useAction } from "@/hooks/use-action"
import { ApiError } from "@/lib/api-client"

import { usersService } from "../services/users-service"
import type { CreateUserPayload, UpdateUserPayload } from "../types"

function useTokenGetter() {
  const token = useAccessToken()

  return useCallback(() => {
    if (!token) throw new ApiError("", 401, [], "unknown")
    return token
  }, [token])
}

export function useCreateUser() {
  const getToken = useTokenGetter()

  const create = useCallback(
    (payload: CreateUserPayload) => usersService.create(getToken(), payload),
    [getToken]
  )

  return useAction(create)
}

export function useUpdateUser() {
  const getToken = useTokenGetter()

  const update = useCallback(
    (id: string, payload: UpdateUserPayload) =>
      usersService.update(getToken(), id, payload),
    [getToken]
  )

  return useAction(update)
}

export function useDeleteUser() {
  const getToken = useTokenGetter()

  const remove = useCallback(
    (id: string) => usersService.remove(getToken(), id),
    [getToken]
  )

  return useAction(remove)
}

/** Re-sends the "create your password" email to a user who has not signed in yet. */
export function useResendInvitation() {
  const getToken = useTokenGetter()

  const resend = useCallback(
    (id: string) => usersService.resendInvitation(getToken(), id),
    [getToken]
  )

  return useAction(resend)
}

/** Activates an inactive user or deactivates an active one. */
export function useToggleUserStatus() {
  const getToken = useTokenGetter()

  const toggle = useCallback(
    (id: string, activate: boolean) =>
      activate
        ? usersService.activate(getToken(), id)
        : usersService.deactivate(getToken(), id),
    [getToken]
  )

  return useAction(toggle)
}

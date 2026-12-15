"use client"

import { useCallback } from "react"

import { useAccessToken } from "@/hooks/use-access-token"
import { useAction } from "@/hooks/use-action"
import { ApiError } from "@/lib/api-client"
import { useResource } from "@/hooks/use-resource"

import { slaService } from "../services/sla-service"
import type { SlaSettings, SlaTargetPayload } from "../types"

function useRequiredToken() {
  const token = useAccessToken()

  return useCallback(() => {
    if (!token) throw new ApiError("", 401, [], "unknown")
    return token
  }, [token])
}

/** Settings, holidays and targets of the SLA, loaded once the user is signed in. */
export function useSlaConfig() {
  const token = useAccessToken()
  const key = token ? "sla:config" : null

  const settings = useResource(key && "sla:settings", async (signal) => {
    const response = await slaService.settings(token!, signal)

    return response.data
  })
  const holidays = useResource(key && "sla:holidays", async (signal) => {
    const response = await slaService.holidays(token!, signal)

    return response.data
  })
  const targets = useResource(key && "sla:targets", async (signal) => {
    const response = await slaService.targets(token!, signal)

    return response.data
  })

  return { settings, holidays, targets }
}

export function useUpdateSlaSettings() {
  const getToken = useRequiredToken()
  const update = useCallback(
    (payload: Partial<SlaSettings>) =>
      slaService.updateSettings(getToken(), payload),
    [getToken]
  )

  return useAction(update)
}

export function useUpdateSlaTargets() {
  const getToken = useRequiredToken()
  const update = useCallback(
    (targets: SlaTargetPayload[]) =>
      slaService.updateTargets(getToken(), targets),
    [getToken]
  )

  return useAction(update)
}

export function useCreateSlaHoliday() {
  const getToken = useRequiredToken()
  const create = useCallback(
    (payload: { day: string; name: string }) =>
      slaService.createHoliday(getToken(), payload),
    [getToken]
  )

  return useAction(create)
}

export function useDeleteSlaHoliday() {
  const getToken = useRequiredToken()
  const remove = useCallback(
    (id: string) => slaService.deleteHoliday(getToken(), id),
    [getToken]
  )

  return useAction(remove)
}

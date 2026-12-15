"use client"

import { useResource } from "@/hooks/use-resource"

import { analyticsService } from "../services/analytics-service"
import type { AnalyticsRange } from "../types"

/** The response times (SLA) of the requests the user may see; reloads when the range changes. */
export function useSlaOverview(token: string | null, range: AnalyticsRange) {
  const overview = useResource(
    token ? `sla:overview:${range}` : null,
    async (signal) => {
      const response = await analyticsService.slaOverview(token!, range, signal)

      return response.data
    }
  )

  return {
    sla: overview.data,
    isLoading: overview.isLoading,
    error: overview.error,
    reload: overview.reload,
  }
}

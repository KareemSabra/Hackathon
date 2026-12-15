"use client"

import { useResource } from "@/hooks/use-resource"

import { analyticsService } from "../services/analytics-service"
import type { AnalyticsRange } from "../types"

/** The dashboard numbers for a time range; reloads when the range changes. */
export function useAnalytics(token: string | null, range: AnalyticsRange) {
  const overview = useResource(token ? `analytics:${range}` : null, async (signal) => {
    const response = await analyticsService.overview(token!, range, signal)

    return response.data
  })

  return {
    overview: overview.data,
    isLoading: overview.isLoading,
    error: overview.error,
    reload: overview.reload,
  }
}

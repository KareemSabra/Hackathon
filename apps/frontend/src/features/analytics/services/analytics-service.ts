import { apiRequest } from "@/lib/api-client"
import { toQuery } from "@/lib/query-string"

import type { AnalyticsOverview, AnalyticsRange, SlaAnalytics } from "../types"

export const analyticsService = {
  overview: (token: string, range: AnalyticsRange, signal?: AbortSignal) =>
    apiRequest<{ data: AnalyticsOverview }>(
      `/analytics/overview${toQuery({ range })}`,
      { token, signal }
    ),

  /** Response times alone, for the SLA page (super admins and department heads). */
  slaOverview: (token: string, range: AnalyticsRange, signal?: AbortSignal) =>
    apiRequest<{ data: SlaAnalytics }>(`/sla/overview${toQuery({ range })}`, {
      token,
      signal,
    }),
}

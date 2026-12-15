import { apiRequest } from "@/lib/api-client"
import { toQuery } from "@/lib/query-string"

import type { AnalyticsOverview, AnalyticsRange } from "../types"

export const analyticsService = {
  overview: (token: string, range: AnalyticsRange, signal?: AbortSignal) =>
    apiRequest<{ data: AnalyticsOverview }>(
      `/analytics/overview${toQuery({ range })}`,
      { token, signal }
    ),
}

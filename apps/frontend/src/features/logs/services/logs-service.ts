import { apiRequest } from "@/lib/api-client"
import { toQuery } from "@/lib/query-string"
import type { Paginated } from "@/types/api"

import type { AuditLog, AuditLogDetails, LogsListParams } from "../types"

export const logsService = {
  list: (token: string, params: LogsListParams = {}, signal?: AbortSignal) =>
    apiRequest<Paginated<AuditLog>>(`/logs${toQuery(params)}`, { token, signal }),

  show: (token: string, id: string, signal?: AbortSignal) =>
    apiRequest<AuditLogDetails>(`/logs/${id}`, { token, signal }),
}

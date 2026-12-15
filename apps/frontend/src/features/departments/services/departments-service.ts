import { apiRequest } from "@/lib/api-client"

import type {
  DepartmentPayload,
  DepartmentResponse,
  DepartmentsListParams,
  DepartmentsListResponse,
  HeadCandidatesResponse,
  MessageResponse,
} from "../types"

function toQuery(params: Record<string, string | number | boolean | undefined>) {
  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue
    search.set(key, String(value))
  }

  const query = search.toString()
  return query ? `?${query}` : ""
}

/** Every dashboard departments endpoint requires the bearer token of the signed-in user. */
export const departmentsService = {
  list: (token: string, params: DepartmentsListParams = {}, signal?: AbortSignal) =>
    apiRequest<DepartmentsListResponse>(`/departments${toQuery(params)}`, {
      token,
      signal,
    }),

  show: (token: string, id: string, signal?: AbortSignal) =>
    apiRequest<DepartmentResponse>(`/departments/${id}`, { token, signal }),

  create: (token: string, payload: DepartmentPayload) =>
    apiRequest<DepartmentResponse>("/departments", {
      method: "POST",
      body: payload,
      token,
    }),

  update: (token: string, id: string, payload: Partial<DepartmentPayload>) =>
    apiRequest<DepartmentResponse>(`/departments/${id}`, {
      method: "PUT",
      body: payload,
      token,
    }),

  remove: (token: string, id: string) =>
    apiRequest<MessageResponse>(`/departments/${id}`, {
      method: "DELETE",
      token,
    }),

  activate: (token: string, id: string) =>
    apiRequest<MessageResponse>(`/departments/${id}/activate`, {
      method: "POST",
      token,
    }),

  deactivate: (token: string, id: string) =>
    apiRequest<MessageResponse>(`/departments/${id}/deactivate`, {
      method: "POST",
      token,
    }),

  /** Users that can be assigned as department head. */
  headCandidates: (token: string, search?: string, signal?: AbortSignal) =>
    apiRequest<HeadCandidatesResponse>(
      `/users${toQuery({ per_page: 100, search, sort_by: "full_name", order_by: "asc" })}`,
      { token, signal }
    ),
}

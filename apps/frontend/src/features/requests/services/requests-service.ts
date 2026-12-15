import { apiRequest } from "@/lib/api-client"

import type {
  BoardColumn,
  CommentKind,
  DecisionPayload,
  MovePayload,
  MutationResponse,
  Paginated,
  RequestBrief,
  RequestComment,
  RequestDetails,
  RequestFilters,
  RequestPayload,
  RequestStatus,
  StatusHistoryEntry,
  SubmissionContext,
  UploadedAttachment,
} from "../types"

function query(params: Record<string, string | number | boolean | undefined>) {
  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value))
  }

  const text = search.toString()

  return text ? `?${text}` : ""
}

export const requestsService = {
  board: (
    token: string,
    filters: RequestFilters,
    perColumn: number,
    signal?: AbortSignal
  ) =>
    apiRequest<{ data: BoardColumn[] }>(
      `/requests/board${query({ ...filters, per_column: perColumn })}`,
      { token, signal }
    ),

  /** One page of a column (load more), or the user's drafts. */
  list: (
    token: string,
    params: RequestFilters & {
      status?: RequestStatus
      is_draft?: boolean
      page?: number
      per_page?: number
    },
    signal?: AbortSignal
  ) =>
    apiRequest<Paginated<RequestBrief>>(`/requests${query(params)}`, {
      token,
      signal,
    }),

  get: (token: string, id: string, signal?: AbortSignal) =>
    apiRequest<RequestDetails>(`/requests/${id}`, { token, signal }),

  context: (token: string, signal?: AbortSignal) =>
    apiRequest<SubmissionContext>("/requests/context", { token, signal }),

  create: (token: string, payload: RequestPayload) =>
    apiRequest<MutationResponse<RequestDetails>>("/requests", {
      method: "POST",
      body: payload,
      token,
    }),

  update: (token: string, id: string, payload: RequestPayload) =>
    apiRequest<MutationResponse<RequestDetails>>(`/requests/${id}`, {
      method: "PUT",
      body: payload,
      token,
    }),

  remove: (token: string, id: string) =>
    apiRequest<{ message: string }>(`/requests/${id}`, {
      method: "DELETE",
      token,
    }),

  move: (token: string, id: string, payload: MovePayload) =>
    apiRequest<MutationResponse<RequestDetails>>(`/requests/${id}/move`, {
      method: "POST",
      body: payload,
      token,
    }),

  hodDecision: (token: string, id: string, payload: DecisionPayload) =>
    apiRequest<MutationResponse<RequestDetails>>(
      `/requests/${id}/hod-decision`,
      { method: "POST", body: payload, token }
    ),

  techDecision: (token: string, id: string, payload: DecisionPayload) =>
    apiRequest<MutationResponse<RequestDetails>>(
      `/requests/${id}/tech-decision`,
      { method: "POST", body: payload, token }
    ),

  history: (token: string, id: string, signal?: AbortSignal) =>
    apiRequest<{ data: StatusHistoryEntry[] }>(`/requests/${id}/history`, {
      token,
      signal,
    }),

  comments: (token: string, id: string, signal?: AbortSignal) =>
    apiRequest<Paginated<RequestComment>>(
      `/requests/${id}/comments?per_page=100`,
      { token, signal }
    ),

  addComment: (
    token: string,
    id: string,
    payload: { body: string; kind: CommentKind }
  ) =>
    apiRequest<MutationResponse<RequestComment>>(`/requests/${id}/comments`, {
      method: "POST",
      body: payload,
      token,
    }),

  updateComment: (
    token: string,
    id: string,
    commentId: string,
    payload: { body: string }
  ) =>
    apiRequest<MutationResponse<RequestComment>>(
      `/requests/${id}/comments/${commentId}`,
      { method: "PUT", body: payload, token }
    ),

  deleteComment: (token: string, id: string, commentId: string) =>
    apiRequest<{ message: string }>(`/requests/${id}/comments/${commentId}`, {
      method: "DELETE",
      token,
    }),

  /** Uploads a file; link it to a request by sending the returned id as `evidence_ids` / `supporting_ids`. */
  upload: (
    token: string,
    file: File,
    referenceType: "request_evidence" | "request_supporting"
  ) => {
    const form = new FormData()
    form.set("file", file)
    form.set("reference_type", referenceType)

    return apiRequest<UploadedAttachment>("/attachments", {
      method: "POST",
      body: form,
      token,
    })
  },
}

import { apiRequest } from "@/lib/api-client"
import { toQuery } from "@/lib/query-string"
import type { MessageResponse, Paginated } from "@/types/api"

import type {
  CreateUserPayload,
  UpdateUserPayload,
  UpsertedUser,
  User,
  UsersListParams,
} from "../types"

/** Every dashboard users endpoint requires the bearer token of the signed-in user. */
export const usersService = {
  list: (token: string, params: UsersListParams = {}, signal?: AbortSignal) =>
    apiRequest<Paginated<User>>(`/users${toQuery(params)}`, { token, signal }),

  show: (token: string, id: string, signal?: AbortSignal) =>
    apiRequest<User>(`/users/${id}`, { token, signal }),

  create: (token: string, payload: CreateUserPayload) =>
    apiRequest<UpsertedUser>("/users", { method: "POST", body: payload, token }),

  update: (token: string, id: string, payload: UpdateUserPayload) =>
    apiRequest<UpsertedUser>(`/users/${id}`, {
      method: "PUT",
      body: payload,
      token,
    }),

  remove: (token: string, id: string) =>
    apiRequest<MessageResponse>(`/users/${id}`, { method: "DELETE", token }),

  activate: (token: string, id: string) =>
    apiRequest<MessageResponse>(`/users/${id}/activate`, {
      method: "POST",
      token,
    }),

  /** Emails the user a new link to create their password. */
  resendInvitation: (token: string, id: string) =>
    apiRequest<MessageResponse>(`/users/${id}/resend_invitation`, {
      method: "POST",
      token,
    }),

  deactivate: (token: string, id: string) =>
    apiRequest<MessageResponse>(`/users/${id}/deactivate`, {
      method: "POST",
      token,
    }),
}

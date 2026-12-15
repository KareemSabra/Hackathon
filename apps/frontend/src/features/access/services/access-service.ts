import { apiRequest } from "@/lib/api-client"

import type { AccessOverview, MyAccess, UpdateLevelPayload } from "../types"

export const accessService = {
  /** The signed-in user's access level. */
  me: (token: string, signal?: AbortSignal) =>
    apiRequest<{ data: MyAccess }>("/access/me", { token, signal }),

  /** Users per level and every department's heads (super admin only). */
  overview: (token: string, signal?: AbortSignal) =>
    apiRequest<{ data: AccessOverview }>("/access/overview", { token, signal }),

  /** Changes a user's level (super admin only). */
  updateLevel: (token: string, userId: string, payload: UpdateLevelPayload) =>
    apiRequest<{ message: string }>(`/access/users/${userId}`, {
      method: "PUT",
      body: payload,
      token,
    }),
}

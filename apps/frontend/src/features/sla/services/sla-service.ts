import { apiRequest } from "@/lib/api-client"

import type {
  SlaHoliday,
  SlaMessage,
  SlaSettings,
  SlaTarget,
  SlaTargetPayload,
} from "../types"

/** Every SLA settings endpoint is for full access roles (Super Admin) only. */
export const slaService = {
  settings: (token: string, signal?: AbortSignal) =>
    apiRequest<{ data: SlaSettings }>("/sla/settings", { token, signal }),

  updateSettings: (token: string, payload: Partial<SlaSettings>) =>
    apiRequest<SlaMessage<SlaSettings>>("/sla/settings", {
      method: "PUT",
      body: payload,
      token,
    }),

  holidays: (token: string, signal?: AbortSignal) =>
    apiRequest<{ data: SlaHoliday[] }>("/sla/holidays", { token, signal }),

  createHoliday: (token: string, payload: { day: string; name: string }) =>
    apiRequest<SlaMessage<SlaHoliday>>("/sla/holidays", {
      method: "POST",
      body: payload,
      token,
    }),

  deleteHoliday: (token: string, id: string) =>
    apiRequest<{ message: string }>(`/sla/holidays/${id}`, {
      method: "DELETE",
      token,
    }),

  targets: (token: string, signal?: AbortSignal) =>
    apiRequest<{ data: SlaTarget[] }>("/sla/targets", { token, signal }),

  updateTargets: (token: string, targets: SlaTargetPayload[]) =>
    apiRequest<SlaMessage<SlaTarget[]>>("/sla/targets", {
      method: "PUT",
      body: { targets },
      token,
    }),
}

import { apiRequest } from "@/lib/api-client"

import type {
  DepartmentsResponse,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
  SetPasswordPayload,
  SetPasswordResponse,
  VerifyLinkPayload,
  VerifyLinkResponse,
} from "../types"

export const authService = {
  getDepartments: (signal?: AbortSignal) =>
    apiRequest<DepartmentsResponse>("/auth/departments", { signal }),

  /** Sends (or re-sends) the verification link to the company email. */
  register: (payload: RegisterPayload) =>
    apiRequest<RegisterResponse>("/auth/register", {
      method: "POST",
      body: payload,
    }),

  /** Checks the link token without consuming it. */
  verifyLink: (payload: VerifyLinkPayload, signal?: AbortSignal) =>
    apiRequest<VerifyLinkResponse>("/auth/verify_link", {
      method: "POST",
      body: payload,
      signal,
    }),

  /** Creates the password from the verification link and logs the user in. */
  setPassword: (payload: SetPasswordPayload) =>
    apiRequest<SetPasswordResponse>("/auth/set_password", {
      method: "POST",
      body: payload,
    }),

  login: (payload: LoginPayload) =>
    apiRequest<LoginResponse>("/auth/login", {
      method: "POST",
      body: payload,
    }),

  logout: (token: string) =>
    apiRequest<{ message: string }>("/auth/logout", {
      method: "POST",
      token,
    }),
}

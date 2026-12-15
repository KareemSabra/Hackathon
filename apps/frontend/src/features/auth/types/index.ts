export type Department = {
  id: string
  name: string
}

export type AuthUser = {
  id: string
  full_name: string
  email: string
  is_verified: boolean
  is_active: boolean
  department: Department | null
  /** Head of department of at least one department (can see their team's requests). */
  is_hod?: boolean
  /** Head of Technology (approves or declines requests waiting for tech review). */
  is_tech_head?: boolean
  /** Technology staff (not the head): they only see requests in the technology statuses. */
  is_tech?: boolean
}

export type AuthToken = {
  type: string
  access_token: string
  expires_at: string
  expires_in: number
}

export type AuthSession = {
  user: AuthUser
  token: AuthToken
}

// Requests
export type RegisterPayload = {
  department_id: string
  email: string
}

export type VerifyLinkPayload = {
  token: string
}

export type SetPasswordPayload = {
  token: string
  password: string
  password_confirmation: string
}

export type ForgotPasswordPayload = {
  email: string
}

export type ResetPasswordPayload = SetPasswordPayload

export type LoginPayload = {
  identifier: string
  password: string
  remember_me?: boolean
}

// Responses
export type DepartmentsResponse = {
  data: Department[]
}

export type RegisterResponse = {
  message: string
  email: string
}

export type VerifyLinkResponse = {
  message: string
  email: string
  department: Department | null
}

export type SetPasswordResponse = AuthSession & {
  message: string
}

export type ForgotPasswordResponse = {
  message: string
  email: string
}

export type VerifyResetLinkResponse = {
  message: string
  email: string
}

export type ResetPasswordResponse = AuthSession & {
  message: string
}

export type LoginResponse = AuthSession

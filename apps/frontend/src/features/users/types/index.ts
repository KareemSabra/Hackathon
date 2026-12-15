// Shapes mirror the backend `UsersSerializer` and `UsersValidator` (dashboard).
import type { AccessLevel } from "@/features/access"
import type { SortDirection } from "@/types/api"

export type Gender = "male" | "female"

export type LocalizedEnum = {
  id: string
  title: string
}

export type UserRole = {
  id: string
  title: string
  is_active: boolean
  has_full_access: boolean
}

export type UserDepartment = {
  id: string
  name: string
}

export type UserAvatar = {
  id: string
  url?: string
  [key: string]: unknown
}

/** `GET /users` (brief) and `GET /users/:id` (full) have the same fields. */
export type User = {
  id: string
  full_name: string
  email: string
  username: string | null
  phone: string | null
  avatar: UserAvatar | null
  gender: LocalizedEnum | null
  is_verified: boolean
  is_active: boolean
  require_verification: boolean
  role: UserRole | null
  job_title: string | null
  department: UserDepartment | null
  /** super_admin, department_head or user (see the access feature). */
  access_level: AccessLevel
  is_hod: boolean
  head_department_ids: string[]
  created_at: string
  updated_at: string
  is_editable: boolean
  is_deletable: boolean
  can_activate: boolean
  can_deactivate: boolean
}

/** Returned by create / update. */
export type UpsertedUser = {
  id: string
  full_name: string
  email: string
  username: string | null
  phone: string | null
  gender: Gender | null
  is_verified: boolean
  is_active: boolean
  role_id: string | null
  department_id: string | null
  job_title: string | null
  created_at: string
  updated_at: string
  /** Create only: whether the "create your password" email went out. */
  invitation_sent?: boolean
}

// Requests
export type UsersListParams = {
  page?: number
  per_page?: number
  search?: string
  is_active?: boolean
  is_verified?: boolean
  department_id?: string
  /** Comma separated role ids. */
  role_ids?: string
  access_level?: AccessLevel
  from_date?: string
  to_date?: string
  sort_by?: "full_name" | "email" | "created_at" | "updated_at"
  order_by?: SortDirection
}

export type CreateUserPayload = {
  full_name: string
  email: string
  phone: string
  gender: Gender
  /** true = the full-access (super admin) role, false = no role. */
  is_super_admin?: boolean
  department_id?: string | null
  is_active?: boolean
}

/** The password is never set by an admin: users create it from the emailed link. */
export type UpdateUserPayload = Partial<CreateUserPayload>

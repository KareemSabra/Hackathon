// Shapes mirror the backend `UsersSerializer` and `UsersValidator` (dashboard).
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
  from_date?: string
  to_date?: string
  sort_by?: "full_name" | "email" | "created_at" | "updated_at"
  order_by?: SortDirection
}

export type CreateUserPayload = {
  full_name: string
  email: string
  phone: string
  password: string
  gender: Gender
  /** true = the full-access (super admin) role, false = no role. */
  is_super_admin?: boolean
  department_id?: string | null
  is_active?: boolean
}

export type UpdateUserPayload = Partial<Omit<CreateUserPayload, "password">> & {
  /** Leave out (or null) to keep the current password. */
  password?: string | null
}

/** Minimal role shape for the role picker (from `GET /roles`). */
export type RoleOption = {
  id: string
  title: string
  is_active: boolean
}

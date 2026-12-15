// Shapes mirror the backend `AccessController` (dashboard `/access`).

/** super_admin sees and edits everything; department_head sees its departments; user sees only its own data. */
export type AccessLevel = "super_admin" | "department_head" | "user"

export const ACCESS_LEVELS: AccessLevel[] = ["super_admin", "department_head", "user"]

export type MyAccess = {
  user_id: string
  level: AccessLevel
  is_super_admin: boolean
  is_department_head: boolean
  department_id: string | null
  headed_department_ids: string[]
}

export type DepartmentHeadsSummary = {
  id: string
  name: string
  is_active: boolean
  heads: { id: string; full_name: string; email: string }[]
}

export type AccessOverview = {
  counts: Record<AccessLevel, number>
  departments: DepartmentHeadsSummary[]
}

export type UpdateLevelPayload = {
  level: AccessLevel
  /** Required for department heads; optional for super admins (kept when omitted). */
  head_department_ids?: string[]
}

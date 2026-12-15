// Shapes mirror the backend `DepartmentsSerializer` and `DepartmentsValidator` (dashboard).

export type DepartmentHead = {
  id: string
  full_name: string
  email: string
}

export type Department = {
  id: string
  name: string
  /** A department can have several heads (from `department_heads`). */
  heads: DepartmentHead[]
  created_at: string
  updated_at: string
}

export type PaginationMeta = {
  total: number
  page: number
  per_page: number
  first_page: number | null
  last_page: number | null
  next_page: number | null
  previous_page: number | null
}

export type SortDirection = "asc" | "desc"

// Requests
export type DepartmentsListParams = {
  page?: number
  per_page?: number
  search?: string
  sort_by?: "name" | "created_at" | "updated_at"
  order_by?: SortDirection
  /** Departments with / without at least one head. */
  head?: "with" | "without"
}

export type DepartmentPayload = {
  name: string
  /** The department heads; omit to keep the current ones, [] to remove them all. */
  head_ids?: string[]
}

// Responses
export type DepartmentsListResponse = {
  meta: PaginationMeta
  data: Department[]
}

export type DepartmentResponse = Department

export type MessageResponse = {
  message: string
}

/** Minimal user shape used to pick a department head (from `GET /users`). */
export type HeadCandidate = {
  id: string
  full_name: string
  email: string
}

export type HeadCandidatesResponse = {
  meta: PaginationMeta
  data: HeadCandidate[]
}

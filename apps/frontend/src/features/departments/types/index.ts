// Shapes mirror the backend `DepartmentsSerializer` and `DepartmentsValidator` (dashboard).

export type DepartmentHead = {
  id: string
  full_name: string
  email: string
}

export type Department = {
  id: string
  name: string
  is_active: boolean
  head_id: string | null
  head: DepartmentHead | null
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
  is_active?: boolean
  sort_by?: "name" | "created_at" | "updated_at" | "is_active"
  order_by?: SortDirection
}

export type DepartmentPayload = {
  name: string
  is_active?: boolean
  head_id?: string | null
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

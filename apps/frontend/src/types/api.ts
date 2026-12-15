/** Pagination block returned by every paginated backend list endpoint. */
export type PaginationMeta = {
  total: number
  page: number
  per_page: number
  first_page: number | null
  last_page: number | null
  next_page: number | null
  previous_page: number | null
}

export type Paginated<T> = {
  meta: PaginationMeta
  data: T[]
}

export type MessageResponse = {
  message: string
}

export type SortDirection = "asc" | "desc"

import type { SortDirection } from "@/types/api"

export type LocalizedEnum = {
  id: string
  title: string
}

export type AuditActor = {
  id: string
  full_name: string
  email: string
}

export type AuditChangeValue = string | number | boolean | null

export type AuditChange = {
  field: string
  from: AuditChangeValue
  to: AuditChangeValue
}

/** The changed record: its id, current name and the request to open (if any). */
export type AuditRecord = {
  id: string | null
  label: string | null
  request_id: string | null
}

/** `GET /logs` row. */
export type AuditLog = {
  id: string
  reference_id: string | null
  reference_type: LocalizedEnum | null
  user: AuditActor | null
  action: LocalizedEnum | null
  /** Name saved with the log (kept after the record is renamed or deleted). */
  subject: string | null
  record: AuditRecord
  field: string | null
  created_at: string
  updated_at: string | null
}

/** `GET /logs/:id` adds the field-level diff. */
export type AuditLogDetails = AuditLog & {
  changes: AuditChange[]
}

export type LogsListParams = {
  page?: number
  per_page?: number
  search?: string
  reference_type?: string
  action?: string
  sort_by?: string
  order_by?: SortDirection
}

export const LOG_ACTIONS = [
  "create",
  "update",
  "delete",
  "assign",
  "activate",
  "deactivate",
  "close",
  "reopen",
] as const

export const LOG_REFERENCE_TYPES = [
  "user",
  "role",
  "role_permission",
  "department",
  "request",
  "request_comment",
] as const

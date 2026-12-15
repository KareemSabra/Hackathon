import type {
  AFFECTED_DEPARTMENTS,
  AFFECTED_SCOPES,
  BUSINESS_IMPACTS,
  DEVICE_BROWSERS,
  ISSUE_FREQUENCIES,
  REQUEST_MODULES,
  REQUEST_STATUSES,
  REQUEST_TYPES,
  WORKAROUND_ANSWERS,
} from "../constants"

import type { SlaClock, SlaFilter, SlaSummary } from "@/features/sla"

export type RequestStatus = (typeof REQUEST_STATUSES)[number]
export type RequestType = (typeof REQUEST_TYPES)[number]
export type RequestModule = (typeof REQUEST_MODULES)[number]
export type BusinessImpact = (typeof BUSINESS_IMPACTS)[number]
export type IssueFrequency = (typeof ISSUE_FREQUENCIES)[number]
export type AffectedScope = (typeof AFFECTED_SCOPES)[number]
export type DeviceBrowser = (typeof DEVICE_BROWSERS)[number]
export type WorkaroundAnswer = (typeof WORKAROUND_ANSWERS)[number]
export type AffectedDepartment = (typeof AFFECTED_DEPARTMENTS)[number]

/** Localized enum value as sent by the backend. */
export type Option<T extends string = string> = { id: T; title: string }

export type Person = {
  id: string
  full_name: string
  email: string
  department: { id: string; name: string } | null
}

export type RequestFile = {
  id: string
  original_file_name: string
  file_name: string
  file_type: string
  file_size: number
  file_url: string
  content_type: string
}

/** A card on the board / row of a list. */
export type RequestBrief = {
  id: string
  code: string | null
  type: Option<RequestType>
  status: Option<RequestStatus>
  title: string | null
  module: Option<RequestModule> | null
  module_other: string | null
  business_impact: Option<BusinessImpact> | null
  requester: Person | null
  department: { id: string; name: string } | null
  current_owner: Option | null
  /** Statuses a technology person can move this request to (empty for everyone else). */
  move_targets: Option<RequestStatus>[]
  /** The most urgent running response time; `null` when none is running. */
  sla: SlaSummary | null
  is_draft: boolean
  is_expedited: boolean
  submitted_at: string | null
  created_at: string
  updated_at: string | null
}

export type RequestDetails = RequestBrief & {
  related_record_id: string | null
  approving_hod: Person | null
  // Defect
  affected_screen?: string | null
  steps_to_reproduce?: string | null
  actual_result?: string | null
  expected_result?: string | null
  issue_frequency?: Option<IssueFrequency> | null
  affected_scope?: Option<AffectedScope> | null
  has_workaround?: Option<WorkaroundAnswer> | null
  workaround_description?: string | null
  device_browser?: Option<DeviceBrowser> | null
  additional_notes?: string | null
  // Feature
  current_process?: string | null
  requested_functionality?: string | null
  expected_outcome?: string | null
  affected_departments?: (Option<AffectedDepartment> | null)[]
  preferred_delivery_date?: string | null
  deadline_reason?: string | null
  additional_details?: string | null
  evidence: (RequestFile | null)[]
  supporting_files: (RequestFile | null)[]
  can_edit: boolean
  can_delete: boolean
  can_comment: boolean
  is_owner: boolean
  /** The user is the request's HOD and it waits for their approval. */
  can_hod_decide: boolean
  /** The user is the Head of Technology and the request waits for tech review. */
  can_tech_decide: boolean
  hod_decision: RequestDecision | null
  tech_decision: RequestDecision | null
  /** Every response time the user may see, one entry per attempt. */
  sla_clocks: SlaClock[]
  sla_time_zone: string | null
  /** Length of a business day in minutes. */
  sla_day_minutes: number | null
}

/** Body of the move endpoint; a reason is required to go back or to decline. */
export type MovePayload = { status: RequestStatus; reason?: string }

export type DecisionOutcome = "approved" | "rejected" | "declined"

/** Who decided at a stage, when and why (taken from the status history). */
export type RequestDecision = {
  outcome: DecisionOutcome
  decided_by: { id: string; full_name: string } | null
  decided_at: string
  reason: string | null
}

/** Body of the HOD (`reject`) and Head of Technology (`decline`) decisions; a reason is required to say no. */
export type DecisionPayload =
  | { decision: "approve"; reason?: string }
  | { decision: "reject" | "decline"; reason: string }

export type BoardColumn = {
  status: Option<RequestStatus>
  count: number
  has_more: boolean
  items: RequestBrief[]
}

export type PageMeta = {
  page: number
  per_page: number
  total: number
  next_page: number | null
}

export type Paginated<T> = { meta: PageMeta; data: T[] }

export type RequestScope = "mine" | "team"

export type RequestFilters = {
  search?: string
  type?: RequestType
  module?: RequestModule
  business_impact?: BusinessImpact
  scope?: RequestScope
  sla?: SlaFilter
}

export type StatusHistoryEntry = {
  id: string
  from_status: Option<RequestStatus> | null
  to_status: Option<RequestStatus>
  changed_by: { id: string; full_name: string } | null
  reason: string | null
  created_at: string
}

export type CommentKind = "comment" | "feedback"

export type RequestComment = {
  id: string
  request_id: string
  kind: Option<CommentKind>
  body: string
  author: { id: string; full_name: string; department: { id: string; name: string } | null } | null
  is_edited: boolean
  edited_at: string | null
  can_edit: boolean
  can_delete: boolean
  created_at: string
}

export type SubmissionContext = {
  requester: { id: string; full_name: string; email: string }
  department: { id: string; name: string } | null
  approving_hod: { id: string; full_name: string; email: string } | null
}

export type UploadedAttachment = {
  id: string
  original_file_name: string
  file_size: number
  file_url: string
  content_type: string
}

/** Body of create / update; mirrors the backend validator. */
export type RequestPayload = {
  type: RequestType
  save_as_draft?: boolean
  module?: RequestModule
  module_other?: string
  title?: string
  business_impact?: BusinessImpact
  related_record_id?: string
  affected_screen?: string
  steps_to_reproduce?: string
  actual_result?: string
  expected_result?: string
  issue_frequency?: IssueFrequency
  affected_scope?: AffectedScope
  has_workaround?: WorkaroundAnswer
  workaround_description?: string
  device_browser?: DeviceBrowser
  additional_notes?: string
  evidence_ids?: string[]
  current_process?: string
  requested_functionality?: string
  expected_outcome?: string
  affected_departments?: AffectedDepartment[]
  preferred_delivery_date?: string
  deadline_reason?: string
  additional_details?: string
  supporting_ids?: string[]
}

export type MutationResponse<T> = { message: string; data: T }

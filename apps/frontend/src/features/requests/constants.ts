/** Board columns, in the order of the PDF (section 3). */
export const REQUEST_STATUSES = [
  "pending_hod_approval",
  "hod_rejection",
  "pending_tech_review",
  "under_assessment",
  "planned",
  "in_progress",
  "testing",
  "pending_uat",
  "ready_for_release",
  "released",
  "closed",
  "declined_deferred",
  // Shown instead of the technology statuses to people outside technology
  "with_tech_team",
] as const

export const REQUEST_TYPES = ["defect", "feature"] as const

export const REQUEST_MODULES = [
  "sales_customers",
  "purchasing_suppliers",
  "inventory_warehousing",
  "logistics_dispatching",
  "catalog_master_data",
  "worker_app",
  "courier_app",
  "other",
] as const

export const BUSINESS_IMPACTS = ["critical", "high", "medium", "low"] as const

export const ISSUE_FREQUENCIES = [
  "every_time",
  "often",
  "sometimes",
  "once",
  "not_sure",
] as const

export const AFFECTED_SCOPES = [
  "only_me",
  "my_team",
  "multiple_departments",
  "all_users",
  "not_sure",
] as const

export const DEVICE_BROWSERS = [
  "chrome",
  "safari",
  "edge",
  "iphone",
  "android",
  "firefox",
] as const

export const WORKAROUND_ANSWERS = ["yes", "no", "not_sure"] as const

export const AFFECTED_DEPARTMENTS = [
  "operations",
  "commercial",
  "logistics",
  "finance",
  "other",
] as const

/** PDF 2.3 / 2.4 file rules; the backend enforces the same limits. */
export const EVIDENCE_RULES = {
  maxFiles: 5,
  maxSizeMB: 100,
  extensions: ["png", "jpg", "jpeg", "webp", "mp4", "mov"],
} as const

export const SUPPORTING_RULES = {
  maxFiles: 5,
  maxSizeMB: 100,
  extensions: [
    "png",
    "jpg",
    "jpeg",
    "webp",
    "mp4",
    "mov",
    "pdf",
    "doc",
    "docx",
    "xls",
    "xlsx",
    "csv",
    "ppt",
    "pptx",
    "txt",
  ],
} as const

export const TITLE_LENGTH = { min: 8, max: 120 } as const

/** Cards loaded per column on the board (and per "load more"). */
export const BOARD_PAGE_SIZE = 10

/** Technology statuses in delivery order; moving to an earlier one (or declining) needs a reason. */
export const TECH_STATUSES = [
  "under_assessment",
  "planned",
  "in_progress",
  "testing",
  "pending_uat",
  "ready_for_release",
  "released",
] as const

/** Moving back to an earlier technology status, or declining, must be explained. */
export function moveNeedsReason(from: string, to: string) {
  if (to === "declined_deferred") return true

  const fromIndex = (TECH_STATUSES as readonly string[]).indexOf(from)
  const toIndex = (TECH_STATUSES as readonly string[]).indexOf(to)

  return fromIndex !== -1 && toIndex !== -1 && toIndex < fromIndex
}

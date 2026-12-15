import type { useTranslations } from "next-intl"
import { z } from "zod"

import { REQUEST_TYPES, TITLE_LENGTH } from "../constants"

type T = ReturnType<typeof useTranslations<"requests.validation">>

/** A file that is already uploaded and waits to be linked to the request. */
export const uploadedFileSchema = z.object({
  id: z.string(),
  name: z.string(),
  size: z.number(),
  /** Known once uploaded; used to preview screenshots and recordings. */
  url: z.string().optional(),
  content_type: z.string().optional(),
})

export type UploadedFile = z.infer<typeof uploadedFileSchema>

const DEFECT_REQUIRED = [
  "module",
  "business_impact",
  "affected_screen",
  "steps_to_reproduce",
  "actual_result",
  "expected_result",
  "issue_frequency",
  "affected_scope",
  "device_browser",
] as const

const FEATURE_REQUIRED = [
  "module",
  "business_impact",
  "current_process",
  "requested_functionality",
  "expected_outcome",
] as const

// One flat form for both types; the type decides which fields are required.
// Choices are plain strings ("" = nothing selected) so the inputs stay controlled.
export function createRequestSchema(t: T) {
  return z
    .object({
      type: z.enum(REQUEST_TYPES),
      title: z.string(),
      module: z.string(),
      module_other: z.string(),
      business_impact: z.string(),
      related_record_id: z.string(),
      affected_screen: z.string(),
      steps_to_reproduce: z.string(),
      actual_result: z.string(),
      expected_result: z.string(),
      issue_frequency: z.string(),
      affected_scope: z.string(),
      has_workaround: z.string(),
      workaround_description: z.string(),
      device_browser: z.string(),
      additional_notes: z.string(),
      evidence: z.array(uploadedFileSchema),
      current_process: z.string(),
      requested_functionality: z.string(),
      expected_outcome: z.string(),
      affected_departments: z.array(z.string()),
      preferred_delivery_date: z.string(),
      deadline_reason: z.string(),
      additional_details: z.string(),
      supporting: z.array(uploadedFileSchema),
    })
    .superRefine((values, context) => {
      const fail = (path: keyof typeof values, message = t("required")) =>
        context.addIssue({ code: "custom", path: [path], message })

      const title = values.title.trim()

      if (title.length < TITLE_LENGTH.min || title.length > TITLE_LENGTH.max) {
        fail("title", title ? t("titleLength") : t("required"))
      }

      const required =
        values.type === "defect" ? DEFECT_REQUIRED : FEATURE_REQUIRED

      for (const field of required) {
        if (!String(values[field]).trim()) fail(field)
      }

      if (values.module === "other" && !values.module_other.trim()) {
        fail("module_other", t("moduleOtherRequired"))
      }

      if (values.type === "defect" && values.evidence.length === 0) {
        fail("evidence", t("evidenceRequired"))
      }

      if (
        values.type === "feature" &&
        values.affected_departments.length === 0
      ) {
        fail("affected_departments", t("departmentsRequired"))
      }
    })
}

export type RequestFormValues = z.infer<ReturnType<typeof createRequestSchema>>

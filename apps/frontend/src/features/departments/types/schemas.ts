import { z } from "zod"
import type { useTranslations } from "next-intl"

// A factory so the validation messages follow the active language.
type T = ReturnType<typeof useTranslations<"departments.validation">>

/** Mirrors the backend `DepartmentsValidator.create/update` rules. */
export function createDepartmentSchema(t: T) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, t("nameRequired"))
      .max(200, t("nameTooLong", { max: 200 })),
    // "" means "no head"; converted to `null` before sending.
    head_id: z.string(),
    is_active: z.boolean(),
  })
}

export type DepartmentFormValues = z.infer<
  ReturnType<typeof createDepartmentSchema>
>

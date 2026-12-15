import { z } from "zod"
import type { useTranslations } from "next-intl"

// A factory so the validation messages follow the active language.
type T = ReturnType<typeof useTranslations<"users.validation">>

const PHONE_REGEX = /^\+[1-9]\d{1,14}$/

/**
 * Mirrors the backend `UsersValidator.create/update` rules.
 * On create every required backend field is required; on edit empty fields are left unchanged.
 */
export function createUserSchema(t: T, mode: "create" | "edit") {
  const isCreate = mode === "create"

  // On edit an empty value means "keep the current one".
  const optionalOnEdit = (schema: z.ZodString) =>
    isCreate ? schema : schema.or(z.literal(""))

  return z.object({
    full_name: z
      .string()
      .trim()
      .min(2, t("fullNameMin"))
      .max(100, t("fullNameMax")),
    email: z.string().trim().email(t("emailInvalid")).max(255, t("emailInvalid")),
    phone: optionalOnEdit(
      z.string().trim().regex(PHONE_REGEX, t("phoneInvalid"))
    ),
    password: optionalOnEdit(
      z.string().min(8, t("passwordMin")).max(32, t("passwordMax"))
    ),
    gender: isCreate
      ? z.enum(["male", "female"], t("genderRequired"))
      : z.enum(["male", "female", ""]),
    is_super_admin: z.boolean(),
    // "" means "no department".
    department_id: z.string(),
    is_active: z.boolean(),
  })
}

export type UserFormValues = {
  full_name: string
  email: string
  phone: string
  password: string
  gender: "male" | "female" | ""
  is_super_admin: boolean
  department_id: string
  is_active: boolean
}

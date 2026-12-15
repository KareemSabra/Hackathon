import { z } from "zod"
import type { useTranslations } from "next-intl"

import { toEgyptNationalNumber } from "@/components/egypt-phone-input"

// A factory so the validation messages follow the active language.
type T = ReturnType<typeof useTranslations<"users.validation">>

const PHONE_REGEX = /^\+[1-9]\d{1,14}$/
/** Egyptian national number after +20: 10 digits for mobiles (1xxxxxxxxx), 9 for landlines. */
const EGYPT_NATIONAL_REGEX = /^\d{9,10}$/

/**
 * Mirrors the backend `UsersValidator.create/update` rules.
 * On create every required backend field is required; on edit empty fields are left unchanged.
 *
 * - `companyEmail`: the email field holds only the part before the fixed company domain
 *   (always on create; on edit only when the current email already uses the company domain).
 * - `egyptPhone`: the phone field holds only the number after the fixed +20
 *   (always on create; on edit unless the current phone has another country code).
 */
export function createUserSchema(
  t: T,
  mode: "create" | "edit",
  { companyEmail, egyptPhone }: { companyEmail: boolean; egyptPhone: boolean }
) {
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
    email: companyEmail
      ? z
          .string()
          .trim()
          .min(1, t("emailRequired"))
          .max(100, t("emailInvalid"))
          .regex(/^[\w.+-]+$/, t("emailLocalInvalid"))
      : z.string().trim().email(t("emailInvalid")).max(255, t("emailInvalid")),
    phone: egyptPhone
      ? z
          .string()
          // "01012345678", "+20 101 234 5678" … → "1012345678"
          .transform(toEgyptNationalNumber)
          .pipe(optionalOnEdit(z.string().regex(EGYPT_NATIONAL_REGEX, t("phoneEgyptInvalid"))))
      : optionalOnEdit(z.string().trim().regex(PHONE_REGEX, t("phoneInvalid"))),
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
  gender: "male" | "female" | ""
  is_super_admin: boolean
  department_id: string
  is_active: boolean
}

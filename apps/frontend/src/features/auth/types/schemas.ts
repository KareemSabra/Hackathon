import { z } from "zod"
import type { useTranslations } from "next-intl"

import { PASSWORD_REGEX } from "../constants"

// The schemas are factories so the validation messages follow the active language.
type T = ReturnType<typeof useTranslations<"auth.validation">>

// Only the part before the fixed company domain is typed by the user.
function companyEmailUsername(t: T) {
  return z
    .string()
    .trim()
    .min(1, t("emailRequired"))
    .regex(/^[\w.+-]+$/, t("emailInvalid"))
}

export function createRegisterSchema(t: T) {
  return z.object({
    department_id: z.string().min(1, t("departmentRequired")),
    username: companyEmailUsername(t),
  })
}

export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>

export function createForgotPasswordSchema(t: T) {
  return z.object({ username: companyEmailUsername(t) })
}

export type ForgotPasswordFormValues = z.infer<
  ReturnType<typeof createForgotPasswordSchema>
>

export function createSetPasswordSchema(t: T) {
  return z
    .object({
      password: z
        .string()
        .min(1, t("passwordRequired"))
        .regex(PASSWORD_REGEX, t("passwordInvalid")),
      password_confirmation: z.string().min(1, t("confirmRequired")),
    })
    .refine((data) => data.password === data.password_confirmation, {
      path: ["password_confirmation"],
      message: t("passwordMismatch"),
    })
}

export type SetPasswordFormValues = z.infer<
  ReturnType<typeof createSetPasswordSchema>
>

export function createLoginSchema(t: T) {
  return z.object({
    username: companyEmailUsername(t),
    password: z.string().min(1, t("loginPasswordRequired")),
  })
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>

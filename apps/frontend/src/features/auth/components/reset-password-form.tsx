"use client"

import { useMemo } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRightIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useErrorMessage } from "@/hooks/use-error-message"

import { useResetPassword } from "../hooks/use-reset-password"
import {
  createSetPasswordSchema,
  type SetPasswordFormValues,
} from "../types/schemas"

import { FormAlert } from "./form-alert"
import { radarFieldClassName, radarSubmitClassName } from "./radar-auth-layout"

/** Step 2 of the reset: choose the new password (same rules as the sign-up). */
export function ResetPasswordForm({ token }: { token: string }) {
  const t = useTranslations("auth.resetPassword")
  const tPassword = useTranslations("auth.password")
  const tValidation = useTranslations("auth.validation")
  const errorMessage = useErrorMessage()
  const { submit, isPending, error } = useResetPassword(token)
  const schema = useMemo(
    () => createSetPasswordSchema(tValidation),
    [tValidation]
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SetPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", password_confirmation: "" },
  })

  return (
    <form onSubmit={handleSubmit((values) => submit(values))} noValidate>
      <FieldGroup>
        {error ? <FormAlert>{errorMessage(error)}</FormAlert> : null}

        <Field data-invalid={!!errors.password}>
          <FieldLabel htmlFor="password" className="font-bold">
            {t("passwordLabel")}
          </FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            autoFocus
            className={radarFieldClassName}
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          <FieldDescription className="text-[13px]">
            {tPassword("hint")}
          </FieldDescription>
          <FieldError errors={[errors.password]} />
        </Field>

        <Field data-invalid={!!errors.password_confirmation}>
          <FieldLabel htmlFor="password_confirmation" className="font-bold">
            {t("confirmLabel")}
          </FieldLabel>
          <Input
            id="password_confirmation"
            type="password"
            autoComplete="new-password"
            className={radarFieldClassName}
            aria-invalid={!!errors.password_confirmation}
            {...register("password_confirmation")}
          />
          <FieldError errors={[errors.password_confirmation]} />
        </Field>

        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className={radarSubmitClassName}
        >
          {isPending ? t("submitting") : t("submit")}
          <ArrowRightIcon aria-hidden className="size-[18px] rtl:-scale-x-100" />
        </Button>
      </FieldGroup>
    </form>
  )
}

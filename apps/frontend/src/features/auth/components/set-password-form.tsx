"use client"

import { useMemo } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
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

import { useSetPassword } from "../hooks/use-set-password"
import {
  createSetPasswordSchema,
  type SetPasswordFormValues,
} from "../types/schemas"

import { FormAlert } from "./form-alert"

export function SetPasswordForm({ token }: { token: string }) {
  const t = useTranslations("auth.password")
  const tValidation = useTranslations("auth.validation")
  const errorMessage = useErrorMessage()
  const { submit, isPending, error } = useSetPassword(token)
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
          <FieldLabel htmlFor="password">{t("label")}</FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          <FieldDescription>{t("hint")}</FieldDescription>
          <FieldError errors={[errors.password]} />
        </Field>

        <Field data-invalid={!!errors.password_confirmation}>
          <FieldLabel htmlFor="password_confirmation">
            {t("confirmLabel")}
          </FieldLabel>
          <Input
            id="password_confirmation"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.password_confirmation}
            {...register("password_confirmation")}
          />
          <FieldError errors={[errors.password_confirmation]} />
        </Field>

        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? t("submitting") : t("submit")}
        </Button>
      </FieldGroup>
    </form>
  )
}
